"""Fix email_service.py by removing duplicate content"""

# Read the file
with open('app/services/email_service.py', 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Keep only lines up to 288 (the correct ending of _create_alert_email_html)
correct_lines = lines[:288]

# Add the test email method and singleton
ending = """
    async def send_test_email(self, to_email: str) -> bool:
        \"\"\"Send a test email to verify configuration\"\"\"
        html_content = \"\"\"
        <html>
        <body style="font-family: Arial, sans-serif; padding: 20px;">
            <h2 style="color: #667eea;">✅ Test Email - Configuration Réussie</h2>
            <p>Votre configuration email fonctionne correctement!</p>
            <p>Le système d'alertes est maintenant opérationnel.</p>
        </body>
        </html>
        \"\"\"
        
        return await self.send_email(
            to_emails=[to_email],
            subject="Test - Système d'Alertes Réservoir",
            html_content=html_content,
            text_content="Test email - Configuration réussie!"
        )


# Singleton instance
email_service = EmailService()
"""

# Write the fixed file
with open('app/services/email_service.py', 'w', encoding='utf-8') as f:
    f.writelines(correct_lines)
    f.write(ending)

print("✅ File fixed! Removed duplicate content.")
print(f"Original lines: {len(lines)}")
print(f"Fixed lines: {len(correct_lines) + ending.count(chr(10))}")
