"""
Update admin email in simpleusers collection
"""
import asyncio
from app.database.mongodb import connect_to_mongo, get_database, close_mongo_connection


async def update_admin_email():
    """Update admin user email in simpleusers collection"""
    
    await connect_to_mongo()
    db = get_database()
    
    if db is None:
        print("❌ Database connection failed")
        return
    
    # Find admin user in simpleusers
    admin = await db.simpleusers.find_one({"role": "admin"})
    
    if not admin:
        print("❌ No admin user found in simpleusers collection")
        return
    
    print(f"Found admin: {admin.get('first_name', '')} {admin.get('last_name', '')}")
    print(f"Current email: {admin.get('email', 'NO EMAIL')}")
    
    # Update email
    result = await db.simpleusers.update_one(
        {"_id": admin["_id"]},
        {"$set": {"email": "bazaziz85@gmail.com"}}
    )
    
    if result.modified_count > 0:
        print(f"✅ Updated admin email to: bazaziz85@gmail.com")
    else:
        print("ℹ️ Email already set or no changes made")
    
    # Verify
    updated_admin = await db.simpleusers.find_one({"_id": admin["_id"]})
    print(f"Verified email: {updated_admin.get('email')}")
    
    await close_mongo_connection()


if __name__ == "__main__":
    asyncio.run(update_admin_email())
