from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import Optional, List, Literal
from datetime import datetime
import uuid


class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    mobile: str
    name: str
    role: Literal["surveyor", "cad_operator", "admin"]
    skills: Optional[List[str]] = []  # For CAD operators
    rating: float = 0.0  # For CAD operators
    active_jobs: int = 0  # For CAD operators
    created_at: datetime = Field(default_factory=datetime.utcnow)


class UserCreate(BaseModel):
    name: str
    mobile: str
    role: Literal["surveyor", "cad_operator", "admin"]


class OTPRequest(BaseModel):
    mobile: str


class OTPVerify(BaseModel):
    mobile: str
    otp: str


class OTP(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    mobile: str
    otp: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    expires_at: datetime
    verified: bool = False


class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str
    phone: Optional[str] = None
    skills: Optional[List[str]] = []
    rating: float = 0.0
    active_jobs: int = 0


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


class LandDetails(BaseModel):
    district: str
    taluk: str
    hobli: str
    village: str
    survey_number: str
    applicant_name: str


class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    surveyor_id: str
    surveyor_name: str
    land_details: LandDetails
    reference_documents: List[str] = []  # File paths
    status: Literal["pending", "assigned", "in_progress", "submitted", "approved", "rejected", "completed"] = "pending"
    assigned_operator_id: Optional[str] = None
    assigned_operator_name: Optional[str] = None
    cad_drawings: List[str] = []  # File paths for PDF and DWG
    admin_notes: Optional[str] = None
    rejection_reason: Optional[str] = None
    payment_status: Literal["pending", "paid"] = "pending"
    payment_amount: float = 500.0
    operator_payment: float = 400.0
    platform_commission: float = 100.0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None


class OrderCreate(BaseModel):
    land_details: LandDetails


class OrderUpdate(BaseModel):
    status: Optional[str] = None
    assigned_operator_id: Optional[str] = None
    assigned_operator_name: Optional[str] = None
    admin_notes: Optional[str] = None
    rejection_reason: Optional[str] = None


class OrderResponse(BaseModel):
    id: str
    surveyor_id: str
    surveyor_name: str
    land_details: LandDetails
    reference_documents: List[str]
    status: str
    assigned_operator_id: Optional[str]
    assigned_operator_name: Optional[str]
    cad_drawings: List[str]
    admin_notes: Optional[str]
    rejection_reason: Optional[str]
    payment_status: str
    payment_amount: float
    operator_payment: float
    platform_commission: float
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime]


class FileUploadResponse(BaseModel):
    filename: str
    filepath: str
    message: str


class DashboardStats(BaseModel):
    total_orders: int
    pending_orders: int
    in_progress_orders: int
    completed_orders: int
    total_revenue: float
    pending_assignments: int
