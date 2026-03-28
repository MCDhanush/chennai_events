package service

import (
	"context"
	"fmt"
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
	body := fmt.Sprintf(
		"You have a new inquiry:\n\nName:     %s\nEmail:    %s\nPhone:    %s\nServices: %s\nMessage:\n%s",
		name, email, phone, strings.Join(serviceIDs, ", "), message,
	)

	msg := "From: " + cfg.SMTPFrom + "\r\n" +
		"To: " + to + "\r\n" +
		"Subject: " + subject + "\r\n" +
		"\r\n" +
		body

	addr := cfg.SMTPHost + ":" + cfg.SMTPPort
	auth := smtp.PlainAuth("", cfg.SMTPUser, cfg.SMTPPass, cfg.SMTPHost)
	return smtp.SendMail(addr, auth, cfg.SMTPFrom, []string{to}, []byte(msg))
}
