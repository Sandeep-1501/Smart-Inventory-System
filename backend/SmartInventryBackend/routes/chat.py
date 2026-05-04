from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from database.connection import get_database
from routes.auth import get_current_user
from motor.motor_asyncio import AsyncIOMotorDatabase
import os
from dotenv import load_dotenv
from openai import AsyncOpenAI

# Load environment variables
load_dotenv()

router = APIRouter()

class ChatRequest(BaseModel):
    message: str

@router.post("/")
async def chat_with_bot(request: ChatRequest, db: AsyncIOMotorDatabase = Depends(get_database), current_user: str = Depends(get_current_user)):
    api_key = os.getenv("OPENAI_API_KEY")
    
    # Debug print for API key verification
    print(f"DEBUG: OPENAI_API_KEY loaded: {'YES' if api_key else 'NO'}")
    
    if not api_key:
        raise HTTPException(status_code=500, detail="OPENAI_API_KEY not configured. Please add it to your backend .env file.")

    client = AsyncOpenAI(api_key=api_key)

    try:
        from routes.dashboard import get_dashboard_summary, get_alerts
        summary = await get_dashboard_summary(db, current_user)
        alerts = await get_alerts(db, current_user)
        
        products_cursor = db.products.find({"user_id": current_user})
        products = await products_cursor.to_list(length=100)
        
        system_prompt = f"""You are a helpful and intelligent AI assistant for a Smart Grocery Inventory System.
You are helping the store owner manage their inventory by answering their questions.
Always be concise, professional, and friendly. Do not hallucinate data.

Here is the current real-time state of their inventory:

Dashboard Summary:
- Total Investment: ₹{summary.total_investment}
- Total Revenue: ₹{summary.total_revenue}
- Net Profit: ₹{summary.net_profit}
- Total Products: {summary.total_products}
- Low Stock Count: {summary.low_stock_count}
- Expired Count: {summary.expired_count}
- Near Expiry Count: {summary.near_expiry_count}

Alerts Detail:
- Expired Products: {", ".join([p.name for p in alerts.expired]) or "None"}
- Near Expiry Products: {", ".join([p.name for p in alerts.near_expiry]) or "None"}
- Low Stock Products: {", ".join([p.name for p in alerts.low_stock]) or "None"}

Product Catalog (Top 100):
"""
        for p in products:
            qty = p.get('quantity', 0)
            price = p.get('retail_price', 0)
            system_prompt += f"- {p.get('name')} (Stock: {qty}, Retail Price: ₹{price})\n"

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": request.message}
            ],
            temperature=0.3,
            max_tokens=250
        )

        return {"reply": response.choices[0].message.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
