package api

import (
	"encoding/json"
	"image/jpeg"
	"net/http"
	"os"
	"regexp"
	"strings"
)

func (h *Handler) profile(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "private, no-store")
	result, err := h.service.Profile(r.Context(), GetUserID(r.Context()))
	if err != nil {
		http.Error(w, "Не удалось загрузить профиль", 500)
		return
	}
	WriteJSON(w, 200, result)
}

var avatarPath = regexp.MustCompile(`^/uploads/[0-9]+\.jpg$`)

func validAvatar(url string) bool {
	if !avatarPath.MatchString(url) {
		return false
	}
	f, err := os.Open(strings.TrimPrefix(url, "/"))
	if err != nil {
		return false
	}
	defer f.Close()
	cfg, err := jpeg.DecodeConfig(f)
	return err == nil && cfg.Width <= 512 && cfg.Height <= 512
}
func (h *Handler) avatar(w http.ResponseWriter, r *http.Request) {
	var body struct {
		URL *string `json:"url"`
	}
	if json.NewDecoder(http.MaxBytesReader(w, r.Body, 1024)).Decode(&body) != nil || body.URL == nil || (*body.URL != "" && !validAvatar(*body.URL)) {
		http.Error(w, "Некорректное изображение", 400)
		return
	}
	if h.service.Avatar(r.Context(), GetUserID(r.Context()), *body.URL) != nil {
		http.Error(w, "Не удалось сохранить фото", 500)
		return
	}
	w.WriteHeader(204)
}
