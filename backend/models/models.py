from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v, *args, **kwargs):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)

    @classmethod
    def __get_pydantic_json_schema__(cls, core_schema, handler):
        json_schema = handler(core_schema)
        json_schema.update(type="string")
        return json_schema

# User models
class UserBase(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)

class UserCreate(UserBase):
    password: str = Field(..., min_length=8)
    confirm_password: Optional[str] = None
    display_name: Optional[str] = Field(None, min_length=1, max_length=100)
    role: Optional[str] = "user"

class UserInDB(UserBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    email: Optional[str] = None
    display_name: Optional[str] = None
    google_id: Optional[str] = None
    hashed_password: Optional[str] = None
    role: str = "user"
    last_login: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    store_type: Optional[str] = None  # 'Grocery', 'Pharmacy', 'Electronics'
    store_name: Optional[str] = None
    low_stock_threshold: int = 5  # Alert when stock is below this

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={ObjectId: str}
    )

class LoginRequest(BaseModel):
    username: str
    password: str
    role: Optional[str] = "user"

class Token(BaseModel):
    access_token: str
    token_type: str

    
    role: str = "user"

class TokenData(BaseModel):
    username: Optional[str] = None

class GoogleLoginRequest(BaseModel):
    token: str

class UpdateUserRequest(BaseModel):
    email: Optional[str] = Field(None, max_length=100)
    display_name: Optional[str] = Field(None, max_length=100)

class ChangePasswordRequest(BaseModel):
    old_password: str = Field(..., min_length=6)
    new_password: str = Field(..., min_length=6)

class UserProfile(BaseModel):
    username: str
    email: Optional[str] = None
    display_name: Optional[str] = None
    role: str = "user"
    created_at: str
    last_login: Optional[str] = None

# Product models
class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    brand: Optional[str] = Field("Unknown", min_length=1, max_length=100)
    category: str = Field(..., min_length=1, max_length=50)
    quantity: int = Field(..., ge=0)
    cost_price: float = Field(..., ge=0)  # Buying price
    retail_price: float = Field(..., ge=0)  # Selling price
    expiry_date: Optional[str] = None  # ISO date string
    store_type: Optional[str] = "Grocery"
    product_id: Optional[str] = None  # For QR/Barcode
    low_stock_threshold: Optional[int] = 5

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    brand: Optional[str] = Field(None, min_length=1, max_length=100)
    category: Optional[str] = Field(None, min_length=1, max_length=50)
    quantity: Optional[int] = Field(None, ge=0)
    cost_price: Optional[float] = Field(None, ge=0)
    retail_price: Optional[float] = Field(None, ge=0)
    expiry_date: Optional[str] = None
    store_type: Optional[str] = None
    product_id: Optional[str] = None
    low_stock_threshold: Optional[int] = None

class ProductInDB(ProductBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: str  # Username of the owner
    status: str = "ACTIVE"  # ACTIVE, EXPIRED, NEAR_EXPIRY, OUT_OF_STOCK
    qr_code: Optional[str] = None
    total_cost: Optional[float] = None  # quantity * cost_price
    total_revenue: Optional[float] = None  # quantity sold * retail_price
    units_sold: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={ObjectId: str}
    )

# Sales models
class SaleBase(BaseModel):
    product_id: str
    quantity: int = Field(..., gt=0)

class SaleCreate(SaleBase):
    pass

class SaleInDB(SaleBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: str  # Username of the owner
    product_name: str
    total_price: float
    payment_id: Optional[str] = None
    order_id: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={ObjectId: str}
    )

class OrderCreate(BaseModel):
    product_id: str
    quantity: int = Field(..., gt=0)

class PaymentVerify(BaseModel):
    razorpay_payment_id: str
    razorpay_order_id: str
    razorpay_signature: str
    product_id: str
    quantity: int

# Report models
class ReportInDB(BaseModel):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: str  # Username of the owner
    date: str  # YYYY-MM-DD
    total_investment: float
    remaining_value: float
    expiry_loss: float
    total_revenue: float
    net_profit: float
    total_products: int
    expired_count: int
    near_expiry_count: int
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={ObjectId: str}
    )

# Dashboard models
class DashboardSummary(BaseModel):
    total_investment: float
    remaining_value: float
    expiry_loss: float
    total_revenue: float
    net_profit: float
    total_products: int
    expired_count: int
    near_expiry_count: int
    active_count: int
    low_stock_count: Optional[int] = 0

class AlertItem(BaseModel):
    id: str
    name: str
    expiry_date: str
    quantity: int
    retail_price: float
    alert_type: str  # 'low_stock', 'expiry', 'out_of_stock'

class AlertsData(BaseModel):
    expired: list[AlertItem]
    near_expiry: list[AlertItem]
    low_stock: Optional[list[AlertItem]] = []
    out_of_stock: Optional[list[AlertItem]] = []

# New Alert models for smart notifications
class AlertInDB(BaseModel):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: str
    product_id: str
    product_name: str
    alert_type: str  # 'low_stock', 'expiry', 'out_of_stock', 'order'
    message: str
    is_read: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={ObjectId: str}
    )

# Expense model for tracking expenses
class ExpenseCreate(BaseModel):
    category: str
    amount: float = Field(..., gt=0)
    description: Optional[str] = None
    date: str  # ISO date string

class ExpenseInDB(ExpenseCreate):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={ObjectId: str}
    )

# Enhanced Report models
class DailyReport(BaseModel):
    date: str
    total_sales: float
    total_products_sold: int
    total_orders: int
    revenue: float
    profit: float
    loss: float
    top_products: list
    low_stock_products: list

class ReportInDB(BaseModel):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: str
    date: str
    report_type: str = "daily"  # 'daily', 'weekly', 'monthly', 'yearly'
    total_investment: float
    remaining_value: float
    expiry_loss: float
    total_revenue: float
    net_profit: float
    total_expenses: float = 0.0
    total_products: int
    expired_count: int
    near_expiry_count: int
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={ObjectId: str}
    )

# Category configuration based on store type
class CategoryConfig(BaseModel):
    store_type: str
    categories: list[str]

STORE_CATEGORIES = {
    "Grocery": ["Fruits", "Vegetables", "Dairy", "Bakery", "Snacks"],
    "Medicine": ["Tablets", "Syrups", "Vitamins", "First Aid", "Personal Care"],
    "Electronics": ["Mobile", "Laptop", "Accessories", "Smart Devices"]
}