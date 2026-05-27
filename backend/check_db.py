import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from decouple import config

async def run():
    mongo_url = config('MONGODB_URL')
    db_name = config('DATABASE_NAME', default='project2')
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    # Let's ensure admin@admin.com is an admin
    result = await db.users.update_one({'email': 'admin@admin.com'}, {'$set': {'role': 'admin'}})
    if result.matched_count == 0:
        print("admin@admin.com not found! Finding the first user and making them admin.")
        first_user = await db.users.find_one({})
        if first_user:
            await db.users.update_one({'_id': first_user['_id']}, {'$set': {'role': 'admin'}})
            print(f"Made {first_user.get('email', first_user.get('username'))} an admin.")
    else:
        print("Updated admin@admin.com to admin role")
        
    users = await db.users.find().to_list(100)
    print([(u.get('email', u.get('username')), u.get('role', 'user')) for u in users])

asyncio.run(run())
