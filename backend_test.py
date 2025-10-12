#!/usr/bin/env python3
"""
Comprehensive Backend Testing for Northcot CAD On-Demand Platform
Tests all backend APIs according to the workflow described in test_result.md
"""

import requests
import json
import os
import tempfile
from pathlib import Path
import time

# Backend URL from frontend/.env
BACKEND_URL = "https://stack-master-8.preview.emergentagent.com/api"

class BackendTester:
    def __init__(self):
        self.tokens = {}
        self.users = {}
        self.orders = {}
        self.test_results = []
        
    def log_result(self, test_name, success, message, details=None):
        """Log test results"""
        result = {
            "test": test_name,
            "success": success,
            "message": message,
            "details": details or {}
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name} - {message}")
        if not success and details:
            print(f"   Details: {details}")
    
    def create_test_files(self):
        """Create test files for upload"""
        # Create test PDF file
        pdf_content = b"%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n>>\nendobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000074 00000 n \n0000000120 00000 n \ntrailer\n<<\n/Size 4\n/Root 1 0 R\n>>\nstartxref\n179\n%%EOF"
        
        # Create temporary files
        self.ref_doc_path = tempfile.NamedTemporaryFile(suffix=".pdf", delete=False)
        self.ref_doc_path.write(pdf_content)
        self.ref_doc_path.close()
        
        self.cad_pdf_path = tempfile.NamedTemporaryFile(suffix=".pdf", delete=False)
        self.cad_pdf_path.write(pdf_content)
        self.cad_pdf_path.close()
        
        # Create a mock DWG file (just text content for testing)
        dwg_content = b"Mock DWG file content for testing"
        self.cad_dwg_path = tempfile.NamedTemporaryFile(suffix=".dwg", delete=False)
        self.cad_dwg_path.write(dwg_content)
        self.cad_dwg_path.close()
    
    def cleanup_test_files(self):
        """Clean up temporary test files"""
        for file_path in [self.ref_doc_path.name, self.cad_pdf_path.name, self.cad_dwg_path.name]:
            try:
                os.unlink(file_path)
            except:
                pass
    
    def test_user_registration(self):
        """Test user registration for all 3 roles"""
        users_to_create = [
            {
                "email": "surveyor@test.com",
                "name": "John Surveyor",
                "password": "test123",
                "role": "surveyor",
                "phone": "+91-9876543210"
            },
            {
                "email": "operator@test.com", 
                "name": "Alice CAD Operator",
                "password": "test123",
                "role": "cad_operator",
                "phone": "+91-9876543211"
            },
            {
                "email": "admin@test.com",
                "name": "Bob Admin",
                "password": "test123", 
                "role": "admin",
                "phone": "+91-9876543212"
            }
        ]
        
        for user_data in users_to_create:
            try:
                response = requests.post(f"{BACKEND_URL}/auth/register", json=user_data)
                
                if response.status_code == 201 or response.status_code == 200:
                    data = response.json()
                    self.tokens[user_data["role"]] = data["access_token"]
                    self.users[user_data["role"]] = data["user"]
                    self.log_result(
                        f"Register {user_data['role']}",
                        True,
                        f"Successfully registered {user_data['name']}",
                        {"user_id": data["user"]["id"]}
                    )
                elif response.status_code == 400 and "already registered" in response.text:
                    # User already exists, try to login instead
                    login_response = requests.post(f"{BACKEND_URL}/auth/login", json={
                        "email": user_data["email"],
                        "password": user_data["password"]
                    })
                    if login_response.status_code == 200:
                        data = login_response.json()
                        self.tokens[user_data["role"]] = data["access_token"]
                        self.users[user_data["role"]] = data["user"]
                        self.log_result(
                            f"Register {user_data['role']}",
                            True,
                            f"User exists, logged in {user_data['name']}",
                            {"user_id": data["user"]["id"]}
                        )
                    else:
                        self.log_result(
                            f"Register {user_data['role']}",
                            False,
                            f"User exists but login failed: {login_response.text}",
                            {"status_code": login_response.status_code}
                        )
                else:
                    self.log_result(
                        f"Register {user_data['role']}",
                        False,
                        f"Registration failed: {response.text}",
                        {"status_code": response.status_code}
                    )
            except Exception as e:
                self.log_result(
                    f"Register {user_data['role']}",
                    False,
                    f"Exception during registration: {str(e)}"
                )
    
    def test_user_login(self):
        """Test user login for all roles"""
        login_data = [
            {"email": "surveyor@test.com", "password": "test123", "role": "surveyor"},
            {"email": "operator@test.com", "password": "test123", "role": "cad_operator"},
            {"email": "admin@test.com", "password": "test123", "role": "admin"}
        ]
        
        for login in login_data:
            try:
                response = requests.post(f"{BACKEND_URL}/auth/login", json={
                    "email": login["email"],
                    "password": login["password"]
                })
                
                if response.status_code == 200:
                    data = response.json()
                    self.tokens[login["role"]] = data["access_token"]
                    self.users[login["role"]] = data["user"]
                    self.log_result(
                        f"Login {login['role']}",
                        True,
                        f"Successfully logged in {data['user']['name']}",
                        {"token_length": len(data["access_token"])}
                    )
                else:
                    self.log_result(
                        f"Login {login['role']}",
                        False,
                        f"Login failed: {response.text}",
                        {"status_code": response.status_code}
                    )
            except Exception as e:
                self.log_result(
                    f"Login {login['role']}",
                    False,
                    f"Exception during login: {str(e)}"
                )
    
    def test_auth_me(self):
        """Test GET /auth/me for all users"""
        for role, token in self.tokens.items():
            try:
                headers = {"Authorization": f"Bearer {token}"}
                response = requests.get(f"{BACKEND_URL}/auth/me", headers=headers)
                
                if response.status_code == 200:
                    data = response.json()
                    self.log_result(
                        f"Auth /me {role}",
                        True,
                        f"Successfully retrieved user info for {data['name']}",
                        {"role": data["role"], "email": data["email"]}
                    )
                else:
                    self.log_result(
                        f"Auth /me {role}",
                        False,
                        f"Failed to get user info: {response.text}",
                        {"status_code": response.status_code}
                    )
            except Exception as e:
                self.log_result(
                    f"Auth /me {role}",
                    False,
                    f"Exception: {str(e)}"
                )
    
    def test_create_order(self):
        """Test order creation by surveyor"""
        if "surveyor" not in self.tokens:
            self.log_result("Create Order", False, "No surveyor token available")
            return
        
        order_data = {
            "land_details": {
                "district": "Bangalore",
                "taluk": "North",
                "hobli": "Hebbal", 
                "village": "Yelahanka",
                "survey_number": "123/A",
                "applicant_name": "John Doe"
            }
        }
        
        try:
            headers = {"Authorization": f"Bearer {self.tokens['surveyor']}"}
            response = requests.post(f"{BACKEND_URL}/orders", json=order_data, headers=headers)
            
            if response.status_code == 200 or response.status_code == 201:
                data = response.json()
                self.orders["main_order"] = data
                self.log_result(
                    "Create Order",
                    True,
                    f"Successfully created order {data['id']}",
                    {"status": data["status"], "surveyor": data["surveyor_name"]}
                )
            else:
                self.log_result(
                    "Create Order",
                    False,
                    f"Order creation failed: {response.text}",
                    {"status_code": response.status_code}
                )
        except Exception as e:
            self.log_result(
                "Create Order",
                False,
                f"Exception: {str(e)}"
            )
    
    def test_upload_reference_document(self):
        """Test reference document upload by surveyor"""
        if "main_order" not in self.orders or "surveyor" not in self.tokens:
            self.log_result("Upload Reference Doc", False, "No order or surveyor token available")
            return
        
        try:
            headers = {"Authorization": f"Bearer {self.tokens['surveyor']}"}
            order_id = self.orders["main_order"]["id"]
            
            with open(self.ref_doc_path.name, 'rb') as f:
                files = {"file": ("reference_document.pdf", f, "application/pdf")}
                response = requests.post(
                    f"{BACKEND_URL}/orders/{order_id}/upload-reference",
                    files=files,
                    headers=headers
                )
            
            if response.status_code == 200:
                data = response.json()
                self.log_result(
                    "Upload Reference Doc",
                    True,
                    f"Successfully uploaded {data['filename']}",
                    {"filepath": data["filepath"]}
                )
            else:
                self.log_result(
                    "Upload Reference Doc",
                    False,
                    f"Upload failed: {response.text}",
                    {"status_code": response.status_code}
                )
        except Exception as e:
            self.log_result(
                "Upload Reference Doc",
                False,
                f"Exception: {str(e)}"
            )
    
    def test_list_orders(self):
        """Test listing orders for different roles"""
        for role, token in self.tokens.items():
            try:
                headers = {"Authorization": f"Bearer {token}"}
                response = requests.get(f"{BACKEND_URL}/orders", headers=headers)
                
                if response.status_code == 200:
                    data = response.json()
                    self.log_result(
                        f"List Orders ({role})",
                        True,
                        f"Retrieved {len(data)} orders",
                        {"count": len(data)}
                    )
                else:
                    self.log_result(
                        f"List Orders ({role})",
                        False,
                        f"Failed to list orders: {response.text}",
                        {"status_code": response.status_code}
                    )
            except Exception as e:
                self.log_result(
                    f"List Orders ({role})",
                    False,
                    f"Exception: {str(e)}"
                )
    
    def test_get_cad_operators(self):
        """Test getting CAD operators list (admin only)"""
        if "admin" not in self.tokens:
            self.log_result("Get CAD Operators", False, "No admin token available")
            return
        
        try:
            headers = {"Authorization": f"Bearer {self.tokens['admin']}"}
            response = requests.get(f"{BACKEND_URL}/users/cad-operators", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                self.log_result(
                    "Get CAD Operators",
                    True,
                    f"Retrieved {len(data)} CAD operators",
                    {"operators": [op["name"] for op in data]}
                )
            else:
                self.log_result(
                    "Get CAD Operators",
                    False,
                    f"Failed to get operators: {response.text}",
                    {"status_code": response.status_code}
                )
        except Exception as e:
            self.log_result(
                "Get CAD Operators",
                False,
                f"Exception: {str(e)}"
            )
    
    def test_assign_order(self):
        """Test order assignment by admin"""
        if "main_order" not in self.orders or "admin" not in self.tokens or "cad_operator" not in self.users:
            self.log_result("Assign Order", False, "Missing order, admin token, or operator")
            return
        
        try:
            headers = {"Authorization": f"Bearer {self.tokens['admin']}"}
            order_id = self.orders["main_order"]["id"]
            operator_id = self.users["cad_operator"]["id"]
            
            data = {"operator_id": operator_id}
            response = requests.patch(
                f"{BACKEND_URL}/orders/{order_id}/assign",
                data=data,
                headers=headers
            )
            
            if response.status_code == 200:
                updated_order = response.json()
                self.orders["main_order"] = updated_order
                self.log_result(
                    "Assign Order",
                    True,
                    f"Successfully assigned order to {updated_order['assigned_operator_name']}",
                    {"status": updated_order["status"]}
                )
            else:
                self.log_result(
                    "Assign Order",
                    False,
                    f"Assignment failed: {response.text}",
                    {"status_code": response.status_code}
                )
        except Exception as e:
            self.log_result(
                "Assign Order",
                False,
                f"Exception: {str(e)}"
            )
    
    def test_upload_cad_drawings(self):
        """Test CAD drawing upload by operator"""
        if "main_order" not in self.orders or "cad_operator" not in self.tokens:
            self.log_result("Upload CAD Drawings", False, "No order or operator token available")
            return
        
        try:
            headers = {"Authorization": f"Bearer {self.tokens['cad_operator']}"}
            order_id = self.orders["main_order"]["id"]
            
            # Upload PDF drawing
            with open(self.cad_pdf_path.name, 'rb') as f:
                files = {"file": ("cad_drawing.pdf", f, "application/pdf")}
                response = requests.post(
                    f"{BACKEND_URL}/orders/{order_id}/upload-drawing",
                    files=files,
                    headers=headers
                )
            
            if response.status_code == 200:
                self.log_result(
                    "Upload CAD PDF",
                    True,
                    "Successfully uploaded PDF drawing"
                )
            else:
                self.log_result(
                    "Upload CAD PDF",
                    False,
                    f"PDF upload failed: {response.text}",
                    {"status_code": response.status_code}
                )
            
            # Upload DWG drawing
            with open(self.cad_dwg_path.name, 'rb') as f:
                files = {"file": ("cad_drawing.dwg", f, "application/octet-stream")}
                response = requests.post(
                    f"{BACKEND_URL}/orders/{order_id}/upload-drawing",
                    files=files,
                    headers=headers
                )
            
            if response.status_code == 200:
                self.log_result(
                    "Upload CAD DWG",
                    True,
                    "Successfully uploaded DWG drawing"
                )
            else:
                self.log_result(
                    "Upload CAD DWG",
                    False,
                    f"DWG upload failed: {response.text}",
                    {"status_code": response.status_code}
                )
                
        except Exception as e:
            self.log_result(
                "Upload CAD Drawings",
                False,
                f"Exception: {str(e)}"
            )
    
    def test_submit_drawing(self):
        """Test drawing submission by operator"""
        if "main_order" not in self.orders or "cad_operator" not in self.tokens:
            self.log_result("Submit Drawing", False, "No order or operator token available")
            return
        
        try:
            headers = {"Authorization": f"Bearer {self.tokens['cad_operator']}"}
            order_id = self.orders["main_order"]["id"]
            
            response = requests.patch(
                f"{BACKEND_URL}/orders/{order_id}/submit",
                headers=headers
            )
            
            if response.status_code == 200:
                updated_order = response.json()
                self.orders["main_order"] = updated_order
                self.log_result(
                    "Submit Drawing",
                    True,
                    f"Successfully submitted drawing, status: {updated_order['status']}"
                )
            else:
                self.log_result(
                    "Submit Drawing",
                    False,
                    f"Submission failed: {response.text}",
                    {"status_code": response.status_code}
                )
        except Exception as e:
            self.log_result(
                "Submit Drawing",
                False,
                f"Exception: {str(e)}"
            )
    
    def test_approve_order(self):
        """Test order approval by admin"""
        if "main_order" not in self.orders or "admin" not in self.tokens:
            self.log_result("Approve Order", False, "No order or admin token available")
            return
        
        try:
            headers = {"Authorization": f"Bearer {self.tokens['admin']}"}
            order_id = self.orders["main_order"]["id"]
            
            data = {"admin_notes": "Excellent work! Drawing approved."}
            response = requests.patch(
                f"{BACKEND_URL}/orders/{order_id}/approve",
                data=data,
                headers=headers
            )
            
            if response.status_code == 200:
                updated_order = response.json()
                self.orders["main_order"] = updated_order
                self.log_result(
                    "Approve Order",
                    True,
                    f"Successfully approved order, status: {updated_order['status']}, payment: {updated_order['payment_status']}"
                )
            else:
                self.log_result(
                    "Approve Order",
                    False,
                    f"Approval failed: {response.text}",
                    {"status_code": response.status_code}
                )
        except Exception as e:
            self.log_result(
                "Approve Order",
                False,
                f"Exception: {str(e)}"
            )
    
    def test_reject_workflow(self):
        """Test rejection workflow with a new order"""
        if "surveyor" not in self.tokens or "admin" not in self.tokens:
            self.log_result("Reject Workflow", False, "Missing tokens for reject test")
            return
        
        # Create another order for rejection test
        order_data = {
            "land_details": {
                "district": "Mysore",
                "taluk": "South",
                "hobli": "Chamundi",
                "village": "Srirangapatna", 
                "survey_number": "456/B",
                "applicant_name": "Jane Smith"
            }
        }
        
        try:
            # Create order
            headers = {"Authorization": f"Bearer {self.tokens['surveyor']}"}
            response = requests.post(f"{BACKEND_URL}/orders", json=order_data, headers=headers)
            
            if response.status_code != 200:
                self.log_result("Reject Workflow", False, "Failed to create test order for rejection")
                return
            
            reject_order = response.json()
            
            # Assign to operator
            admin_headers = {"Authorization": f"Bearer {self.tokens['admin']}"}
            operator_id = self.users["cad_operator"]["id"]
            assign_data = {"operator_id": operator_id}
            
            requests.patch(
                f"{BACKEND_URL}/orders/{reject_order['id']}/assign",
                data=assign_data,
                headers=admin_headers
            )
            
            # Reject the order
            reject_data = {"rejection_reason": "Drawing quality does not meet standards. Please revise and resubmit."}
            response = requests.patch(
                f"{BACKEND_URL}/orders/{reject_order['id']}/reject",
                data=reject_data,
                headers=admin_headers
            )
            
            if response.status_code == 200:
                rejected_order = response.json()
                self.log_result(
                    "Reject Order",
                    True,
                    f"Successfully rejected order, status: {rejected_order['status']}"
                )
            else:
                self.log_result(
                    "Reject Order",
                    False,
                    f"Rejection failed: {response.text}",
                    {"status_code": response.status_code}
                )
                
        except Exception as e:
            self.log_result(
                "Reject Workflow",
                False,
                f"Exception: {str(e)}"
            )
    
    def test_dashboard_stats(self):
        """Test dashboard stats for all roles"""
        for role, token in self.tokens.items():
            try:
                headers = {"Authorization": f"Bearer {token}"}
                response = requests.get(f"{BACKEND_URL}/dashboard/stats", headers=headers)
                
                if response.status_code == 200:
                    data = response.json()
                    self.log_result(
                        f"Dashboard Stats ({role})",
                        True,
                        f"Retrieved stats - Total: {data['total_orders']}, Pending: {data['pending_orders']}, Completed: {data['completed_orders']}",
                        data
                    )
                else:
                    self.log_result(
                        f"Dashboard Stats ({role})",
                        False,
                        f"Failed to get stats: {response.text}",
                        {"status_code": response.status_code}
                    )
            except Exception as e:
                self.log_result(
                    f"Dashboard Stats ({role})",
                    False,
                    f"Exception: {str(e)}"
                )
    
    def test_file_download(self):
        """Test file download functionality"""
        if "main_order" not in self.orders:
            self.log_result("File Download", False, "No order available for file download test")
            return
        
        try:
            # Get order details to find file paths
            headers = {"Authorization": f"Bearer {self.tokens['surveyor']}"}
            order_id = self.orders["main_order"]["id"]
            response = requests.get(f"{BACKEND_URL}/orders/{order_id}", headers=headers)
            
            if response.status_code != 200:
                self.log_result("File Download", False, "Failed to get order details for file download")
                return
            
            order = response.json()
            
            # Test downloading reference documents
            if order.get("reference_documents"):
                for file_path in order["reference_documents"]:
                    download_response = requests.get(f"{BACKEND_URL}/files/{file_path}", headers=headers)
                    if download_response.status_code == 200:
                        self.log_result(
                            "Download Reference Doc",
                            True,
                            f"Successfully downloaded {file_path}"
                        )
                    else:
                        self.log_result(
                            "Download Reference Doc",
                            False,
                            f"Failed to download {file_path}: {download_response.text}",
                            {"status_code": download_response.status_code}
                        )
            
            # Test downloading CAD drawings
            if order.get("cad_drawings"):
                for file_path in order["cad_drawings"]:
                    download_response = requests.get(f"{BACKEND_URL}/files/{file_path}", headers=headers)
                    if download_response.status_code == 200:
                        self.log_result(
                            "Download CAD Drawing",
                            True,
                            f"Successfully downloaded {file_path}"
                        )
                    else:
                        self.log_result(
                            "Download CAD Drawing",
                            False,
                            f"Failed to download {file_path}: {download_response.text}",
                            {"status_code": download_response.status_code}
                        )
                        
        except Exception as e:
            self.log_result(
                "File Download",
                False,
                f"Exception: {str(e)}"
            )
    
    def run_all_tests(self):
        """Run all backend tests in sequence"""
        print("🚀 Starting Northcot CAD Backend Testing...")
        print(f"🔗 Testing against: {BACKEND_URL}")
        print("=" * 60)
        
        # Create test files
        self.create_test_files()
        
        try:
            # 1. Authentication Flow
            print("\n📋 1. AUTHENTICATION FLOW")
            self.test_user_registration()
            self.test_user_login()
            self.test_auth_me()
            
            # 2. Surveyor Workflow
            print("\n📋 2. SURVEYOR WORKFLOW")
            self.test_create_order()
            self.test_upload_reference_document()
            self.test_list_orders()
            
            # 3. Admin Workflow
            print("\n📋 3. ADMIN WORKFLOW")
            self.test_get_cad_operators()
            self.test_assign_order()
            
            # 4. CAD Operator Workflow
            print("\n📋 4. CAD OPERATOR WORKFLOW")
            self.test_upload_cad_drawings()
            self.test_submit_drawing()
            
            # 5. Admin Review Workflow
            print("\n📋 5. ADMIN REVIEW WORKFLOW")
            self.test_approve_order()
            self.test_reject_workflow()
            
            # 6. Dashboard & Stats
            print("\n📋 6. DASHBOARD & STATS")
            self.test_dashboard_stats()
            
            # 7. File Download
            print("\n📋 7. FILE DOWNLOAD")
            self.test_file_download()
            
        finally:
            # Cleanup
            self.cleanup_test_files()
        
        # Print summary
        self.print_summary()
    
    def print_summary(self):
        """Print test summary"""
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed = len([r for r in self.test_results if r["success"]])
        failed = len([r for r in self.test_results if not r["success"]])
        total = len(self.test_results)
        
        print(f"✅ Passed: {passed}")
        print(f"❌ Failed: {failed}")
        print(f"📈 Total:  {total}")
        print(f"📊 Success Rate: {(passed/total*100):.1f}%")
        
        if failed > 0:
            print("\n❌ FAILED TESTS:")
            for result in self.test_results:
                if not result["success"]:
                    print(f"   • {result['test']}: {result['message']}")
        
        print("\n🎯 CRITICAL ISSUES:")
        critical_failures = []
        for result in self.test_results:
            if not result["success"] and any(keyword in result["test"].lower() for keyword in ["auth", "login", "register", "create order", "assign"]):
                critical_failures.append(result)
        
        if critical_failures:
            for failure in critical_failures:
                print(f"   🚨 {failure['test']}: {failure['message']}")
        else:
            print("   ✅ No critical failures detected")


if __name__ == "__main__":
    tester = BackendTester()
    tester.run_all_tests()