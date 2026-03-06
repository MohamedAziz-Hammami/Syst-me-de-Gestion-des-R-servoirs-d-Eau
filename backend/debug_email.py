"""
Debug script to check email alert configuration
"""
import asyncio
from app.database.mongodb import connect_to_mongo, get_database, close_mongo_connection


async def debug_email_config():
    """Check email configuration and admin setup"""
    
    # Connect to database
    await connect_to_mongo()
    db = get_database()
    
    if db is None:
        print("❌ Database connection failed")
        return
    
    print("=" * 60)
    print("EMAIL ALERT SYSTEM - DEBUG")
    print("=" * 60)
    
    # 1. Check admin users
    print("\n1. Checking admin users...")
    admins = await db.users.find({"role": "admin"}).to_list(length=None)
    print(f"   Found {len(admins)} admin(s)")
    
    for admin in admins:
        print(f"\n   Admin: {admin.get('first_name', '')} {admin.get('last_name', '')}")
        print(f"   Email: {admin.get('email', 'NO EMAIL SET')}")
        print(f"   ID: {admin.get('_id')}")
    
    # 2. Check alert history
    print("\n2. Checking alert history...")
    alerts = await db.alert_history.find().sort("sent_at", -1).limit(5).to_list(length=5)
    print(f"   Found {len(alerts)} recent alert(s)")
    
    for alert in alerts:
        print(f"\n   Alert: {alert.get('alert_type')}")
        print(f"   Reservoir: {alert.get('reservoir_id')}")
        print(f"   Level: {alert.get('level')}%")
        print(f"   Sent to: {alert.get('admin_emails')}")
        print(f"   Time: {alert.get('sent_at')}")
    
    # 3. Check reservoirs
    print("\n3. Checking reservoir levels...")
    reservoirs = await db.reservoirs.find().to_list(length=None)
    print(f"   Found {len(reservoirs)} reservoir(s)")
    
    for res in reservoirs:
        level_pct = (res.get('niveau_actuel', 0) / res.get('capacite_max', 1)) * 100
        print(f"\n   Reservoir: {res.get('nom')}")
        print(f"   Level: {level_pct:.1f}%")
        print(f"   Status: ", end="")
        if level_pct < 20:
            print("🔴 CRITIQUE BAS - Should trigger alert!")
        elif level_pct > 90:
            print("🟠 CRITIQUE HAUT - Should trigger alert!")
        else:
            print("🟢 Normal")
    
    # 4. Check environment variables
    print("\n4. Checking email configuration...")
    import os
    smtp_user = os.getenv("SMTP_USER", "NOT SET")
    smtp_host = os.getenv("SMTP_HOST", "NOT SET")
    print(f"   SMTP Host: {smtp_host}")
    print(f"   SMTP User: {smtp_user}")
    print(f"   SMTP Password: {'SET' if os.getenv('SMTP_PASSWORD') else 'NOT SET'}")
    
    print("\n" + "=" * 60)
    print("DEBUG COMPLETE")
    print("=" * 60)
    
    await close_mongo_connection()


if __name__ == "__main__":
    asyncio.run(debug_email_config())
