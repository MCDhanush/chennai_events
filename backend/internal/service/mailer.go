package service

import (
	"context"
	"crypto/tls"
	"fmt"
	"net"
	"net/smtp"
	"strings"

	"github.com/chennai-events/backend/internal/config"
	"github.com/chennai-events/backend/internal/storage"
	"go.mongodb.org/mongo-driver/bson"
)

// getAdminNotificationEmail reads the contact_email from the content collection
// (set via admin UI → Site Content → Contact Email), falling back to SMTP_TO env var.
func getAdminNotificationEmail() string {
	col := storage.GetCollection("content")
	var result struct {
		Value string `bson:"value"`
	}
	err := col.FindOne(context.Background(), bson.M{"key": "contact_email"}).Decode(&result)
	if err == nil && result.Value != "" {
		return result.Value
	}
	return config.App.SMTPTo
}

func buildHTMLEmail(name, email, phone, message string, serviceIDs []string) string {
	services := "None"
	if len(serviceIDs) > 0 {
		services = strings.Join(serviceIDs, ", ")
	}

	return fmt.Sprintf(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
  <table width="100%%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:30px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);">

        <!-- Header with logo -->
        <tr>
          <td style="background:linear-gradient(135deg,#7c3aed,#ec4899);padding:32px 40px;text-align:center;">
            <div style="display:inline-block;background:rgba(255,255,255,0.15);border-radius:50%%;width:64px;height:64px;line-height:64px;font-size:28px;margin-bottom:12px;">🎉</div>
            <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:700;letter-spacing:0.5px;">Chennai Events</h1>
            <p style="margin:6px 0 0;color:rgba(255,255,255,0.85);font-size:13px;">New Inquiry Notification</p>
          </td>
        </tr>

        <!-- Alert banner -->
        <tr>
          <td style="background:#fdf4ff;border-left:4px solid #7c3aed;padding:14px 40px;">
            <p style="margin:0;color:#7c3aed;font-size:14px;font-weight:600;">📬 You have a new inquiry from <strong>%s</strong></p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:32px 40px;">

            <!-- Customer Details -->
            <h2 style="margin:0 0 16px;font-size:16px;color:#1f2937;border-bottom:1px solid #e5e7eb;padding-bottom:8px;">Customer Details</h2>
            <table width="100%%" cellpadding="8" cellspacing="0" style="border-collapse:collapse;">
              <tr style="background:#f9fafb;">
                <td style="width:30%%;color:#6b7280;font-size:13px;font-weight:600;border-radius:6px 0 0 6px;padding:10px 14px;">Name</td>
                <td style="color:#111827;font-size:14px;padding:10px 14px;">%s</td>
              </tr>
              <tr>
                <td style="color:#6b7280;font-size:13px;font-weight:600;padding:10px 14px;">Email</td>
                <td style="padding:10px 14px;"><a href="mailto:%s" style="color:#7c3aed;text-decoration:none;font-size:14px;">%s</a></td>
              </tr>
              <tr style="background:#f9fafb;">
                <td style="color:#6b7280;font-size:13px;font-weight:600;padding:10px 14px;">Phone</td>
                <td style="padding:10px 14px;"><a href="tel:%s" style="color:#7c3aed;text-decoration:none;font-size:14px;">%s</a></td>
              </tr>
              <tr>
                <td style="color:#6b7280;font-size:13px;font-weight:600;padding:10px 14px;">Services</td>
                <td style="color:#111827;font-size:14px;padding:10px 14px;">%s</td>
              </tr>
            </table>

            <!-- Message -->
            <h2 style="margin:24px 0 12px;font-size:16px;color:#1f2937;border-bottom:1px solid #e5e7eb;padding-bottom:8px;">Message</h2>
            <div style="background:#f9fafb;border-radius:8px;padding:16px;color:#374151;font-size:14px;line-height:1.6;white-space:pre-wrap;">%s</div>

            <!-- CTA -->
            <div style="margin-top:28px;text-align:center;">
              <a href="mailto:%s" style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#ec4899);color:#ffffff;text-decoration:none;padding:12px 32px;border-radius:8px;font-size:14px;font-weight:600;">Reply to Customer</a>
            </div>

          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f9fafb;padding:20px 40px;text-align:center;border-top:1px solid #e5e7eb;">
            <p style="margin:0;color:#9ca3af;font-size:12px;">This is an automated notification from <strong>Chennai Events</strong>.<br>Do not reply to this email directly.</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`, name, name, email, email, phone, phone, services, message, email)
}

// SendInquiryNotification emails the admin when a new inquiry is submitted.
// It does nothing (silently) if SMTP is not configured.
func SendInquiryNotification(name, email, phone, message string, serviceIDs []string) error {
	cfg := config.App
	if cfg.SMTPHost == "" {
		return nil
	}

	to := getAdminNotificationEmail()
	if to == "" {
		return nil
	}

	subject := fmt.Sprintf("New Inquiry from %s", name)
	htmlBody := buildHTMLEmail(name, email, phone, message, serviceIDs)

	msg := "From: " + cfg.SMTPFrom + "\r\n" +
		"To: " + to + "\r\n" +
		"Subject: " + subject + "\r\n" +
		"MIME-Version: 1.0\r\n" +
		"Content-Type: text/html; charset=UTF-8\r\n" +
		"\r\n" +
		htmlBody

	addr := cfg.SMTPHost + ":" + cfg.SMTPPort

	// Dial plain TCP first, then upgrade to TLS via STARTTLS (required by Brevo on port 587)
	conn, err := net.Dial("tcp", addr)
	if err != nil {
		return fmt.Errorf("smtp dial: %w", err)
	}

	client, err := smtp.NewClient(conn, cfg.SMTPHost)
	if err != nil {
		return fmt.Errorf("smtp client: %w", err)
	}
	defer client.Close()

	// Upgrade to TLS
	tlsConfig := &tls.Config{ServerName: cfg.SMTPHost}
	if err = client.StartTLS(tlsConfig); err != nil {
		return fmt.Errorf("starttls: %w", err)
	}

	// Authenticate after TLS
	auth := smtp.PlainAuth("", cfg.SMTPUser, cfg.SMTPPass, cfg.SMTPHost)
	if err = client.Auth(auth); err != nil {
		return fmt.Errorf("smtp auth: %w", err)
	}

	if err = client.Mail(cfg.SMTPFrom); err != nil {
		return fmt.Errorf("smtp mail from: %w", err)
	}
	if err = client.Rcpt(to); err != nil {
		return fmt.Errorf("smtp rcpt: %w", err)
	}

	w, err := client.Data()
	if err != nil {
		return fmt.Errorf("smtp data: %w", err)
	}
	if _, err = w.Write([]byte(msg)); err != nil {
		return fmt.Errorf("smtp write: %w", err)
	}
	if err = w.Close(); err != nil {
		return fmt.Errorf("smtp close: %w", err)
	}

	return client.Quit()
}
