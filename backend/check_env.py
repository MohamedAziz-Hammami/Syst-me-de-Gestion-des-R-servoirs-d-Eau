"""
Check what password is being loaded
"""
import os
from dotenv import load_dotenv

load_dotenv()

print("="*60)
print("CHECKING ENVIRONMENT VARIABLES")
print("="*60)

smtp_password = os.getenv("SMTP_PASSWORD", "NOT SET")
print(f"\nSMTP_PASSWORD from .env: '{smtp_password}'")
print(f"Length: {len(smtp_password)}")
print(f"Has spaces: {' ' in smtp_password}")
print(f"Repr: {repr(smtp_password)}")

print("\n" + "="*60)
