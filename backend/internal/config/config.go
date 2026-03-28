package config

import (
	"log"
	"os"
	"strconv"

	"github.com/joho/godotenv"
)

type Config struct {
	Port        string
	MongoURI    string
	MongoDB     string
	RedisAddr   string
	RedisPass   string
	RedisDB     int
	JWTSecret   string
	AdminEmail  string
	AdminPass   string
	Environment string
	SMTPHost    string
	SMTPPort    string
	SMTPUser    string
	SMTPPass    string
	SMTPFrom    string
	SMTPTo      string
}

var App *Config

func Load() {
	// Try common locations relative to the working directory
	for _, path := range []string{".env", "../../internal/.env", "../internal/.env"} {
		if err := godotenv.Load(path); err == nil {
			break
		}
	}
	if os.Getenv("MONGO_URI") == "" {
		log.Println("No .env file found, reading from environment")
	}

	redisDB, _ := strconv.Atoi(getEnv("REDIS_DB", "0"))

	App = &Config{
		Port:        getEnv("PORT", "8080"),
		MongoURI:    getEnv("MONGO_URI", "mongodb://localhost:27017"),
		MongoDB:     getEnv("MONGO_DB", "chennai_events"),
		RedisAddr:   getEnv("REDIS_ADDR", "localhost:6379"),
		RedisPass:   getEnv("REDIS_PASS", ""),
		RedisDB:     redisDB,
		JWTSecret:   getEnv("JWT_SECRET", "change-me-in-production"),
		AdminEmail:  getEnv("ADMIN_EMAIL", "admin@chennaievents.com"),
		AdminPass:   getEnv("ADMIN_PASSWORD", "Admin@123"),
		Environment: getEnv("ENVIRONMENT", "development"),
		SMTPHost:    getEnv("SMTP_HOST", ""),
		SMTPPort:    getEnv("SMTP_PORT", "587"),
		SMTPUser:    getEnv("SMTP_USER", ""),
		SMTPPass:    getEnv("SMTP_PASS", ""),
		SMTPFrom:    getEnv("SMTP_FROM", ""),
		SMTPTo:      getEnv("SMTP_TO", ""),
	}
}

func getEnv(key, fallback string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}
	return fallback
}
