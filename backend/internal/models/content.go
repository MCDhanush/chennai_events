package models

import "time"

type ContentType string

const (
	ContentTypeText  ContentType = "text"
	ContentTypeHTML  ContentType = "html"
	ContentTypeJSON  ContentType = "json"
	ContentTypeImage ContentType = "image"
)

type Content struct {
	Key       string      `json:"key" bson:"key"`
	Value     string      `json:"value" bson:"value"`
	Type      ContentType `json:"type" bson:"type"`
	UpdatedAt time.Time   `json:"updatedAt" bson:"updatedAt"`
}

type ContentInput struct {
	Value string      `json:"value" binding:"required"`
	Type  ContentType `json:"type" binding:"required"`
}
