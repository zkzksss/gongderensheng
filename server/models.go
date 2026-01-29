package main

type AuthUser struct {
	ID          string `json:"id"`
	Email       string `json:"email"`
	DisplayName string `json:"display_name"`
}

type AuthSession struct {
	AccessToken  string   `json:"access_token"`
	TokenType    string   `json:"token_type"`
	ExpiresIn    int      `json:"expires_in"`
	RefreshToken string   `json:"refresh_token"`
	User         AuthUser `json:"user"`
}

type GameState struct {
	UserID            string  `json:"user_id"`
	DisplayName       string  `json:"display_name"`
	Merit             int64   `json:"merit"`
	LifetimeMerit     int64   `json:"lifetime_merit"`
	Karma             int     `json:"karma"`
	Multiplier        float64 `json:"multiplier"`
	Level             int     `json:"level"`
	TempleStage       int     `json:"temple_stage"`
	TempleClicks      int64   `json:"temple_clicks"`
	ManualClicksTotal int64   `json:"manual_clicks_total"`
	ComboCount        int     `json:"combo_count"`
	LastClickAt       string  `json:"last_click_at,omitempty"`
	ClickWindowStart  string  `json:"click_window_start,omitempty"`
	ClickWindowCount  int     `json:"click_window_count"`
	WarningWindowStart string `json:"warning_window_start,omitempty"`
	WarningCount      int     `json:"warning_count"`
	DebuffUntil       string  `json:"debuff_until,omitempty"`
	OfferingType      string  `json:"offering_type,omitempty"`
	OfferingBonus     float64 `json:"offering_bonus"`
	OfferingEndsAt    string  `json:"offering_ends_at,omitempty"`
	LastAutoAt        string  `json:"last_auto_at,omitempty"`
	LastSeenAt        string  `json:"last_seen_at,omitempty"`
	OnlineSince       string  `json:"online_since,omitempty"`
	WisdomRoot        float64 `json:"wisdom_root"`
	RebirthCount      int     `json:"rebirth_count"`
	OfferingSpent     int64   `json:"offering_spent"`
	ReleaseCount      int     `json:"release_count"`
	ReleaseCooldownUntil string `json:"release_cooldown_until,omitempty"`
	ZenCount          int     `json:"zen_count"`
	ZenCooldownUntil  string  `json:"zen_cooldown_until,omitempty"`
	TalentPoints      map[string]float64 `json:"talent_points"`
	TalentLevels      map[string]float64 `json:"talent_levels"`
	VowsLastAt        string  `json:"vows_last_at,omitempty"`
	LastTxID          string  `json:"last_tx_id,omitempty"`
	UpdatedAt         string  `json:"updated_at"`
}

type LeaderboardEntry struct {
	UserID        string `json:"user_id"`
	DisplayName   string `json:"display_name"`
	Level         int    `json:"level"`
	LifetimeMerit int64  `json:"lifetime_merit"`
}
