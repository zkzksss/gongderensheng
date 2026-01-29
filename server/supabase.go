package main

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

type SupabaseClient struct {
	baseURL    string
	serviceKey string
	http       *http.Client
}

func newSupabaseClient(cfg Config) (*SupabaseClient, error) {
	if cfg.SupabaseURL == "" || cfg.SupabaseServiceKey == "" {
		return nil, errors.New("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required")
	}
	return &SupabaseClient{
		baseURL:    strings.TrimRight(cfg.SupabaseURL, "/"),
		serviceKey: cfg.SupabaseServiceKey,
		http: &http.Client{
			Timeout: 15 * time.Second,
		},
	}, nil
}

func (c *SupabaseClient) authSignUp(email, password, displayName string) (AuthSession, error) {
	payload := map[string]any{
		"email":    email,
		"password": password,
		"data": map[string]string{
			"display_name": displayName,
		},
	}
	return c.authRequest("/auth/v1/signup", payload)
}

func (c *SupabaseClient) authLogin(email, password string) (AuthSession, error) {
	endpoint := "/auth/v1/token?grant_type=password"
	payload := map[string]any{
		"email":    email,
		"password": password,
	}
	return c.authRequest(endpoint, payload)
}

func (c *SupabaseClient) authRequest(path string, payload map[string]any) (AuthSession, error) {
	var session AuthSession
	body, _ := json.Marshal(payload)
	req, err := http.NewRequest("POST", c.baseURL+path, bytes.NewReader(body))
	if err != nil {
		return session, err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("apikey", c.serviceKey)
	req.Header.Set("Authorization", "Bearer "+c.serviceKey)

	res, err := c.http.Do(req)
	if err != nil {
		return session, err
	}
	defer res.Body.Close()

	responseBody, _ := io.ReadAll(res.Body)
	if res.StatusCode >= 300 {
		return session, fmt.Errorf("supabase auth error: %s", strings.TrimSpace(string(responseBody)))
	}

	if err := json.Unmarshal(responseBody, &session); err != nil {
		return session, err
	}

	if session.User.DisplayName == "" {
		session.User.DisplayName = payload["email"].(string)
	}
	return session, nil
}

func (c *SupabaseClient) fetchUser(accessToken string) (AuthUser, error) {
	var user AuthUser
	req, err := http.NewRequest("GET", c.baseURL+"/auth/v1/user", nil)
	if err != nil {
		return user, err
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)
	req.Header.Set("apikey", c.serviceKey)

	res, err := c.http.Do(req)
	if err != nil {
		return user, err
	}
	defer res.Body.Close()

	body, _ := io.ReadAll(res.Body)
	if res.StatusCode >= 300 {
		return user, fmt.Errorf("supabase auth error: %s", strings.TrimSpace(string(body)))
	}

	var raw map[string]any
	if err := json.Unmarshal(body, &raw); err != nil {
		return user, err
	}

	user.ID = fmt.Sprintf("%v", raw["id"])
	user.Email = fmt.Sprintf("%v", raw["email"])
	if rawMeta, ok := raw["user_metadata"].(map[string]any); ok {
		if name, ok := rawMeta["display_name"].(string); ok && name != "" {
			user.DisplayName = name
		}
	}
	if user.DisplayName == "" {
		user.DisplayName = user.Email
	}
	return user, nil
}

func (c *SupabaseClient) getGameState(userID string) (GameState, error) {
	var state GameState
	query := url.QueryEscape("user_id=eq." + userID)
	endpoint := fmt.Sprintf("%s/rest/v1/game_state?%s&select=*", c.baseURL, query)
	req, err := http.NewRequest("GET", endpoint, nil)
	if err != nil {
		return state, err
	}
	req.Header.Set("apikey", c.serviceKey)
	req.Header.Set("Authorization", "Bearer "+c.serviceKey)

	res, err := c.http.Do(req)
	if err != nil {
		return state, err
	}
	defer res.Body.Close()

	body, _ := io.ReadAll(res.Body)
	if res.StatusCode >= 300 {
		return state, fmt.Errorf("supabase data error: %s", strings.TrimSpace(string(body)))
	}

	var list []GameState
	if err := json.Unmarshal(body, &list); err != nil {
		return state, err
	}
	if len(list) == 0 {
		return GameState{}, nil
	}
	return list[0], nil
}

func (c *SupabaseClient) upsertGameState(state GameState) (GameState, error) {
	payload, _ := json.Marshal(stateToMap(state))
	req, err := http.NewRequest("POST", c.baseURL+"/rest/v1/game_state", bytes.NewReader(payload))
	if err != nil {
		return GameState{}, err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("apikey", c.serviceKey)
	req.Header.Set("Authorization", "Bearer "+c.serviceKey)
	req.Header.Set("Prefer", "return=representation,resolution=merge-duplicates")

	res, err := c.http.Do(req)
	if err != nil {
		return GameState{}, err
	}
	defer res.Body.Close()

	body, _ := io.ReadAll(res.Body)
	if res.StatusCode >= 300 {
		return GameState{}, fmt.Errorf("supabase data error: %s", strings.TrimSpace(string(body)))
	}

	var list []GameState
	if err := json.Unmarshal(body, &list); err != nil {
		return GameState{}, err
	}
	if len(list) == 0 {
		return GameState{}, nil
	}
	return list[0], nil
}

func stateToMap(state GameState) map[string]any {
	return map[string]any{
		"user_id":             state.UserID,
		"display_name":        state.DisplayName,
		"merit":               state.Merit,
		"lifetime_merit":      state.LifetimeMerit,
		"karma":               state.Karma,
		"multiplier":          state.Multiplier,
		"level":               state.Level,
		"temple_stage":        state.TempleStage,
		"temple_clicks":       state.TempleClicks,
		"manual_clicks_total": state.ManualClicksTotal,
		"combo_count":         state.ComboCount,
		"last_click_at":       stringOrNil(state.LastClickAt),
		"click_window_start":  stringOrNil(state.ClickWindowStart),
		"click_window_count":  state.ClickWindowCount,
		"warning_window_start": stringOrNil(state.WarningWindowStart),
		"warning_count":       state.WarningCount,
		"debuff_until":        stringOrNil(state.DebuffUntil),
		"offering_type":       stringOrNil(state.OfferingType),
		"offering_bonus":      state.OfferingBonus,
		"offering_ends_at":    stringOrNil(state.OfferingEndsAt),
		"last_auto_at":        stringOrNil(state.LastAutoAt),
		"last_seen_at":        stringOrNil(state.LastSeenAt),
		"online_since":        stringOrNil(state.OnlineSince),
		"wisdom_root":         state.WisdomRoot,
		"rebirth_count":       state.RebirthCount,
		"offering_spent":      state.OfferingSpent,
		"release_count":       state.ReleaseCount,
		"release_cooldown_until": stringOrNil(state.ReleaseCooldownUntil),
		"zen_count":           state.ZenCount,
		"zen_cooldown_until":  stringOrNil(state.ZenCooldownUntil),
		"talent_points":       mapOrEmpty(state.TalentPoints),
		"talent_levels":       mapOrEmpty(state.TalentLevels),
		"vows_last_at":        stringOrNil(state.VowsLastAt),
		"last_tx_id":          stringOrNil(state.LastTxID),
	}
}

func stringOrNil(value string) any {
	if strings.TrimSpace(value) == "" {
		return nil
	}
	return value
}

func mapOrEmpty(value map[string]float64) map[string]float64 {
	if value == nil {
		return map[string]float64{}
	}
	return value
}

func (c *SupabaseClient) getLeaderboard() ([]LeaderboardEntry, error) {
	req, err := http.NewRequest("GET", c.baseURL+"/rest/v1/leaderboard?select=*", nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("apikey", c.serviceKey)
	req.Header.Set("Authorization", "Bearer "+c.serviceKey)

	res, err := c.http.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()

	body, _ := io.ReadAll(res.Body)
	if res.StatusCode >= 300 {
		return nil, fmt.Errorf("supabase data error: %s", strings.TrimSpace(string(body)))
	}

	var list []LeaderboardEntry
	if err := json.Unmarshal(body, &list); err != nil {
		return nil, err
	}
	return list, nil
}
