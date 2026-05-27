from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Any
import stripe
import os
from database.connection import get_database
from motor.motor_asyncio import AsyncIOMotorDatabase
from routes.auth import get_current_user
from bson import ObjectId
from datetime import datetime

router = APIRouter()

class Item(BaseModel):
    name: str
    price: float
    qty: int
    product_id: str
    
class CheckoutSessionRequest(BaseModel):
    items: List[Item]

class VerifySessionRequest(BaseModel):
    session_id: str
    items: List[Item]

@router.post("/create-checkout-session")
async def create_checkout_session(request: CheckoutSessionRequest):
    stripe.api_key = os.getenv("STRIPE_SECRET_KEY")
    if not stripe.api_key:
        raise HTTPException(status_code=500, detail="Stripe API key not configured")
        
    try:
        line_items = []
        for item in request.items:
            line_items.append({
                "price_data": {
                    "currency": "inr",
                    "product_data": {
                        "name": item.name,
                    },
                    "unit_amount": int(item.price * 100),
                },
                "quantity": item.qty,
            })
            
        checkout_session = stripe.checkout.Session.create(
            payment_method_types=['card'],
            line_items=line_items,
            mode='payment',
            success_url="http://localhost:5173/success?session_id={CHECKOUT_SESSION_ID}",
            cancel_url="http://localhost:5173/cart",
        )
        return {"id": checkout_session.id, "url": checkout_session.url}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/verify-session")
async def verify_session(request: VerifySessionRequest, db: AsyncIOMotorDatabase = Depends(get_database), current_user: str = Depends(get_current_user)):
    stripe.api_key = os.getenv("STRIPE_SECRET_KEY")
    if not stripe.api_key:
        raise HTTPException(status_code=500, detail="Stripe API key not configured")
        
    try:
        session = stripe.checkout.Session.retrieve(request.session_id)
        
        if session.payment_status == 'paid':
            # Save order in DB for each item
            for item in request.items:
                if not ObjectId.is_valid(item.product_id):
                    continue

                product = await db.products.find_one({"_id": ObjectId(item.product_id)})
                if not product:
                    continue

                retail_price = float(product.get("retail_price", product.get("price", 0.0)))
                total_price = retail_price * item.qty
                
                sale_dict = {
                    "product_id": item.product_id,
                    "quantity": item.qty,
                    "user_id": current_user,
                    "product_name": product.get("name", "Unknown"),
                    "total_price": total_price,
                    "timestamp": datetime.utcnow(),
                    "payment_id": request.session_id,
                }

                await db.sales.insert_one(sale_dict)
                await db.products.update_one(
                    {"_id": ObjectId(item.product_id)},
                    {"$inc": {"quantity": -item.qty}, "$set": {"updated_at": datetime.utcnow()}}
                )
            return {"status": "success", "message": "Payment verified and order saved"}
        else:
            return {"status": "pending", "message": "Payment not yet successful"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
