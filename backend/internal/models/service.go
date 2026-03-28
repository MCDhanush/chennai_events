package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type PricingTier struct {
	Name        string  `json:"name" bson:"name"`
	Price       float64 `json:"price" bson:"price"`
	Description string  `json:"description" bson:"description"`
}

// ServiceSection represents a dynamic custom section admin adds to a service
type ServiceSection struct {
	ID      string `json:"id" bson:"id"`
	Title   string `json:"title" bson:"title"`
	Content string `json:"content" bson:"content"`
	Order   int    `json:"order" bson:"order"`
}

type Service struct {
	ID          primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	Title       string             `json:"title" bson:"title"`
	Description string             `json:"description" bson:"description"`
	Category    string             `json:"category" bson:"category"`
	Images      []string           `json:"images" bson:"images"`
	Pricing     []PricingTier      `json:"pricing" bson:"pricing"`
	Sections    []ServiceSection   `json:"sections" bson:"sections"`
	Tags        []string           `json:"tags" bson:"tags"`
	Featured    bool               `json:"featured" bson:"featured"`
	CreatedAt   time.Time          `json:"createdAt" bson:"createdAt"`
	UpdatedAt   time.Time          `json:"updatedAt" bson:"updatedAt"`
}

type ServiceInput struct {
	Title       string           `json:"title" binding:"required"`
	Description string           `json:"description" binding:"required"`
	Category    string           `json:"category" binding:"required"`
	Images      []string         `json:"images"`
	Pricing     []PricingTier    `json:"pricing"`
	Sections    []ServiceSection `json:"sections"`
	Tags        []string         `json:"tags"`
	Featured    bool             `json:"featured"`
}
