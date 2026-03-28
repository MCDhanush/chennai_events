package handler

import (
	"context"
	"net/http"
	"time"

	"github.com/chennai-events/backend/internal/config"
	"github.com/chennai-events/backend/internal/middleware"
	"github.com/chennai-events/backend/internal/models"
	"github.com/chennai-events/backend/internal/storage"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"golang.org/x/crypto/bcrypt"
)

func SeedAdmin() {
	ctx := context.Background()
	col := storage.GetCollection("admins")

	var existing models.Admin
	err := col.FindOne(ctx, bson.M{"email": config.App.AdminEmail}).Decode(&existing)
	if err == nil {
		return
	}

	hash, _ := bcrypt.GenerateFromPassword([]byte(config.App.AdminPass), bcrypt.DefaultCost)
	admin := models.Admin{
		ID:           primitive.NewObjectID(),
		Email:        config.App.AdminEmail,
		Name:         "Super Admin",
		Role:         models.RoleSuperAdmin,
		PasswordHash: string(hash),
	}
	_, _ = col.InsertOne(ctx, admin)
}

func AdminLogin(c *gin.Context) {
	var input models.AdminLoginInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ctx := context.Background()
	col := storage.GetCollection("admins")

	var admin models.Admin
	if err := col.FindOne(ctx, bson.M{"email": input.Email}).Decode(&admin); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(admin.PasswordHash), []byte(input.Password)); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	token, err := middleware.GenerateToken(admin.ID.Hex(), admin.Email)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate token"})
		return
	}

	c.JSON(http.StatusOK, models.AdminLoginResponse{
		Token: token,
		Admin: admin,
	})
}

func AdminLogout(c *gin.Context) {
	token, _ := c.Get("token")
	tokenStr, ok := token.(string)
	if ok && storage.RedisClient != nil {
		_ = storage.RedisClient.Set(context.Background(), "blacklist:"+tokenStr, 1, 25*time.Hour).Err()
	}
	c.JSON(http.StatusOK, gin.H{"message": "Logged out successfully"})
}

// GetAdmins returns all admin accounts (superadmin only in a real system, here all admins)
func GetAdmins(c *gin.Context) {
	ctx := context.Background()
	col := storage.GetCollection("admins")

	cursor, err := col.Find(ctx, bson.M{})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch admins"})
		return
	}
	defer cursor.Close(ctx)

	var admins []models.Admin
	if err := cursor.All(ctx, &admins); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode admins"})
		return
	}

	if admins == nil {
		admins = []models.Admin{}
	}

	c.JSON(http.StatusOK, gin.H{"data": admins})
}

// CreateAdmin adds a new admin account
func CreateAdmin(c *gin.Context) {
	var input models.CreateAdminInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ctx := context.Background()
	col := storage.GetCollection("admins")

	// Check if email already exists
	var existing models.Admin
	if err := col.FindOne(ctx, bson.M{"email": input.Email}).Decode(&existing); err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Admin with this email already exists"})
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
		return
	}

	role := input.Role
	if role == "" {
		role = models.RoleAdmin
	}

	admin := models.Admin{
		ID:           primitive.NewObjectID(),
		Email:        input.Email,
		Name:         input.Name,
		Role:         role,
		PasswordHash: string(hash),
	}

	if _, err := col.InsertOne(ctx, admin); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create admin"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"data": admin, "message": "Admin created successfully"})
}

// DeleteAdmin removes an admin account
func DeleteAdmin(c *gin.Context) {
	id := c.Param("id")
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid admin ID"})
		return
	}

	// Prevent deleting the seeded superadmin
	ctx := context.Background()
	col := storage.GetCollection("admins")

	var admin models.Admin
	if err := col.FindOne(ctx, bson.M{"_id": objID}).Decode(&admin); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Admin not found"})
		return
	}

	if admin.Email == config.App.AdminEmail {
		c.JSON(http.StatusForbidden, gin.H{"error": "Cannot delete the primary superadmin account"})
		return
	}

	result, err := col.DeleteOne(ctx, bson.M{"_id": objID})
	if err != nil || result.DeletedCount == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Admin not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Admin deleted successfully"})
}

// ChangePassword lets a logged-in admin change their own password
func ChangePassword(c *gin.Context) {
	var input models.ChangePasswordInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	adminID, exists := c.Get("adminID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	objID, err := primitive.ObjectIDFromHex(adminID.(string))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid admin ID"})
		return
	}

	ctx := context.Background()
	col := storage.GetCollection("admins")

	var admin models.Admin
	if err := col.FindOne(ctx, bson.M{"_id": objID}).Decode(&admin); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Admin not found"})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(admin.PasswordHash), []byte(input.CurrentPassword)); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Current password is incorrect"})
		return
	}

	newHash, err := bcrypt.GenerateFromPassword([]byte(input.NewPassword), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
		return
	}

	_, err = col.UpdateOne(ctx, bson.M{"_id": objID}, bson.M{"$set": bson.M{"passwordHash": string(newHash)}})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update password"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Password changed successfully"})
}
