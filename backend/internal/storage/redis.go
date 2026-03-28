package storage

import (
	"context"
	"crypto/tls"
	"encoding/json"
	"log"
	"strings"
	"time"

	"github.com/chennai-events/backend/internal/config"
	"github.com/redis/go-redis/v9"
)

var RedisClient *redis.Client

func ConnectRedis() {
	addr := config.App.RedisAddr
	pass := config.App.RedisPass

	opts := &redis.Options{
		Addr:     addr,
		Password: pass,
		DB:       config.App.RedisDB,
	}

	// Upstash Redis requires TLS. Detect by hostname containing "upstash.io"
	// or by a non-empty password on port 6379 with a known upstash pattern.
	if strings.Contains(addr, "upstash.io") || strings.Contains(addr, "upstash") {
		opts.TLSConfig = &tls.Config{
			InsecureSkipVerify: false, // enforce certificate verification
		}
		log.Println("Upstash Redis detected — enabling TLS")
	}

	RedisClient = redis.NewClient(opts)

	ctx, cancel := context.WithTimeout(context.Background(), 8*time.Second)
	defer cancel()

	if _, err := RedisClient.Ping(ctx).Result(); err != nil {
		log.Printf("Warning: Redis connection failed: %v. Caching disabled.", err)
		RedisClient = nil
		return
	}

	log.Println("Connected to Redis successfully")
}

func CacheSet(ctx context.Context, key string, value interface{}, ttl time.Duration) error {
	if RedisClient == nil {
		return nil
	}
	data, err := json.Marshal(value)
	if err != nil {
		return err
	}
	return RedisClient.Set(ctx, key, data, ttl).Err()
}

func CacheGet(ctx context.Context, key string, dest interface{}) (bool, error) {
	if RedisClient == nil {
		return false, nil
	}
	data, err := RedisClient.Get(ctx, key).Bytes()
	if err == redis.Nil {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	if err := json.Unmarshal(data, dest); err != nil {
		return false, err
	}
	return true, nil
}

func CacheDelete(ctx context.Context, keys ...string) error {
	if RedisClient == nil {
		return nil
	}
	return RedisClient.Del(ctx, keys...).Err()
}

func CacheDeletePattern(ctx context.Context, pattern string) error {
	if RedisClient == nil {
		return nil
	}
	iter := RedisClient.Scan(ctx, 0, pattern, 0).Iterator()
	var keys []string
	for iter.Next(ctx) {
		keys = append(keys, iter.Val())
	}
	if err := iter.Err(); err != nil {
		return err
	}
	if len(keys) > 0 {
		return RedisClient.Del(ctx, keys...).Err()
	}
	return nil
}
