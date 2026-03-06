"""
Direct test - send email NOW
"""
import asyncio
import aiosmtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart


async def send_test_now():
    """Send test email directly"""
    
    print("="*60)
    print("DIRECT EMAIL TEST")
    print("="*60)
    
    # SMTP Configuration
    smtp_host = "smtp.gmail.com"
    smtp_port = 587
    smtp_user = "mohamedazizhammami0@gmail.com"
    smtp_password = "qaqntlzpykpjdste"
    to_email = "bazaziz85@gmail.com"
    
    print(f"\nSending from: {smtp_user}")
    print(f"Sending to: {to_email}")
    print(f"SMTP: {smtp_host}:{smtp_port}")
    
    try:
        # Create message
        message = MIMEMultipart("alternative")
        message["From"] = f"Reservoir System <{smtp_user}>"
        message["To"] = to_email
        message["Subject"] = "🚨 TEST - Email Alert System"
        
        html = """
        <html>
        <body style="font-family: Arial; padding: 20px;">
            <h2 style="color: #dc2626;">🚨 TEST EMAIL</h2>
            <p>If you receive this, the email system is working!</p>
            <p><strong>Time:</strong> Now</p>
        </body>
        </html>
        """
        
        message.attach(MIMEText(html, "html"))
        
        print("\n📧 Sending email...")
        
        # Send email
        await aiosmtplib.send(
            message,
            hostname=smtp_host,
            port=smtp_port,
            username=smtp_user,
            password=smtp_password,
            start_tls=True,
        )
        
        print("✅ EMAIL SENT SUCCESSFULLY!")
        print(f"Check {to_email} inbox")
        
    except Exception as e:
        print(f"❌ FAILED: {e}")
        import traceback
        traceback.print_exc()
    
    print("\n" + "="*60)


if __name__ == "__main__":
    asyncio.run(send_test_now())
