package main

import (
	"log"

	"github.com/chennai-events/backend/internal/config"
	"github.com/chennai-events/backend/internal/handler"
	"github.com/chennai-events/backend/internal/middleware"
	"github.com/chennai-events/backend/internal/storage"
	"github.com/gin-gonic/gin"
)

func main() {
	config.Load()
	storage.ConnectMongo()
	storage.ConnectRedis()
	handler.SeedAdmin()

	if config.App.Environment == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	r := gin.Default()
	r.Use(middleware.CORSMiddleware())

	// Public routes
	api := r.Group("/api/v1")
	{
		// Services
		api.GET("/services", handler.GetServices)
		api.GET("/services/:id", handler.GetServiceByID)

		// Contact / Inquiries
		api.POST("/contact", handler.CreateInquiry)

		// Content
		api.GET("/content", handler.GetContent)

		// Auth
		api.POST("/admin/login", handler.AdminLogin)
	}

	// Protected admin routes
	admin := api.Group("/admin")
	admin.Use(middleware.AuthMiddleware())
	{
		admin.POST("/logout", handler.AdminLogout)

		// Services management
		admin.POST("/services", handler.CreateService)
		admin.PUT("/services/:id", handler.UpdateService)
		admin.DELETE("/services/:id", handler.DeleteService)

		// Inquiries management
		admin.GET("/inquiries", handler.GetInquiries)
		admin.PATCH("/inquiries/:id/status", handler.UpdateInquiryStatus)

		// Content management
		admin.PUT("/content/:key", handler.UpsertContent)

		// Admin user management
		admin.GET("/admins", handler.GetAdmins)
		admin.POST("/admins", handler.CreateAdmin)
		admin.DELETE("/admins/:id", handler.DeleteAdmin)
		admin.POST("/change-password", handler.ChangePassword)
	}

	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	log.Printf("Starting server on port %s", config.App.Port)
	if err := r.Run(":" + config.App.Port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
