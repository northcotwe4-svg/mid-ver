# Razorpay Integration Guide

## Overview
This guide will help you set up Razorpay payment integration for the Northcot CAD On-Demand platform.

## Step 1: Create a Razorpay Account

### For Test Mode (Development & Testing)

1. **Sign Up for Razorpay**
   - Visit: https://dashboard.razorpay.com/signup
   - Enter your email address and create a password
   - Verify your email address

2. **Access Dashboard**
   - Log in to: https://dashboard.razorpay.com/
   - You'll be automatically in **Test Mode** (look for the "Test Mode" toggle in the header)

3. **Get Test API Keys**
   - In the dashboard, go to **Settings** (gear icon) → **API Keys**
   - Click on **Generate Test Key**
   - You'll see two keys:
     - **Key ID** (starts with `rzp_test_`)
     - **Key Secret** (keep this secure!)
   - Click **Download Key Details** or copy them immediately

### For Production Mode (Live Payments)

1. **Complete Business Verification**
   
   Required documents (India):
   - PAN Card (for individuals) or Company PAN (for businesses)
   - Bank Account Details (account number, IFSC code)
   - GST Certificate (if registered)
   - Address Proof (Aadhaar, Passport, Voter ID, etc.)
   - Business documents (depending on business type):
     - **Proprietorship**: Pan Card, Bank Statement
     - **Partnership**: Partnership Deed, Pan Cards of partners
     - **Private Limited**: Certificate of Incorporation, MOA, AOA
     - **LLP**: LLP Agreement, Certificate of Incorporation

2. **Verification Process**
   - Go to **Settings** → **Account & Settings**
   - Click on **Verification**
   - Fill in business details
   - Upload required documents
   - Submit for verification
   - Wait for approval (typically 24-48 hours)

3. **Activate Live Mode**
   - Once verified, toggle from **Test Mode** to **Live Mode**
   - Go to **Settings** → **API Keys**
   - Generate Production Keys
   - You'll get production Key ID (starts with `rzp_live_`)

## Step 2: Configure the Application

### Backend Configuration

1. Open `/app/backend/.env`
2. Replace the placeholder keys:

```env
# For Test Mode
RAZORPAY_KEY_ID=rzp_test_YOUR_ACTUAL_KEY_ID
RAZORPAY_KEY_SECRET=YOUR_ACTUAL_SECRET_KEY

# For Production Mode (after verification)
RAZORPAY_KEY_ID=rzp_live_YOUR_ACTUAL_KEY_ID
RAZORPAY_KEY_SECRET=YOUR_ACTUAL_SECRET_KEY
```

3. Restart the backend server:
```bash
sudo supervisorctl restart backend
```

### Frontend Configuration

1. Open `/app/frontend/.env`
2. Replace the placeholder key:

```env
# For Test Mode
REACT_APP_RAZORPAY_KEY_ID=rzp_test_YOUR_ACTUAL_KEY_ID

# For Production Mode (after verification)
REACT_APP_RAZORPAY_KEY_ID=rzp_live_YOUR_ACTUAL_KEY_ID
```

3. Restart the frontend server:
```bash
sudo supervisorctl restart frontend
```

**Note:** Frontend only needs the Key ID (public key). Never expose the Key Secret in frontend!

## Step 3: Testing Payments

### Test Mode Payment Details

Razorpay provides test cards and payment methods that you can use in test mode:

#### Test Cards (Always Successful)
- **Card Number**: 4111 1111 1111 1111
- **CVV**: Any 3 digits (e.g., 123)
- **Expiry**: Any future date (e.g., 12/25)
- **Name**: Any name

#### Test UPI
- **UPI ID**: success@razorpay
- **PIN**: Any 4-6 digits

#### Test Wallets
- All test wallets will show a success page
- Simply click "Pay" on the wallet page

#### Test Net Banking
- Select any bank
- Click "Success" on the bank's test page

### Test Scenarios

1. **Successful Payment**
   - Use the test card above
   - Complete the payment flow
   - Invoice PDF will be auto-generated

2. **Failed Payment**
   - Card Number: 4000 0000 0000 0002
   - This will simulate a failed payment

3. **Check Invoice Generation**
   - After successful payment, invoice will be auto-downloaded
   - Check backend logs: `tail -f /var/log/supervisor/backend.err.log`
   - Invoice PDFs stored in: `/app/backend/invoices/`

## Step 4: Webhook Configuration (Optional but Recommended)

Webhooks provide real-time payment status updates:

1. **Get Your Webhook URL**
   - Format: `https://your-domain.com/api/webhooks/razorpay`
   - Example: `https://landmap-portal-1.preview.emergentagent.com/api/webhooks/razorpay`

2. **Configure in Razorpay Dashboard**
   - Go to **Settings** → **Webhooks**
   - Click **+ New Webhook**
   - Enter your webhook URL
   - Select events to listen:
     - `payment.authorized`
     - `payment.captured`
     - `payment.failed`
     - `order.paid`
   - Set **Secret** (optional but recommended)
   - Click **Create Webhook**

3. **Add Webhook Secret to .env**
```env
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
```

## Step 5: Go Live Checklist

Before switching to production:

- [ ] Business verification completed and approved
- [ ] Test all payment flows thoroughly
- [ ] Update `.env` files with production keys
- [ ] Configure webhooks with production URL
- [ ] Test with small amounts first
- [ ] Set up proper logging and monitoring
- [ ] Ensure SSL/HTTPS is enabled
- [ ] Review Razorpay's pricing and charges
- [ ] Set up settlement bank account

## Important Security Notes

1. **Never commit API keys to Git**
   - `.env` files are in `.gitignore`
   - Use environment variables in production

2. **Key Secret Protection**
   - Never expose Key Secret in frontend
   - Store only in backend `.env`
   - Rotate keys periodically

3. **Payment Signature Verification**
   - Always verify payment signatures on backend
   - This is already implemented in the code

4. **HTTPS Requirement**
   - Razorpay requires HTTPS for production
   - Use SSL certificates

## Troubleshooting

### Issue: "Razorpay SDK not loaded"
- Check internet connection
- Verify Razorpay script loads in browser console
- Check for browser extensions blocking scripts

### Issue: "Invalid key_id provided"
- Verify Key ID is correct in frontend `.env`
- Check if test/live mode matches the key type
- Restart frontend after changing `.env`

### Issue: "Payment signature verification failed"
- Verify Key Secret is correct in backend `.env`
- Check backend logs for details
- Ensure order_id matches between frontend and backend

### Issue: Invoice not generating
- Check backend logs: `tail -f /var/log/supervisor/backend.err.log`
- Verify `/app/backend/invoices/` directory exists and is writable
- Check if ReportLab is installed: `pip list | grep reportlab`

## Support

For Razorpay-specific issues:
- Documentation: https://razorpay.com/docs/
- Support: https://razorpay.com/support/

For application issues:
- Check backend logs: `/var/log/supervisor/backend.err.log`
- Check frontend logs: Browser console
- Review test results: `/app/test_result.md`

## Testing Commands

```bash
# Check if backend is running
sudo supervisorctl status backend

# View backend logs
tail -n 100 /var/log/supervisor/backend.err.log

# Check frontend
sudo supervisorctl status frontend

# Restart services
sudo supervisorctl restart all
```
