package handler

import (
	"context"
	"net/http"
	"time"

	"github.com/chennai-events/backend/internal/models"
	"github.com/chennai-events/backend/internal/storage"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo/options"
)

func GetContent(c *gin.Context) {
	ctx := context.Background()
	col := storage.GetCollection("content")

	cursor, err := col.Find(ctx, bson.M{})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch content"})
		return
	}
	defer cursor.Close(ctx)

	var contentList []models.Content
	if err := cursor.All(ctx, &contentList); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode content"})
		return
	}

	contentMap := make(map[string]models.Content)
	for _, item := range contentList {
		contentMap[item.Key] = item
	}

	c.JSON(http.StatusOK, gin.H{"data": contentMap})
}

func UpsertContent(c *gin.Context) {
	key := c.Param("key")
	if key == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Content key required"})
		return
	}

	var input models.ContentInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ctx := context.Background()
	col := storage.GetCollection("content")

	filter := bson.M{"key": key}
	update := bson.M{
		"$set": bson.M{
			"key":       key,
			"value":     input.Value,
			"type":      input.Type,
			"updatedAt": time.Now(),
		},
	}
	opts := options.Update().SetUpsert(true)

	if _, err := col.UpdateOne(ctx, filter, update, opts); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update content"})
		return
	}

	content := models.Content{
		Key:       key,
		Value:     input.Value,
		Type:      input.Type,
		UpdatedAt: time.Now(),
	}

	c.JSON(http.StatusOK, gin.H{"data": content})
}
