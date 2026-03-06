"""
Verify admin email is set and test email sending directly
"""
import asyncio
import os
from app.database.mongodb import connect_to_mongo, get_database, close_mongo_connection
from app.services.email_service import email_service


async def test_email_system():
    """Test the complete email system"""
    
    await connect_to_mongo()
    db = get_database()
    
    print("="*60)
    print("EMAIL SYSTEM TEST")
    print("="*60)
    
    # 1. Check admin email
    print("\n1. Checking admin email in database...")
    admin = await db.simpleusers.find_one({"role": "admin"})
    if admin:
        print(f"   ✅ Admin found: {admin.get('first_name', '')} {admin.get('last_name', '')}")
        print(f"   Email: {admin.get('email', 'NOT SET')}")
        
        if not admin.get('email'):
            print("   ⚠️ Setting email to bazaziz85@gmail.com...")
            await db.simpleusers.update_one(
                {"_id": admin["_id"]},
                {"$set": {"email": "bazaziz85@gmail.com"}}
            )
            print("   ✅ Email updated!")
    else:
        print("   ❌ No admin found!")
        return
    
    # 2. Check SMTP config
    print("\n2. Checking SMTP configuration...")
    print(f"   Host: {os.getenv('SMTP_HOST', 'NOT SET')}")
    print(f"   Port: {os.getenv('SMTP_PORT', 'NOT SET')}")
    print(f"   User: {os.getenv('SMTP_USER', 'NOT SET')}")
    print(f"   Password: {'SET' if os.getenv('SMTP_PASSWORD') else 'NOT SET'}")
    
    # 3. Test sending email
    print("\n3. Testing email send...")
    try:
        success = await email_service.send_test_email("bazaziz85@gmail.com")
        if success:
            print("   ✅ Test email sent successfully!")
            print("   📧 Check bazaziz85@gmail.com")
        else:
            print("   ❌ Failed to send test email")
    except Exception as e:
        print(f"   ❌ Error: {e}")
        import traceback
        traceback.print_exc()
    
    print("\n" + "="*60)
    
    await close_mongo_connection()


if __name__ == "__main__":
    asyncio.run(test_email_system())
