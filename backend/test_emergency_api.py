"""
Test script to verify emergency API endpoint is working
Run this to test if the backend is receiving and processing emergency reports
"""
import requests
import json

# Configuration
API_URL = "http://localhost:8000"
# You need to replace this with a valid employee token
# Get it from browser localStorage after logging in as employee
TOKEN = "YOUR_EMPLOYEE_TOKEN_HERE"

def test_create_emergency():
    """Test creating an emergency"""
    print("=" * 60)
    print("Testing Emergency Creation API")
    print("=" * 60)
    
    # Emergency data
    emergency_data = {
        "reservoir_id": "696fefe8e772292206957de8",  # Replace with valid reservoir ID
        "urgence_type": "haute",
        "titre": "Test urgence from Python script",
        "description": "Ceci est un test pour vérifier que l'API fonctionne correctement"
    }
    
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {TOKEN}"
    }
    
    try:
        print(f"\n📤 Sending POST request to {API_URL}/api/urgences")
        print(f"📝 Data: {json.dumps(emergency_data, indent=2)}")
        
        response = requests.post(
            f"{API_URL}/api/urgences",
            json=emergency_data,
            headers=headers
        )
        
        print(f"\n📊 Response Status: {response.status_code}")
        
        if response.status_code == 200:
            print("✅ SUCCESS! Emergency created successfully!")
            print(f"📄 Response: {json.dumps(response.json(), indent=2)}")
            return True
        else:
            print(f"❌ FAILED! Status code: {response.status_code}")
            print(f"📄 Response: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ ERROR: Cannot connect to backend. Is it running on port 8000?")
        return False
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")
        return False

def test_get_statistics():
    """Test getting statistics"""
    print("\n" + "=" * 60)
    print("Testing Statistics API")
    print("=" * 60)
    
    headers = {
        "Authorization": f"Bearer {TOKEN}"
    }
    
    try:
        print(f"\n📤 Sending GET request to {API_URL}/api/urgences/statistics")
        
        response = requests.get(
            f"{API_URL}/api/urgences/statistics",
            headers=headers
        )
        
        print(f"\n📊 Response Status: {response.status_code}")
        
        if response.status_code == 200:
            print("✅ SUCCESS! Statistics retrieved!")
            print(f"📄 Response: {json.dumps(response.json(), indent=2)}")
            return True
        else:
            print(f"❌ FAILED! Status code: {response.status_code}")
            print(f"📄 Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")
        return False

if __name__ == "__main__":
    print("\n🚀 Emergency API Test Script")
    print("=" * 60)
    
    if TOKEN == "YOUR_EMPLOYEE_TOKEN_HERE":
        print("\n⚠️  WARNING: You need to set a valid employee token!")
        print("\nHow to get your token:")
        print("1. Open browser and login as employee")
        print("2. Open DevTools (F12)")
        print("3. Go to Console tab")
        print("4. Type: localStorage.getItem('token')")
        print("5. Copy the token and paste it in this script\n")
    else:
        # Run tests
        test_create_emergency()
        test_get_statistics()
        
        print("\n" + "=" * 60)
        print("✅ Tests completed!")
        print("=" * 60)
        print("\nNext steps:")
        print("1. Check MongoDB: db.urgencetechnique.find().pretty()")
        print("2. If collection exists, the API is working!")
        print("3. If not, check backend logs for errors\n")
