"""
Find admin user in any collection
"""
import asyncio
from app.database.mongodb import connect_to_mongo, get_database, close_mongo_connection


async def find_admin():
    """Find admin user in all collections"""
    
    await connect_to_mongo()
    db = get_database()
    
    print("="*60)
    print("SEARCHING FOR ADMIN USER")
    print("="*60)
    
    # List all collections
    collections = await db.list_collection_names()
    print(f"\nFound {len(collections)} collections: {collections}")
    
    # Search each collection for admin
    for coll_name in collections:
        print(f"\n📁 Checking collection: {coll_name}")
        
        # Try to find by role
        docs = await db[coll_name].find({"role": "admin"}).limit(5).to_list(length=5)
        if docs:
            print(f"   ✅ Found {len(docs)} admin(s) by role!")
            for doc in docs:
                print(f"   - ID: {doc.get('_id')}")
                print(f"     Name: {doc.get('first_name', '')} {doc.get('last_name', '')}")
                print(f"     Email: {doc.get('email', 'NOT SET')}")
                print(f"     Username: {doc.get('username', 'N/A')}")
                
                # Update email if not set
                if not doc.get('email'):
                    print(f"     ⚠️ Setting email...")
                    await db[coll_name].update_one(
                        {"_id": doc["_id"]},
                        {"$set": {"email": "bazaziz85@gmail.com"}}
                    )
                    print(f"     ✅ Email set to bazaziz85@gmail.com")
        
        # Also try to find by username if it looks like admin
        docs = await db[coll_name].find({"username": {"$regex": "admin", "$options": "i"}}).limit(5).to_list(length=5)
        if docs:
            print(f"   ℹ️ Found {len(docs)} user(s) with 'admin' in username")
            for doc in docs:
                print(f"   - Username: {doc.get('username')}, Role: {doc.get('role', 'N/A')}")
    
    print("\n" + "="*60)
    
    await close_mongo_connection()


if __name__ == "__main__":
    asyncio.run(find_admin())
