package handler

import (
	"context"
	"log"
	"net/http"
	"time"

	"github.com/chennai-events/backend/internal/models"
	"github.com/chennai-events/backend/internal/service"
	"github.com/chennai-events/backend/internal/storage"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo/options"
)

func CreateInquiry(c *gin.Context) {
	var input models.InquiryInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Normalize: if ServiceIDs not provided but ServiceID is, populate ServiceIDs
	if len(input.ServiceIDs) == 0 && input.ServiceID != "" {
		input.ServiceIDs = []string{input.ServiceID}
	}

	now := time.Now()
	inquiry := models.Inquiry{
		ID:         primitive.NewObjectID(),
		Name:       input.Name,
		Email:      input.Email,
		Phone:      input.Phone,
		ServiceID:  input.ServiceID,
		ServiceIDs: input.ServiceIDs,
		Message:    input.Message,
		Status:     models.StatusNew,
		CreatedAt:  now,
		UpdatedAt:  now,
	}

	if inquiry.ServiceIDs == nil {
		inquiry.ServiceIDs = []string{}
	}

	ctx := context.Background()
	col := storage.GetCollection("inquiries")
	if _, err := col.InsertOne(ctx, inquiry); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to submit inquiry"})
		return
	}

	go func() {
		if err := service.SendInquiryNotification(inquiry.Name, inquiry.Email, inquiry.Phone, inquiry.Message, inquiry.ServiceIDs); err != nil {
			log.Printf("Failed to send inquiry email notification: %v", err)
		}
	}()

	c.JSON(http.StatusCreated, gin.H{"data": inquiry, "message": "Inquiry submitted successfully"})
}

func GetInquiries(c *gin.Context) {
	ctx := context.Background()
	col := storage.GetCollection("inquiries")

	filter := bson.M{}
	if status := c.Query("status"); status != "" {
		filter["status"] = status
	}
	if serviceID := c.Query("serviceId"); serviceID != "" {
		filter["$or"] = []bson.M{
			{"serviceId": serviceID},
			{"serviceIds": serviceID},
		}
	}

	// Date filter: ?from=2024-01-01&to=2024-12-31
	if from := c.Query("from"); from != "" {
		t, err := time.Parse("2006-01-02", from)
		if err == nil {
			if filter["createdAt"] == nil {
				filter["createdAt"] = bson.M{}
			}
			filter["createdAt"].(bson.M)["$gte"] = t
		}
	}
	if to := c.Query("to"); to != "" {
		t, err := time.Parse("2006-01-02", to)
		if err == nil {
			if filter["createdAt"] == nil {
				filter["createdAt"] = bson.M{}
			}
			filter["createdAt"].(bson.M)["$lte"] = t.Add(24 * time.Hour)
		}
	}

	cursor, err := col.Find(ctx, filter, options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}}))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch inquiries"})
		return
	}
	defer cursor.Close(ctx)

	var inquiries []models.Inquiry
	if err := cursor.All(ctx, &inquiries); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode inquiries"})
		return
	}

	if inquiries == nil {
		inquiries = []models.Inquiry{}
	}

	c.JSON(http.StatusOK, gin.H{"data": inquiries})
}

func UpdateInquiryStatus(c *gin.Context) {
	id := c.Param("id")
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid inquiry ID"})
		return
	}

	var input models.InquiryStatusUpdate
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ctx := context.Background()
	col := storage.GetCollection("inquiries")

	update := bson.M{
		"$set": bson.M{
			"status":    input.Status,
			"updatedAt": time.Now(),
		},
	}

	result := col.FindOneAndUpdate(ctx, bson.M{"_id": objID}, update, options.FindOneAndUpdate().SetReturnDocument(options.After))
	var inquiry models.Inquiry
	if err := result.Decode(&inquiry); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Inquiry not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": inquiry})
}
