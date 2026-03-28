package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type InquiryStatus string

const (
	StatusNew        InquiryStatus = "new"
	StatusInProgress InquiryStatus = "in_progress"
	StatusResolved   InquiryStatus = "resolved"
	StatusClosed     InquiryStatus = "closed"
)

type Inquiry struct {
	ID         primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	Name       string             `json:"name" bson:"name"`
	Email      string             `json:"email" bson:"email"`
	Phone      string             `json:"phone" bson:"phone"`
	ServiceID  string             `json:"serviceId" bson:"serviceId"`   // single (legacy)
	ServiceIDs []string           `json:"serviceIds" bson:"serviceIds"` // multi-select
	Message    string             `json:"message" bson:"message"`
	Status     InquiryStatus      `json:"status" bson:"status"`
	CreatedAt  time.Time          `json:"createdAt" bson:"createdAt"`
	UpdatedAt  time.Time          `json:"updatedAt" bson:"updatedAt"`
}

type InquiryInput struct {
	Name       string   `json:"name" binding:"required"`
	Email      string   `json:"email" binding:"required,email"`
	Phone      string   `json:"phone" binding:"required"`
	ServiceID  string   `json:"serviceId"`
	ServiceIDs []string `json:"serviceIds"`
	Message    string   `json:"message" binding:"required"`
}

type InquiryStatusUpdate struct {
	Status InquiryStatus `json:"status" binding:"required"`
}
