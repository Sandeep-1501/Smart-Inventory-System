from fastapi import APIRouter, HTTPException, Depends
from models.models import SaleCreate, SaleInDB, OrderCreate, PaymentVerify
from database.connection import get_database
from routes.auth import get_current_user
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from datetime import datetime
from typing import List
import os
import razorpay
from dotenv import load_dotenv

load_dotenv()

router = APIRouter()

razorpay_client = razorpay.Client(
    auth=(os.getenv("RAZORPAY_KEY_ID", ""), os.getenv("RAZORPAY_KEY_SECRET", ""))
)

@router.post("/create-order")
async def create_razorpay_order(order: OrderCreate, db: AsyncIOMotorDatabase = Depends(get_database), current_user: str = Depends(get_current_user)):
    if not ObjectId.is_valid(order.product_id):
        raise HTTPException(status_code=400, detail="Invalid product ID")

    product = await db.products.find_one({"_id": ObjectId(order.product_id)})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if product.get("quantity", 0) < order.quantity:
        raise HTTPException(status_code=400, detail="Insufficient product quantity")

    retail_price = float(product.get("retail_price", product.get("price", 0.0)))
    total_price = retail_price * order.quantity
    
    amount_in_paise = int(total_price * 100)
    
    try:
        razorpay_order = razorpay_client.order.create({
            "amount": amount_in_paise,
            "currency": "INR",
            "receipt": f"receipt_{current_user}_{int(datetime.utcnow().timestamp())}",
            "notes": {
                "product_id": str(product["_id"]),
                "quantity": order.quantity
            }
        })
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Razorpay Error: Please ensure you have set valid RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env. Details: {str(e)}")
    
    return {
        "order_id": razorpay_order["id"],
        "amount": razorpay_order["amount"],
        "currency": razorpay_order["currency"],
        "product_name": product.get("name", "Unknown")
    }

@router.post("/verify-payment", response_model=SaleInDB)
async def verify_payment(payment: PaymentVerify, db: AsyncIOMotorDatabase = Depends(get_database), current_user: str = Depends(get_current_user)):
    try:
        razorpay_client.utility.verify_payment_signature({
            'razorpay_order_id': payment.razorpay_order_id,
            'razorpay_payment_id': payment.razorpay_payment_id,
            'razorpay_signature': payment.razorpay_signature
        })
    except razorpay.errors.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid payment signature")

    product = await db.products.find_one({"_id": ObjectId(payment.product_id)})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    retail_price = float(product.get("retail_price", product.get("price", 0.0)))
    total_price = retail_price * payment.quantity

    sale_dict = {
        "product_id": payment.product_id,
        "quantity": payment.quantity,
        "user_id": current_user,
        "product_name": product.get("name", "Unknown"),
        "total_price": total_price,
        "payment_id": payment.razorpay_payment_id,
        "order_id": payment.razorpay_order_id,
        "timestamp": datetime.utcnow(),
    }

    result = await db.sales.insert_one(sale_dict)
    await db.products.update_one(
        {"_id": ObjectId(payment.product_id)},
        {"$inc": {"quantity": -payment.quantity, "units_sold": payment.quantity}, "$set": {"updated_at": datetime.utcnow()}}
    )

    sale_dict["_id"] = result.inserted_id
    return SaleInDB(**sale_dict)

@router.post("")
@router.post("/", response_model=SaleInDB)
async def create_sale(sale: SaleCreate, db: AsyncIOMotorDatabase = Depends(get_database), current_user: str = Depends(get_current_user)):
    """Create a new sale for current user (Legacy / manual mode)."""
    if not ObjectId.is_valid(sale.product_id):
        raise HTTPException(status_code=400, detail="Invalid product ID")

    product = await db.products.find_one({"_id": ObjectId(sale.product_id)})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if product.get("quantity", 0) < sale.quantity:
        raise HTTPException(status_code=400, detail="Insufficient product quantity")

    retail_price = float(product.get("retail_price", product.get("price", 0.0)))
    total_price = retail_price * sale.quantity
    sale_dict = {
        "product_id": sale.product_id,
        "quantity": sale.quantity,
        "user_id": current_user,
        "product_name": product.get("name", "Unknown"),
        "total_price": total_price,
        "timestamp": datetime.utcnow(),
    }

    result = await db.sales.insert_one(sale_dict)
    await db.products.update_one(
        {"_id": ObjectId(sale.product_id)},
        {"$inc": {"quantity": -sale.quantity, "units_sold": sale.quantity}, "$set": {"updated_at": datetime.utcnow()}}
    )

    sale_dict["_id"] = result.inserted_id
    return SaleInDB(**sale_dict)


@router.get("")
@router.get("/", response_model=List[SaleInDB])
async def get_sales(db: AsyncIOMotorDatabase = Depends(get_database), current_user: str = Depends(get_current_user)):
    """Get all sales. Admins see all, users see their own."""
    query = {"user_id": current_user}

    sales = []
    async for sale in db.sales.find(query):
        try:
            # Backwards compatibility with old formats
            if "total_price" not in sale and "total_amount" in sale:
                sale["total_price"] = sale["total_amount"]
            if "timestamp" not in sale and "sale_date" in sale:
                try:
                    sale["timestamp"] = datetime.fromisoformat(sale["sale_date"].replace('Z', '+00:00')) if isinstance(sale["sale_date"], str) else sale["sale_date"]
                except ValueError:
                    sale["timestamp"] = datetime.utcnow()
            if "quantity" not in sale and "quantity_sold" in sale:
                sale["quantity"] = sale["quantity_sold"]
            
            # Ensure timestamp exists or default it
            if "timestamp" not in sale:
                sale["timestamp"] = datetime.utcnow()
                
            # Default product_name if missing
            if "product_name" not in sale:
                sale["product_name"] = "Unknown Product"
                
            if "product_id" not in sale:
                sale["product_id"] = "unknown"
                
            sales.append(SaleInDB(**sale))
        except Exception as e:
            print(f"Error parsing sale: {e}")
            continue
    
    # Sort after collecting to ensure both old and new ones are sorted by timestamp
    sales.sort(key=lambda x: x.timestamp, reverse=True)
    return sales
