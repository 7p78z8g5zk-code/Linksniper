import requests
import sys
import json
from datetime import datetime

class LinkShortenerAPITester:
    def __init__(self, base_url="https://shortnwait.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_links = []

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED {details}")
        else:
            print(f"❌ {name} - FAILED {details}")

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        print(f"   Method: {method}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            
            if success:
                try:
                    response_data = response.json() if response.content else {}
                    self.log_test(name, True, f"Status: {response.status_code}")
                    return True, response_data
                except:
                    self.log_test(name, True, f"Status: {response.status_code} (No JSON)")
                    return True, {}
            else:
                try:
                    error_data = response.json() if response.content else {}
                    self.log_test(name, False, f"Expected {expected_status}, got {response.status_code}. Error: {error_data}")
                except:
                    self.log_test(name, False, f"Expected {expected_status}, got {response.status_code}. Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test health check endpoint"""
        success, response = self.run_test(
            "Health Check",
            "GET",
            "health",
            200
        )
        return success

    def test_user_registration(self):
        """Test user registration"""
        test_email = f"test_{datetime.now().strftime('%H%M%S')}@shortnwait.com"
        test_password = "testpass123"
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data={"email": test_email, "password": test_password}
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response.get('user', {}).get('id')
            print(f"   Registered user: {test_email}")
            print(f"   Token received: {self.token[:20]}...")
            return True
        return False

    def test_user_login(self):
        """Test user login with test credentials"""
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data={"email": "test@shortnwait.com", "password": "testpass123"}
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response.get('user', {}).get('id')
            print(f"   Login successful with test credentials")
            print(f"   Token received: {self.token[:20]}...")
            return True
        return False

    def test_get_current_user(self):
        """Test getting current user info"""
        if not self.token:
            self.log_test("Get Current User", False, "No token available")
            return False
            
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        return success

    def test_create_link(self):
        """Test creating a short link"""
        if not self.token:
            self.log_test("Create Link", False, "No token available")
            return False
            
        test_url = "https://www.example.com"
        test_title = "Test Link"
        
        success, response = self.run_test(
            "Create Link",
            "POST",
            "links",
            200,
            data={
                "original_url": test_url,
                "title": test_title
            }
        )
        
        if success and 'id' in response:
            self.created_links.append(response)
            print(f"   Created link: {response.get('short_code')}")
            return True
        return False

    def test_create_custom_link(self):
        """Test creating a link with custom code"""
        if not self.token:
            self.log_test("Create Custom Link", False, "No token available")
            return False
            
        custom_code = f"test{datetime.now().strftime('%H%M%S')}"
        
        success, response = self.run_test(
            "Create Custom Link",
            "POST",
            "links",
            200,
            data={
                "original_url": "https://www.google.com",
                "title": "Google Link",
                "custom_code": custom_code
            }
        )
        
        if success and response.get('short_code') == custom_code:
            self.created_links.append(response)
            print(f"   Created custom link: {custom_code}")
            return True
        return False

    def test_get_links(self):
        """Test getting user's links"""
        if not self.token:
            self.log_test("Get Links", False, "No token available")
            return False
            
        success, response = self.run_test(
            "Get Links",
            "GET",
            "links",
            200
        )
        
        if success:
            print(f"   Found {len(response)} links")
            return True
        return False

    def test_get_redirect_info(self):
        """Test getting redirect info for a short code"""
        if not self.created_links:
            self.log_test("Get Redirect Info", False, "No links created")
            return False
            
        short_code = self.created_links[0]['short_code']
        
        success, response = self.run_test(
            "Get Redirect Info",
            "GET",
            f"r/{short_code}",
            200
        )
        
        if success and 'original_url' in response:
            print(f"   Redirect info for {short_code}: {response.get('original_url')}")
            return True
        return False

    def test_record_click(self):
        """Test recording a click"""
        if not self.created_links:
            self.log_test("Record Click", False, "No links created")
            return False
            
        short_code = self.created_links[0]['short_code']
        
        success, response = self.run_test(
            "Record Click",
            "POST",
            f"r/{short_code}/click",
            200,
            headers={'User-Agent': 'Mozilla/5.0 (Test Browser)'}
        )
        
        if success and 'recorded' in response:
            print(f"   Click recorded for {short_code}")
            return True
        return False

    def test_get_analytics(self):
        """Test getting analytics/stats"""
        if not self.token:
            self.log_test("Get Analytics", False, "No token available")
            return False
            
        success, response = self.run_test(
            "Get Analytics",
            "GET",
            "stats",
            200
        )
        
        if success:
            stats = response
            print(f"   Total links: {stats.get('total_links', 0)}")
            print(f"   Total clicks: {stats.get('total_clicks', 0)}")
            print(f"   Unique visitors: {stats.get('unique_visitors', 0)}")
            return True
        return False

    def test_toggle_link(self):
        """Test toggling link active status"""
        if not self.token or not self.created_links:
            self.log_test("Toggle Link", False, "No token or links available")
            return False
            
        link_id = self.created_links[0]['id']
        
        success, response = self.run_test(
            "Toggle Link",
            "PATCH",
            f"links/{link_id}/toggle",
            200
        )
        
        if success and 'is_active' in response:
            print(f"   Link toggled to: {response.get('is_active')}")
            return True
        return False

    def test_delete_link(self):
        """Test deleting a link"""
        if not self.token or not self.created_links:
            self.log_test("Delete Link", False, "No token or links available")
            return False
            
        # Use the last created link for deletion
        link_to_delete = self.created_links[-1]
        link_id = link_to_delete['id']
        
        success, response = self.run_test(
            "Delete Link",
            "DELETE",
            f"links/{link_id}",
            200
        )
        
        if success:
            print(f"   Deleted link: {link_to_delete.get('short_code')}")
            return True
        return False

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Link Shortener API Tests")
        print(f"   Base URL: {self.base_url}")
        print(f"   API URL: {self.api_url}")
        print("=" * 60)

        # Test sequence
        tests = [
            ("Health Check", self.test_health_check),
            ("User Registration", self.test_user_registration),
            ("Get Current User", self.test_get_current_user),
            ("Create Link", self.test_create_link),
            ("Create Custom Link", self.test_create_custom_link),
            ("Get Links", self.test_get_links),
            ("Get Redirect Info", self.test_get_redirect_info),
            ("Record Click", self.test_record_click),
            ("Get Analytics", self.test_get_analytics),
            ("Toggle Link", self.test_toggle_link),
            ("Delete Link", self.test_delete_link),
        ]

        # Also test login with existing credentials
        print("\n🔄 Testing login with existing test credentials...")
        login_success = self.test_user_login()
        if login_success:
            print("✅ Login with test credentials successful")
        else:
            print("❌ Login with test credentials failed")

        # Run all tests
        for test_name, test_func in tests:
            try:
                test_func()
            except Exception as e:
                self.log_test(test_name, False, f"Exception: {str(e)}")

        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary:")
        print(f"   Tests Run: {self.tests_run}")
        print(f"   Tests Passed: {self.tests_passed}")
        print(f"   Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"   Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        return self.tests_passed == self.tests_run

def main():
    """Main test runner"""
    tester = LinkShortenerAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())