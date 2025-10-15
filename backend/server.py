from fastapi import FastAPI, APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from typing import List, Optional
from datetime import datetime, timedelta
import shutil

from models import (
    User, UserCreate, OTPRequest, OTPVerify, OTP, UserResponse, Token,
    Order, OrderCreate, OrderUpdate, OrderResponse,
    FileUploadResponse, DashboardStats, LandDetails,
    PaymentOrderCreate, PaymentOrderResponse, PaymentVerify, Invoice, InvoiceResponse
)
from auth import (
    generate_otp, create_access_token,
    get_current_user, require_role
)
from payment_service import (
    create_razorpay_order, verify_payment_signature,
    generate_invoice_pdf, generate_invoice_number
)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Create uploads directory
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="Northcot CAD On-Demand API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=UserResponse)
async def register(user_data: UserCreate):
    """Register a new user with mobile number"""
    # Check if user already exists
    existing_user = await db.users.find_one({"mobile": user_data.mobile}, {"_id": 0})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mobile number already registered"
        )
    
    # Create new user
    user = User(
        mobile=user_data.mobile,
        name=user_data.name,
        role=user_data.role
    )
    
    # Save to database
    user_dict = user.model_dump()
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    await db.users.insert_one(user_dict)
    
    user_response = UserResponse(**user.model_dump())
    return user_response


@api_router.post("/auth/send-otp")
async def send_otp(otp_request: OTPRequest):
    """Send OTP to mobile number"""
    # Check if user exists
    user = await db.users.find_one({"mobile": otp_request.mobile}, {"_id": 0})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Mobile number not registered. Please register first."
        )
    
    # Generate OTP
    otp_code = generate_otp()
    
    # Store OTP in database
    otp = OTP(
        mobile=otp_request.mobile,
        otp=otp_code,
        expires_at=datetime.utcnow() + timedelta(minutes=5)  # OTP valid for 5 minutes
    )
    
    otp_dict = otp.model_dump()
    otp_dict['created_at'] = otp_dict['created_at'].isoformat()
    otp_dict['expires_at'] = otp_dict['expires_at'].isoformat()
    
    # Delete any previous OTPs for this mobile
    await db.otps.delete_many({"mobile": otp_request.mobile})
    
    # Insert new OTP
    await db.otps.insert_one(otp_dict)
    
    # In production, send OTP via SMS (Twilio, etc.)
    # For MVP/testing, we'll return it in response
    return {
        "message": "OTP sent successfully",
        "otp": otp_code,  # Remove this in production!
        "expires_in": "5 minutes",
        "mobile": otp_request.mobile
    }


@api_router.post("/auth/verify-otp", response_model=Token)
async def verify_otp(otp_verify: OTPVerify):
    """Verify OTP and login"""
    # Find OTP
    otp_doc = await db.otps.find_one(
        {"mobile": otp_verify.mobile, "otp": otp_verify.otp, "verified": False},
        {"_id": 0}
    )
    
    if not otp_doc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid OTP"
        )
    
    # Check if OTP is expired
    expires_at = datetime.fromisoformat(otp_doc['expires_at'])
    if datetime.utcnow() > expires_at:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="OTP has expired. Please request a new one."
        )
    
    # Mark OTP as verified
    await db.otps.update_one(
        {"mobile": otp_verify.mobile, "otp": otp_verify.otp},
        {"$set": {"verified": True}}
    )
    
    # Get user
    user_dict = await db.users.find_one({"mobile": otp_verify.mobile}, {"_id": 0})
    
    # Create access token
    access_token = create_access_token(
        data={"sub": user_dict["id"], "mobile": user_dict["mobile"], "role": user_dict["role"]}
    )
    
    user_response = UserResponse(**user_dict)
    return Token(access_token=access_token, token_type="bearer", user=user_response)


@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    """Get current user info"""
    user_dict = await db.users.find_one({"id": current_user["sub"]}, {"_id": 0})
    if not user_dict:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(**user_dict)


# ==================== USER ROUTES ====================

@api_router.get("/users/cad-operators", response_model=List[UserResponse])
async def get_cad_operators(current_user: dict = Depends(require_role(["admin"]))):
    """Get all CAD operators (admin only)"""
    operators = await db.users.find({"role": "cad_operator"}, {"_id": 0}).to_list(1000)
    return [UserResponse(**op) for op in operators]


# ==================== ORDER ROUTES ====================

@api_router.post("/orders", response_model=OrderResponse)
async def create_order(
    order_data: OrderCreate,
    current_user: dict = Depends(require_role(["surveyor"]))
):
    """Create a new order (surveyor only)"""
    # Get surveyor details
    surveyor = await db.users.find_one({"id": current_user["sub"]}, {"_id": 0})
    
    order = Order(
        surveyor_id=current_user["sub"],
        surveyor_name=surveyor["name"],
        land_details=order_data.land_details
    )
    
    # Save to database
    order_dict = order.model_dump()
    order_dict['created_at'] = order_dict['created_at'].isoformat()
    order_dict['updated_at'] = order_dict['updated_at'].isoformat()
    if order_dict['completed_at']:
        order_dict['completed_at'] = order_dict['completed_at'].isoformat()
    
    await db.orders.insert_one(order_dict)
    return OrderResponse(**order.model_dump())


