"""
Payment Service for Razorpay integration and Invoice PDF generation
"""
import os
import razorpay
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.lib.enums import TA_CENTER, TA_RIGHT, TA_LEFT
from datetime import datetime
from pathlib import Path
import hmac
import hashlib
from typing import Dict, Any


# Load environment variables
from dotenv import load_dotenv
load_dotenv()

# Initialize Razorpay client
RAZORPAY_KEY_ID = os.environ.get('RAZORPAY_KEY_ID', '')
RAZORPAY_KEY_SECRET = os.environ.get('RAZORPAY_KEY_SECRET', '')

razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))

# Create invoices directory
INVOICES_DIR = Path(__file__).parent / "invoices"
INVOICES_DIR.mkdir(exist_ok=True)


def create_razorpay_order(amount: int, currency: str = "INR", receipt: str = None) -> Dict[str, Any]:
    """
    Create a Razorpay order
    
    Args:
        amount: Amount in paise (e.g., 50000 for ₹500)
        currency: Currency code (default: INR)
        receipt: Receipt ID for reference
    
    Returns:
        Dictionary with order details from Razorpay
    """
    try:
        order_data = {
            "amount": amount,
            "currency": currency,
            "payment_capture": 1  # Auto-capture payment
        }
        
        if receipt:
            order_data["receipt"] = receipt
        
        razorpay_order = razorpay_client.order.create(data=order_data)
        return razorpay_order
    
    except Exception as e:
        raise Exception(f"Error creating Razorpay order: {str(e)}")


def verify_payment_signature(razorpay_order_id: str, razorpay_payment_id: str, razorpay_signature: str) -> bool:
    """
    Verify Razorpay payment signature for security
    
    Args:
        razorpay_order_id: Order ID from Razorpay
        razorpay_payment_id: Payment ID from Razorpay
        razorpay_signature: Signature to verify
    
    Returns:
        True if signature is valid, False otherwise
    """
    try:
        # Generate signature
        message = f"{razorpay_order_id}|{razorpay_payment_id}"
        generated_signature = hmac.new(
            RAZORPAY_KEY_SECRET.encode(),
            message.encode(),
            hashlib.sha256
        ).hexdigest()
        
        # Compare signatures
        return hmac.compare_digest(generated_signature, razorpay_signature)
    
    except Exception as e:
        print(f"Error verifying signature: {str(e)}")
        return False


