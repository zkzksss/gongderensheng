package main

import (
	"bufio"
	"os"
	"path/filepath"
	"strings"
)

type Config struct {
	SupabaseURL        string
	SupabaseServiceKey string
	Port               string
	AppOrigin          string
	Debug              bool
}

func loadConfig() Config {
	loadDotEnv()
	cfg := Config{
		SupabaseURL:        getEnv("SUPABASE_URL", ""),
		SupabaseServiceKey: getEnv("SUPABASE_SERVICE_ROLE_KEY", ""),
		Port:               getEnv("PORT", "8080"),
		AppOrigin:          getEnv("APP_ORIGIN", ""),
		Debug:              parseBool(getEnv("DEBUG", "true")),
	}
	DebugEnabled = cfg.Debug
	return cfg
}

func getEnv(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}

func parseBool(value string) bool {
	value = strings.TrimSpace(strings.ToLower(value))
	return value == "1" || value == "true" || value == "yes" || value == "on"
}

var DebugEnabled bool

func loadDotEnv() {
	wd, err := os.Getwd()
	if err != nil {
		return
	}
	envPath := filepath.Join(wd, ".env")
	file, err := os.Open(envPath)
	if err != nil {
		return
	}
	defer file.Close()

	scanner := bufio.NewScanner(file)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		parts := strings.SplitN(line, "=", 2)
		if len(parts) != 2 {
			continue
		}
		key := strings.TrimSpace(parts[0])
		value := strings.TrimSpace(parts[1])
		value = strings.Trim(value, `"'`)
		if key == "" {
			continue
		}
		if os.Getenv(key) == "" {
			_ = os.Setenv(key, value)
		}
	}
}
