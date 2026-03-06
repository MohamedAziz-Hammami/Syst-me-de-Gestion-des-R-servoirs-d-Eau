"""
Email Service for sending alerts and notifications
"""
import os
from dotenv import load_dotenv

# Load environment variables FIRST
load_dotenv()

import aiosmtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from jinja2 import Template
from datetime import datetime
from typing import List, Optional

class EmailService:
    """Service for sending email notifications"""
    
    def __init__(self):
        self.smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.smtp_user = os.getenv("SMTP_USER", "")
        self.smtp_password = os.getenv("SMTP_PASSWORD", "")
        self.from_email = os.getenv("ALERT_FROM_EMAIL", self.smtp_user)
        self.from_name = os.getenv("ALERT_FROM_NAME", "Système de Gestion des Réservoirs")
        
        # Debug logging
        print(f"[EMAIL CONFIG] Host: {self.smtp_host}")
        print(f"[EMAIL CONFIG] Port: {self.smtp_port}")
        print(f"[EMAIL CONFIG] User: {self.smtp_user}")
        print(f"[EMAIL CONFIG] Password length: {len(self.smtp_password)}")
        print(f"[EMAIL CONFIG] Password has spaces: {' ' in self.smtp_password}")
    
    async def send_email(
        self,
        to_emails: List[str],
        subject: str,
        html_content: str,
        text_content: Optional[str] = None
    ) -> bool:
        """
        Send an email
        
        Args:
            to_emails: List of recipient email addresses
            subject: Email subject
            html_content: HTML email body
            text_content: Plain text fallback (optional)
        
        Returns:
            bool: True if sent successfully, False otherwise
        """
        try:
            print(f"[EMAIL] Attempting to send to {', '.join(to_emails)}")
            print(f"[EMAIL] Using SMTP: {self.smtp_host}:{self.smtp_port}")
            print(f"[EMAIL] From: {self.smtp_user}")
            
            # Create message
            message = MIMEMultipart("alternative")
            message["From"] = f"{self.from_name} <{self.from_email}>"
            message["To"] = ", ".join(to_emails)
            message["Subject"] = subject
            
            # Add text and HTML parts
            if text_content:
                text_part = MIMEText(text_content, "plain")
                message.attach(text_part)
            
            html_part = MIMEText(html_content, "html")
            message.attach(html_part)
            
            # Send email with detailed error handling
            print(f"[EMAIL] Connecting to SMTP server...")
            await aiosmtplib.send(
                message,
                hostname=self.smtp_host,
                port=self.smtp_port,
                username=self.smtp_user,
                password=self.smtp_password,
                start_tls=True,
                timeout=30,
            )
            
            print(f"[EMAIL] Successfully sent to {', '.join(to_emails)}")
            return True
            
        except Exception as e:
            print(f"[EMAIL ERROR] Failed to send email: {e}")
            return False
    
    async def send_critical_level_alert(
        self,
        admin_emails: List[str],
        reservoir_name: str,
        current_level: float,
        alert_type: str,  # 'critique_bas' or 'critique_haut'
        reservoir_id: str
    ) -> bool:
        """
        Send critical reservoir level alert to admins
        
        Args:
            admin_emails: List of admin email addresses
            reservoir_name: Name of the reservoir
            current_level: Current water level percentage
            alert_type: Type of alert (critique_bas or critique_haut)
            reservoir_id: ID of the reservoir
        
        Returns:
            bool: True if sent successfully
        """
        # Determine alert details
        if alert_type == "critique_bas":
            alert_title = "🚨 ALERTE: Niveau Critique Bas"
            alert_color = "#dc2626"
            alert_message = f"Le niveau d'eau du réservoir <strong>{reservoir_name}</strong> est tombé à un niveau critique de <strong>{current_level:.1f}%</strong>."
            recommendation = "Action immédiate requise: Vérifiez l'approvisionnement en eau et envisagez un remplissage d'urgence."
        else:  # critique_haut
            alert_title = "⚠️ ALERTE: Niveau Critique Haut"
            alert_color = "#ea580c"
            alert_message = f"Le niveau d'eau du réservoir <strong>{reservoir_name}</strong> a atteint un niveau critique de <strong>{current_level:.1f}%</strong>."
            recommendation = "Action immédiate requise: Vérifiez le système de drainage et envisagez une évacuation contrôlée."
        
        # Create HTML email
        html_content = self._create_alert_email_html(
            alert_title=alert_title,
            alert_color=alert_color,
            reservoir_name=reservoir_name,
            current_level=current_level,
            alert_message=alert_message,
            recommendation=recommendation,
            reservoir_id=reservoir_id
        )
        
        # Create plain text version
        text_content = f"""
{alert_title}

Réservoir: {reservoir_name}
Niveau actuel: {current_level:.1f}%

{alert_message}

{recommendation}

Consultez le tableau de bord pour plus de détails.
        """
        
        # Send email
        subject = f"{alert_title} - {reservoir_name}"
        return await self.send_email(
            to_emails=admin_emails,
            subject=subject,
            html_content=html_content,
            text_content=text_content
        )
    
    def _create_alert_email_html(
        self,
        alert_title: str,
        alert_color: str,
        reservoir_name: str,
        current_level: float,
        alert_message: str,
        recommendation: str,
        reservoir_id: str
    ) -> str:
        """Create professional HTML email for alert"""
        
        template = Template("""
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ alert_title }}</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(135deg, {{ alert_color }} 0%, {{ alert_color }}dd 100%); padding: 40px 30px; text-align: center;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 800;">
                                {{ alert_title }}
                            </h1>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px 30px;">
                            <!-- Alert Info Box -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef2f2; border-left: 4px solid {{ alert_color }}; border-radius: 8px; margin-bottom: 30px;">
                                <tr>
                                    <td style="padding: 20px;">
                                        <p style="margin: 0 0 15px 0; color: #1f2937; font-size: 16px; line-height: 1.6;">
                                            {{ alert_message }}
                                        </p>
                                        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 20px;">
                                            <tr>
                                                <td style="padding: 15px; background-color: #ffffff; border-radius: 6px;">
                                                    <p style="margin: 0; color: #6b7280; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">
                                                        Niveau Actuel
                                                    </p>
                                                    <p style="margin: 5px 0 0 0; color: {{ alert_color }}; font-size: 32px; font-weight: 800;">
                                                        {{ current_level }}%
                                                    </p>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Recommendation -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #eff6ff; border-radius: 8px; margin-bottom: 30px;">
                                <tr>
                                    <td style="padding: 20px;">
                                        <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 14px; font-weight: 700;">
                                            📋 Recommandation
                                        </p>
                                        <p style="margin: 0; color: #4b5563; font-size: 14px; line-height: 1.6;">
                                            {{ recommendation }}
                                        </p>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Action Button -->
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center" style="padding: 20px 0;">
                                        <a href="http://localhost:5173/dashboard" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-weight: 700; font-size: 16px; box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);">
                                            Voir le Tableau de Bord
                                        </a>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Details -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 30px; padding-top: 30px; border-top: 1px solid #e5e7eb;">
                                <tr>
                                    <td>
                                        <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 12px;">
                                            <strong>Réservoir:</strong> {{ reservoir_name }}
                                        </p>
                                        <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 12px;">
                                            <strong>Date:</strong> {{ timestamp }}
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
                            <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px; font-weight: 600;">
                                Système de Gestion des Réservoirs
                            </p>
                            <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                                Cet email a été envoyé automatiquement. Ne pas répondre.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
        """)
        
        return template.render(
            alert_title=alert_title,
            alert_color=alert_color,
            reservoir_name=reservoir_name,
            current_level=current_level,
            alert_message=alert_message,
            recommendation=recommendation,
            reservoir_id=reservoir_id,
            timestamp=datetime.now().strftime("%d/%m/%Y à %H:%M")
        )

    async def send_test_email(self, to_email: str) -> bool:
        """Send a test email to verify configuration"""
        html_content = """
        <html>
        <body style="font-family: Arial, sans-serif; padding: 20px;">
            <h2 style="color: #667eea;">✅ Test Email - Configuration Réussie</h2>
            <p>Votre configuration email fonctionne correctement!</p>
            <p>Le système d'alertes est maintenant opérationnel.</p>
        </body>
        </html>
        """
        
        return await self.send_email(
            to_emails=[to_email],
            subject="Test - Système d'Alertes Réservoir",
            html_content=html_content,
            text_content="Test email - Configuration réussie!"
        )


# Singleton instance
email_service = EmailService()