def generate_invoice_pdf(invoice_data: Dict[str, Any], filename: str) -> str:
    """
    Generate a branded invoice PDF using ReportLab
    
    Args:
        invoice_data: Dictionary containing invoice details
        filename: Name of the PDF file to create
    
    Returns:
        Path to the generated PDF file
    """
    pdf_path = INVOICES_DIR / filename
    
    # Create the PDF document
    doc = SimpleDocTemplate(
        str(pdf_path),
        pagesize=A4,
        rightMargin=0.75*inch,
        leftMargin=0.75*inch,
        topMargin=1*inch,
        bottomMargin=0.75*inch
    )
    
    # Container for PDF elements
    elements = []
    
    # Define styles
    styles = getSampleStyleSheet()
    
    # Custom styles matching gold-navy theme
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=28,
        textColor=colors.HexColor('#001f3f'),  # Navy
        alignment=TA_CENTER,
        spaceAfter=12,
        fontName='Helvetica-Bold'
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#001f3f'),
        fontName='Helvetica-Bold',
        spaceAfter=6
    )
    
    normal_style = ParagraphStyle(
        'CustomNormal',
        parent=styles['Normal'],
        fontSize=11,
        textColor=colors.HexColor('#333333'),
        spaceAfter=12
    )
    
    # Header - Company Name
    company_name = Paragraph("NORTHCOT", title_style)
    elements.append(company_name)
    
    tagline = Paragraph(
        "Land Survey & Revenue Documentation",
        ParagraphStyle('Tagline', parent=normal_style, alignment=TA_CENTER, fontSize=12, textColor=colors.HexColor('#d4af37'))
    )
    elements.append(tagline)
    elements.append(Spacer(1, 0.3*inch))
    
    # Invoice Title
    invoice_title = Paragraph(f"<b>TAX INVOICE</b>", ParagraphStyle('InvoiceTitle', parent=heading_style, alignment=TA_CENTER, fontSize=18))
    elements.append(invoice_title)
    elements.append(Spacer(1, 0.2*inch))
    
    # Invoice Details Table (Invoice Number, Date, etc.)
    invoice_info = [
        ["Invoice Number:", invoice_data.get('invoice_number', 'N/A')],
        ["Invoice Date:", invoice_data.get('invoice_date', datetime.now().strftime('%d-%b-%Y'))],
        ["Payment ID:", invoice_data.get('razorpay_payment_id', 'N/A')],
        ["Order ID:", invoice_data.get('order_id', 'N/A')]
    ]
    
    invoice_info_table = Table(invoice_info, colWidths=[2*inch, 4*inch])
    invoice_info_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.HexColor('#333333')),
        ('ALIGN', (0, 0), (0, -1), 'LEFT'),
        ('ALIGN', (1, 0), (1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    
    elements.append(invoice_info_table)
    elements.append(Spacer(1, 0.3*inch))
    
    # Billing Details
    bill_to = Paragraph("<b>Bill To:</b>", heading_style)
    elements.append(bill_to)
    
    customer_info = f"""
    <b>{invoice_data.get('surveyor_name', 'N/A')}</b><br/>
    Surveyor ID: {invoice_data.get('surveyor_id', 'N/A')}<br/>
    Mobile: {invoice_data.get('surveyor_mobile', 'N/A')}
    """
    elements.append(Paragraph(customer_info, normal_style))
    elements.append(Spacer(1, 0.3*inch))
    
    # Land Details
    land_heading = Paragraph("<b>Survey Details:</b>", heading_style)
    elements.append(land_heading)
    
    land_details = invoice_data.get('land_details', {})
    land_info = f"""
    District: {land_details.get('district', 'N/A')}<br/>
    Taluk: {land_details.get('taluk', 'N/A')}<br/>
    Hobli: {land_details.get('hobli', 'N/A')}<br/>
    Village: {land_details.get('village', 'N/A')}<br/>
    Survey Number: {land_details.get('survey_number', 'N/A')}<br/>
    Sub-division: {land_details.get('subdivision', 'N/A')}
    """
    elements.append(Paragraph(land_info, normal_style))
    elements.append(Spacer(1, 0.3*inch))
    
    # Service Items Table
    items_heading = Paragraph("<b>Service Details:</b>", heading_style)
    elements.append(items_heading)
    elements.append(Spacer(1, 0.1*inch))
    
    # Items table with gold-navy styling
    items_data = [
        ["#", "Description", "Qty", "Rate (₹)", "Amount (₹)"],
        ["1", "CAD Survey Sketch Preparation", "1", f"{invoice_data.get('payment_amount', 500):.2f}", f"{invoice_data.get('payment_amount', 500):.2f}"]
    ]
    
    items_table = Table(items_data, colWidths=[0.5*inch, 3.5*inch, 0.75*inch, 1*inch, 1.25*inch])
    items_table.setStyle(TableStyle([
        # Header row styling
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#001f3f')),  # Navy background
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.HexColor('#d4af37')),  # Gold text
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
        ('VALIGN', (0, 0), (-1, 0), 'MIDDLE'),
        
        # Data rows styling
        ('BACKGROUND', (0, 1), (-1, -1), colors.white),
        ('TEXTCOLOR', (0, 1), (-1, -1), colors.HexColor('#333333')),
        ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 1), (-1, -1), 10),
        ('ALIGN', (0, 1), (0, -1), 'CENTER'),
        ('ALIGN', (1, 1), (1, -1), 'LEFT'),
        ('ALIGN', (2, 1), (-1, -1), 'RIGHT'),
        
        # Grid
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cccccc')),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    
    elements.append(items_table)
    elements.append(Spacer(1, 0.2*inch))
    
    # Total Section
    payment_amount = invoice_data.get('payment_amount', 500)
    
    total_data = [
        ["Subtotal:", f"₹{payment_amount:.2f}"],
        ["GST (18%):", f"₹{(payment_amount * 0.18):.2f}"],
        ["Total Amount:", f"₹{(payment_amount * 1.18):.2f}"]
    ]
    
    total_table = Table(total_data, colWidths=[5*inch, 1.5*inch])
    total_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (0, -2), 'Helvetica'),
        ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 11),
        ('ALIGN', (0, 0), (0, -1), 'RIGHT'),
        ('ALIGN', (1, 0), (1, -1), 'RIGHT'),
        ('TEXTCOLOR', (0, 0), (-1, -2), colors.HexColor('#333333')),
        ('TEXTCOLOR', (0, -1), (-1, -1), colors.HexColor('#001f3f')),
        ('LINEABOVE', (0, -1), (-1, -1), 2, colors.HexColor('#d4af37')),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    
    elements.append(total_table)
    elements.append(Spacer(1, 0.4*inch))
    
    # Payment Status
    payment_status = Paragraph(
        f"<b>Payment Status:</b> <font color='#28a745'>PAID</font>",
        ParagraphStyle('PaymentStatus', parent=normal_style, fontSize=12)
    )
    elements.append(payment_status)
    elements.append(Spacer(1, 0.2*inch))
    
    # Footer Notes
    notes = Paragraph(
        "<b>Notes:</b><br/>Thank you for using Northcot CAD On-Demand services. This is a computer-generated invoice and does not require a physical signature.",
        ParagraphStyle('Notes', parent=normal_style, fontSize=9, textColor=colors.HexColor('#666666'))
    )
    elements.append(notes)
    
    # Build PDF
    doc.build(elements)
    
    return str(pdf_path)


def generate_invoice_number() -> str:
    """Generate a unique invoice number"""
    timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
    return f"INV-{timestamp}"
