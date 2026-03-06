"""
Direct SMTP test with current credentials
"""
import asyncio
import os
from dotenv import load_dotenv
import aiosmtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

load_dotenv()

async def test_smtp():
    smtp_user = os.getenv("SMTP_USER")
    smtp_password = os.getenv("SMTP_PASSWORD")
    
    print("="*60)
    print("DIRECT SMTP TEST")
    print("="*60)
    print(f"User: {smtp_user}")
    print(f"Password: {smtp_password}")
    print(f"Password length: {len(smtp_password)}")
    print("="*60)
    
    try:
        message = MIMEMultipart()
        message["From"] = smtp_user
        message["To"] = "bazaziz85@gmail.com"
        message["Subject"] = "Test Direct"
        message.attach(MIMEText("Test", "plain"))
        
        print("\nConnecting to Gmail SMTP...")
        await aiosmtplib.send(
            message,
            hostname="smtp.gmail.com",
            port=587,
            username=smtp_user,
            password=smtp_password,
            start_tls=True,
            timeout=30,
        )
        print("✅ SUCCESS! Email sent!")
        
    except Exception as e:
        print(f"❌ FAILED: {e}")
        print(f"\nError type: {type(e)}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_smtp())
