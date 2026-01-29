package main

import (
	"log"
	"net/http"
	"os"
	"path/filepath"
	"math/rand"
	"time"
)

func main() {
	cfg := loadConfig()
	rand.Seed(time.Now().UnixNano())
	client, err := newSupabaseClient(cfg)
	if err != nil {
		log.Fatal(err)
	}

	server := &Server{
		cfg:      cfg,
		supabase: client,
	}

	handler := server.routes()
	handler = withStatic(handler)
	handler = withRequestLogging(cfg.Debug, handler)

	log.Printf("server listening on :%s", cfg.Port)
	if err := http.ListenAndServe(":"+cfg.Port, handler); err != nil {
		log.Fatal(err)
	}
}

func withStatic(api http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// If the path is an API route, hand it over to the API mux.
		if stringsHasPrefix(r.URL.Path, "/api/") || r.URL.Path == "/api" {
			api.ServeHTTP(w, r)
			return
		}

		wd, err := os.Getwd()
		if err != nil {
			api.ServeHTTP(w, r)
			return
		}
		distPath := filepath.Join(wd, "dist")
		indexPath := filepath.Join(distPath, "index.html")

		fileServer := http.FileServer(http.Dir(distPath))
		if r.URL.Path == "/" || r.URL.Path == "" {
			http.ServeFile(w, r, indexPath)
			return
		}

		fullPath := filepath.Join(distPath, filepath.Clean(r.URL.Path))
		if _, err := os.Stat(fullPath); err == nil {
			fileServer.ServeHTTP(w, r)
			return
		}
		http.ServeFile(w, r, indexPath)
	})
}

func stringsHasPrefix(value, prefix string) bool {
	if len(value) < len(prefix) {
		return false
	}
	return value[:len(prefix)] == prefix
}