@api_router.get("/orders", response_model=List[OrderResponse])
async def get_orders(current_user: dict = Depends(get_current_user)):
    """Get orders based on user role"""
    query = {}
    
    if current_user["role"] == "surveyor":
        query = {"surveyor_id": current_user["sub"]}
    elif current_user["role"] == "cad_operator":
        query = {"assigned_operator_id": current_user["sub"]}
    # Admin sees all orders
    
    orders = await db.orders.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    # Convert ISO strings back to datetime
    for order in orders:
        if isinstance(order['created_at'], str):
            order['created_at'] = datetime.fromisoformat(order['created_at'])
        if isinstance(order['updated_at'], str):
            order['updated_at'] = datetime.fromisoformat(order['updated_at'])
        if order.get('completed_at') and isinstance(order['completed_at'], str):
            order['completed_at'] = datetime.fromisoformat(order['completed_at'])
    
    return [OrderResponse(**order) for order in orders]


@api_router.get("/orders/{order_id}", response_model=OrderResponse)
async def get_order(order_id: str, current_user: dict = Depends(get_current_user)):
    """Get a specific order"""
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Check permissions
    if current_user["role"] == "surveyor" and order["surveyor_id"] != current_user["sub"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    elif current_user["role"] == "cad_operator" and order.get("assigned_operator_id") != current_user["sub"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Convert ISO strings
    if isinstance(order['created_at'], str):
        order['created_at'] = datetime.fromisoformat(order['created_at'])
    if isinstance(order['updated_at'], str):
        order['updated_at'] = datetime.fromisoformat(order['updated_at'])
    if order.get('completed_at') and isinstance(order['completed_at'], str):
        order['completed_at'] = datetime.fromisoformat(order['completed_at'])
    
    return OrderResponse(**order)


@api_router.patch("/orders/{order_id}/assign", response_model=OrderResponse)
async def assign_order(
    order_id: str,
    operator_id: str = Form(...),
    current_user: dict = Depends(require_role(["admin"]))
):
    """Assign order to CAD operator (admin only)"""
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Get operator details
    operator = await db.users.find_one({"id": operator_id, "role": "cad_operator"}, {"_id": 0})
    if not operator:
        raise HTTPException(status_code=404, detail="CAD operator not found")
    
    # Update order
    update_data = {
        "assigned_operator_id": operator_id,
        "assigned_operator_name": operator["name"],
        "status": "assigned",
        "updated_at": datetime.utcnow().isoformat()
    }
    
    await db.orders.update_one({"id": order_id}, {"$set": update_data})
    
    # Update operator active jobs
    await db.users.update_one(
        {"id": operator_id},
        {"$inc": {"active_jobs": 1}}
    )
    
    # Get updated order
    updated_order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if isinstance(updated_order['created_at'], str):
        updated_order['created_at'] = datetime.fromisoformat(updated_order['created_at'])
    if isinstance(updated_order['updated_at'], str):
        updated_order['updated_at'] = datetime.fromisoformat(updated_order['updated_at'])
    
    return OrderResponse(**updated_order)


@api_router.patch("/orders/{order_id}/submit", response_model=OrderResponse)
async def submit_drawing(
    order_id: str,
    current_user: dict = Depends(require_role(["cad_operator"]))
):
    """Mark order as submitted (CAD operator only)"""
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order.get("assigned_operator_id") != current_user["sub"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Check if drawings are uploaded
    if not order.get("cad_drawings"):
        raise HTTPException(status_code=400, detail="Please upload drawings before submitting")
    
    # Update order status
    await db.orders.update_one(
        {"id": order_id},
        {"$set": {
            "status": "submitted",
            "updated_at": datetime.utcnow().isoformat()
        }}
    )
    
    updated_order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if isinstance(updated_order['created_at'], str):
        updated_order['created_at'] = datetime.fromisoformat(updated_order['created_at'])
    if isinstance(updated_order['updated_at'], str):
        updated_order['updated_at'] = datetime.fromisoformat(updated_order['updated_at'])
    
    return OrderResponse(**updated_order)


@api_router.patch("/orders/{order_id}/approve", response_model=OrderResponse)
async def approve_order(
    order_id: str,
    admin_notes: Optional[str] = Form(None),
    current_user: dict = Depends(require_role(["admin"]))
):
    """Approve order (admin only)"""
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    update_data = {
        "status": "approved",
        "payment_status": "paid",
        "completed_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat()
    }
    
    if admin_notes:
        update_data["admin_notes"] = admin_notes
    
    await db.orders.update_one({"id": order_id}, {"$set": update_data})
    
    # Update operator active jobs
    if order.get("assigned_operator_id"):
        await db.users.update_one(
            {"id": order["assigned_operator_id"]},
            {"$inc": {"active_jobs": -1}}
        )
    
    updated_order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if isinstance(updated_order['created_at'], str):
        updated_order['created_at'] = datetime.fromisoformat(updated_order['created_at'])
    if isinstance(updated_order['updated_at'], str):
        updated_order['updated_at'] = datetime.fromisoformat(updated_order['updated_at'])
    if updated_order.get('completed_at') and isinstance(updated_order['completed_at'], str):
        updated_order['completed_at'] = datetime.fromisoformat(updated_order['completed_at'])
    
    return OrderResponse(**updated_order)


@api_router.patch("/orders/{order_id}/reject", response_model=OrderResponse)
async def reject_order(
    order_id: str,
    rejection_reason: str = Form(...),
    current_user: dict = Depends(require_role(["admin"]))
):
    """Reject order (admin only)"""
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    await db.orders.update_one(
        {"id": order_id},
        {"$set": {
            "status": "rejected",
            "rejection_reason": rejection_reason,
            "updated_at": datetime.utcnow().isoformat()
        }}
    )
    
    updated_order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if isinstance(updated_order['created_at'], str):
        updated_order['created_at'] = datetime.fromisoformat(updated_order['created_at'])
    if isinstance(updated_order['updated_at'], str):
        updated_order['updated_at'] = datetime.fromisoformat(updated_order['updated_at'])
    
    return OrderResponse(**updated_order)


# ==================== FILE UPLOAD ROUTES ====================

@api_router.post("/orders/{order_id}/upload-reference", response_model=FileUploadResponse)
async def upload_reference_document(
    order_id: str,
    file: UploadFile = File(...),
    current_user: dict = Depends(require_role(["surveyor"]))
):
    """Upload reference document for an order"""
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order["surveyor_id"] != current_user["sub"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Save file
    file_path = UPLOAD_DIR / f"{order_id}_ref_{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Update order
    relative_path = f"uploads/{order_id}_ref_{file.filename}"
    await db.orders.update_one(
        {"id": order_id},
        {"$push": {"reference_documents": relative_path}}
    )
    
    return FileUploadResponse(
        filename=file.filename,
        filepath=relative_path,
        message="File uploaded successfully"
    )


@api_router.post("/orders/{order_id}/upload-drawing", response_model=FileUploadResponse)
async def upload_cad_drawing(
    order_id: str,
    file: UploadFile = File(...),
    current_user: dict = Depends(require_role(["cad_operator"]))
):
    """Upload CAD drawing for an order"""
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order.get("assigned_operator_id") != current_user["sub"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Validate file type (PDF or DWG)
    allowed_extensions = [".pdf", ".dwg"]
    file_ext = Path(file.filename).suffix.lower()
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DWG files are allowed"
        )
    
    # Save file
    file_path = UPLOAD_DIR / f"{order_id}_drawing_{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Update order
    relative_path = f"uploads/{order_id}_drawing_{file.filename}"
    await db.orders.update_one(
        {"id": order_id},
        {
            "$push": {"cad_drawings": relative_path},
            "$set": {"status": "in_progress", "updated_at": datetime.utcnow().isoformat()}
        }
    )
    
    return FileUploadResponse(
        filename=file.filename,
        filepath=relative_path,
        message="Drawing uploaded successfully"
    )


@api_router.get("/files/{file_path:path}")
async def download_file(file_path: str, current_user: dict = Depends(get_current_user)):
    """Download a file"""
    full_path = ROOT_DIR / file_path
    if not full_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    return FileResponse(
        full_path,
        media_type='application/octet-stream',
        headers={
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Credentials': 'true',
        }
    )


# ==================== DASHBOARD ROUTES ====================

@api_router.get("/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    """Get dashboard statistics"""
    query = {}
    
    if current_user["role"] == "surveyor":
        query = {"surveyor_id": current_user["sub"]}
    elif current_user["role"] == "cad_operator":
        query = {"assigned_operator_id": current_user["sub"]}
    
    all_orders = await db.orders.find(query, {"_id": 0}).to_list(10000)
    
    total_orders = len(all_orders)
    pending_orders = len([o for o in all_orders if o["status"] == "pending"])
    in_progress_orders = len([o for o in all_orders if o["status"] in ["assigned", "in_progress", "submitted"]])
    completed_orders = len([o for o in all_orders if o["status"] == "approved"])
    
    total_revenue = sum(o["platform_commission"] for o in all_orders if o["payment_status"] == "paid")
    
    # For admin, count pending assignments
    pending_assignments = 0
    if current_user["role"] == "admin":
        pending_assignments = pending_orders
    
    return DashboardStats(
        total_orders=total_orders,
        pending_orders=pending_orders,
        in_progress_orders=in_progress_orders,
        completed_orders=completed_orders,
        total_revenue=total_revenue,
        pending_assignments=pending_assignments
    )


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()