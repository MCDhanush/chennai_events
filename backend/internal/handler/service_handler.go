package handler

import (
	"context"
	"fmt"
	"net/http"
	"time"

	"github.com/chennai-events/backend/internal/models"
	"github.com/chennai-events/backend/internal/storage"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo/options"
)

const servicesCacheKey = "services:all"
const serviceCachePrefix = "service:"

func GetServices(c *gin.Context) {
	ctx := context.Background()

	var services []models.Service
	found, _ := storage.CacheGet(ctx, servicesCacheKey, &services)
	if found {
		c.JSON(http.StatusOK, gin.H{"data": services, "cached": true})
		return
	}

	col := storage.GetCollection("services")
	cursor, err := col.Find(ctx, bson.M{}, options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}}))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch services"})
		return
	}
	defer cursor.Close(ctx)

	if err := cursor.All(ctx, &services); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode services"})
		return
	}

	if services == nil {
		services = []models.Service{}
	}

	_ = storage.CacheSet(ctx, servicesCacheKey, services, 5*time.Minute)

	c.JSON(http.StatusOK, gin.H{"data": services, "cached": false})
}

func GetServiceByID(c *gin.Context) {
	id := c.Param("id")
	ctx := context.Background()

	var service models.Service
	cacheKey := fmt.Sprintf("%s%s", serviceCachePrefix, id)
	found, _ := storage.CacheGet(ctx, cacheKey, &service)
	if found {
		c.JSON(http.StatusOK, gin.H{"data": service})
		return
	}

	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid service ID"})
		return
	}

	col := storage.GetCollection("services")
	if err := col.FindOne(ctx, bson.M{"_id": objID}).Decode(&service); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Service not found"})
		return
	}

	_ = storage.CacheSet(ctx, cacheKey, service, 5*time.Minute)

	c.JSON(http.StatusOK, gin.H{"data": service})
}

func CreateService(c *gin.Context) {
	var input models.ServiceInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	now := time.Now()
	service := models.Service{
		ID:          primitive.NewObjectID(),
		Title:       input.Title,
		Description: input.Description,
		Category:    input.Category,
		Images:      input.Images,
		Pricing:     input.Pricing,
		Sections:    input.Sections,
		Tags:        input.Tags,
		Featured:    input.Featured,
		CreatedAt:   now,
		UpdatedAt:   now,
	}

	if service.Images == nil {
		service.Images = []string{}
	}
	if service.Pricing == nil {
		service.Pricing = []models.PricingTier{}
	}
	if service.Sections == nil {
		service.Sections = []models.ServiceSection{}
	}
	if service.Tags == nil {
		service.Tags = []string{}
	}

	ctx := context.Background()
	col := storage.GetCollection("services")
	if _, err := col.InsertOne(ctx, service); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create service"})
		return
	}

	_ = storage.CacheDelete(ctx, servicesCacheKey)

	c.JSON(http.StatusCreated, gin.H{"data": service})
}

func UpdateService(c *gin.Context) {
	id := c.Param("id")
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid service ID"})
		return
	}

	var input models.ServiceInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if input.Images == nil {
		input.Images = []string{}
	}
	if input.Pricing == nil {
		input.Pricing = []models.PricingTier{}
	}
	if input.Sections == nil {
		input.Sections = []models.ServiceSection{}
	}
	if input.Tags == nil {
		input.Tags = []string{}
	}

	ctx := context.Background()
	col := storage.GetCollection("services")

	update := bson.M{
		"$set": bson.M{
			"title":       input.Title,
			"description": input.Description,
			"category":    input.Category,
			"images":      input.Images,
			"pricing":     input.Pricing,
			"sections":    input.Sections,
			"tags":        input.Tags,
			"featured":    input.Featured,
			"updatedAt":   time.Now(),
		},
	}

	result := col.FindOneAndUpdate(ctx, bson.M{"_id": objID}, update, options.FindOneAndUpdate().SetReturnDocument(options.After))
	var service models.Service
	if err := result.Decode(&service); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Service not found"})
		return
	}

	_ = storage.CacheDelete(ctx, servicesCacheKey, fmt.Sprintf("%s%s", serviceCachePrefix, id))

	c.JSON(http.StatusOK, gin.H{"data": service})
}

func DeleteService(c *gin.Context) {
	id := c.Param("id")
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid service ID"})
		return
	}

	ctx := context.Background()
	col := storage.GetCollection("services")
	result, err := col.DeleteOne(ctx, bson.M{"_id": objID})
	if err != nil || result.DeletedCount == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Service not found"})
		return
	}

	_ = storage.CacheDelete(ctx, servicesCacheKey, fmt.Sprintf("%s%s", serviceCachePrefix, id))

	c.JSON(http.StatusOK, gin.H{"message": "Service deleted successfully"})
}
