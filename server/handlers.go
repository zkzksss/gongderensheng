package main

import (
	"encoding/json"
	"log"
	"math"
	"math/rand"
	"net/http"
	"strings"
	"time"
)

type Server struct {
	cfg      Config
	supabase *SupabaseClient
}

func (s *Server) routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/auth/register", s.handleRegister)
	mux.HandleFunc("/api/auth/login", s.handleLogin)
	mux.HandleFunc("/api/me", s.withAuth(s.handleMe))
	mux.HandleFunc("/api/state", s.withAuth(s.handleState))
	mux.HandleFunc("/api/action/click", s.withAuth(s.handleClick))
	mux.HandleFunc("/api/action/offering", s.withAuth(s.handleOffering))
	mux.HandleFunc("/api/action/build", s.withAuth(s.handleBuild))
	mux.HandleFunc("/api/action/release", s.withAuth(s.handleRelease))
	mux.HandleFunc("/api/action/zen", s.withAuth(s.handleZen))
	mux.HandleFunc("/api/action/vows", s.withAuth(s.handleVows))
	mux.HandleFunc("/api/action/rebirth", s.withAuth(s.handleRebirth))
	mux.HandleFunc("/api/action/talent", s.withAuth(s.handleTalent))
	mux.HandleFunc("/api/leaderboard", s.withAuth(s.handleLeaderboard))
	return s.withCORS(mux)
}

func (s *Server) handleRegister(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	var payload struct {
		Email       string `json:"email"`
		Username    string `json:"username"`
		Password    string `json:"password"`
		DisplayName string `json:"display_name"`
	}
	if err := readJSON(r, &payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid payload")
		return
	}
	identifier := strings.TrimSpace(payload.Username)
	if identifier == "" {
		identifier = strings.TrimSpace(payload.Email)
	}
	if identifier == "" || payload.Password == "" {
		writeError(w, http.StatusBadRequest, "username and password are required")
		return
	}
	if payload.DisplayName == "" {
		payload.DisplayName = identifier
	}

	email := normalizeLogin(identifier)
	session, err := s.supabase.authSignUp(email, payload.Password, payload.DisplayName)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	state := GameState{
		UserID:        session.User.ID,
		DisplayName:   payload.DisplayName,
		Merit:         0,
		LifetimeMerit: 0,
		Karma:         0,
		Multiplier:    1,
		Level:         1,
		TempleStage:   1,
	}
	if session.User.ID != "" {
		_, _ = s.supabase.upsertGameState(state)
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"session":            session,
		"needs_email_confirm": session.AccessToken == "",
	})
}

func (s *Server) handleLogin(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	var payload struct {
		Email    string `json:"email"`
		Username string `json:"username"`
		Password string `json:"password"`
	}
	if err := readJSON(r, &payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid payload")
		return
	}
	identifier := strings.TrimSpace(payload.Username)
	if identifier == "" {
		identifier = strings.TrimSpace(payload.Email)
	}
	if identifier == "" || payload.Password == "" {
		writeError(w, http.StatusBadRequest, "username and password are required")
		return
	}

	email := normalizeLogin(identifier)
	session, err := s.supabase.authLogin(email, payload.Password)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"session": session,
	})
}

func (s *Server) handleMe(w http.ResponseWriter, r *http.Request, user AuthUser) {
	writeJSON(w, http.StatusOK, user)
}

func (s *Server) handleState(w http.ResponseWriter, r *http.Request, user AuthUser) {
	if r.Method != http.MethodGet {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	state, err := s.ensureState(user)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	now := time.Now().UTC()
	applyAutoMerit(&state, now)
	state.Level = state.TempleStage
	state, err = s.supabase.upsertGameState(state)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, state)
}

func (s *Server) handleLeaderboard(w http.ResponseWriter, r *http.Request, _ AuthUser) {
	if r.Method != http.MethodGet {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	list, err := s.supabase.getLeaderboard()
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, list)
}

func (s *Server) handleClick(w http.ResponseWriter, r *http.Request, user AuthUser) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var payload struct {
		TransactionID string `json:"transaction_id"`
	}
	if err := readJSON(r, &payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid payload")
		return
	}
	state, err := s.ensureState(user)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	if payload.TransactionID != "" && payload.TransactionID == state.LastTxID {
		writeJSON(w, http.StatusOK, state)
		return
	}

	now := time.Now().UTC()
	applyAutoMerit(&state, now)
	_, _ = applyManualClick(&state, now)
	if payload.TransactionID != "" {
		state.LastTxID = payload.TransactionID
	}

	state, err = s.supabase.upsertGameState(state)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, state)
}

func (s *Server) handleOffering(w http.ResponseWriter, r *http.Request, user AuthUser) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var payload struct {
		Type          string `json:"type"`
		TransactionID string `json:"transaction_id"`
	}
	if err := readJSON(r, &payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid payload")
		return
	}
	offering, ok := offerings[payload.Type]
	if !ok {
		writeError(w, http.StatusBadRequest, "invalid offering type")
		return
	}
	state, err := s.ensureState(user)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	if payload.TransactionID != "" && payload.TransactionID == state.LastTxID {
		writeJSON(w, http.StatusOK, state)
		return
	}
	now := time.Now().UTC()
	applyAutoMerit(&state, now)

	cost := offering.Cost
	duration := offering.Duration
	bonus := offering.Bonus
	if talentLevel(&state, "dana") >= 1 {
		cost = int64(float64(cost) * 0.8)
		duration = time.Duration(float64(duration) * 1.1)
	}
	if talentLevel(&state, "karuna") >= 1 {
		bonus = bonus * 1.25
	}

	if state.Merit < cost {
		writeError(w, http.StatusBadRequest, "insufficient merit")
		return
	}
	state.Merit -= cost
	state.OfferingSpent += cost
	state.OfferingType = offering.Type
	state.OfferingBonus = bonus
	state.OfferingEndsAt = formatTime(now.Add(duration))
	if payload.TransactionID != "" {
		state.LastTxID = payload.TransactionID
	}

	state, err = s.supabase.upsertGameState(state)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, state)
}

func (s *Server) handleBuild(w http.ResponseWriter, r *http.Request, user AuthUser) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var payload struct {
		TransactionID string `json:"transaction_id"`
	}
	if err := readJSON(r, &payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid payload")
		return
	}
	state, err := s.ensureState(user)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	if payload.TransactionID != "" && payload.TransactionID == state.LastTxID {
		writeJSON(w, http.StatusOK, state)
		return
	}
	now := time.Now().UTC()
	applyAutoMerit(&state, now)

	stage, ok := currentStage(state.TempleStage)
	if !ok {
		writeError(w, http.StatusBadRequest, "invalid stage")
		return
	}
	if state.Merit < stage.MeritReq {
		writeError(w, http.StatusBadRequest, "insufficient merit")
		return
	}
	if state.TempleClicks < stage.ClickReq {
		writeError(w, http.StatusBadRequest, "insufficient clicks")
		return
	}

	state.Merit -= stage.MeritReq
	state.TempleStage++
	state.Level = state.TempleStage
	state.TempleClicks = 0
	if payload.TransactionID != "" {
		state.LastTxID = payload.TransactionID
	}

	state, err = s.supabase.upsertGameState(state)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, state)
}

func (s *Server) handleRelease(w http.ResponseWriter, r *http.Request, user AuthUser) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var payload struct {
		Type          string `json:"type"`
		TransactionID string `json:"transaction_id"`
	}
	if err := readJSON(r, &payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid payload")
		return
	}
	if payload.Type == "" {
		payload.Type = "carp"
	}

	releaseRewards := map[string]int64{
		"carp": 5000,
		"dove": 2000,
		"deer": 10000,
	}
	reward, ok := releaseRewards[payload.Type]
	if !ok {
		writeError(w, http.StatusBadRequest, "invalid release type")
		return
	}

	state, err := s.ensureState(user)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	if payload.TransactionID != "" && payload.TransactionID == state.LastTxID {
		writeJSON(w, http.StatusOK, state)
		return
	}

	now := time.Now().UTC()
	applyAutoMerit(&state, now)

	if state.ReleaseCooldownUntil != "" {
		if until, ok := parseTime(state.ReleaseCooldownUntil); ok && now.Before(until) {
			writeError(w, http.StatusBadRequest, "release on cooldown")
			return
		}
	}

	cooldown := 4 * time.Hour
	if talentLevel(&state, "dana") >= 3 {
		cooldown = time.Duration(float64(cooldown) * 0.7)
		reward = int64(float64(reward) * 1.5)
	}

	state.Merit += reward
	state.LifetimeMerit += reward
	state.ReleaseCount++
	state.ReleaseCooldownUntil = formatTime(now.Add(cooldown))
	if payload.TransactionID != "" {
		state.LastTxID = payload.TransactionID
	}

	state, err = s.supabase.upsertGameState(state)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, state)
}

func (s *Server) handleZen(w http.ResponseWriter, r *http.Request, user AuthUser) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var payload struct {
		TransactionID string `json:"transaction_id"`
	}
	if err := readJSON(r, &payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid payload")
		return
	}
	state, err := s.ensureState(user)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	if payload.TransactionID != "" && payload.TransactionID == state.LastTxID {
		writeJSON(w, http.StatusOK, state)
		return
	}

	now := time.Now().UTC()
	applyAutoMerit(&state, now)

	if state.ZenCooldownUntil != "" {
		if until, ok := parseTime(state.ZenCooldownUntil); ok && now.Before(until) {
			writeError(w, http.StatusBadRequest, "zen on cooldown")
			return
		}
	}

	reward := 5000.0
	if talentLevel(&state, "dhyana") >= 1 {
		reward = reward * 1.4
	}
	if talentLevel(&state, "dana") >= 2 {
		reward += 1000
		if rand.Float64() < 0.10 {
			reward += 1000
		}
	}

	cooldown := time.Hour
	if talentLevel(&state, "dhyana") >= 3 {
		cooldown = time.Duration(float64(cooldown) * 0.5)
	}

	state.Merit += int64(math.Floor(reward))
	state.LifetimeMerit += int64(math.Floor(reward))
	state.ZenCount++
	state.ZenCooldownUntil = formatTime(now.Add(cooldown))
	if payload.TransactionID != "" {
		state.LastTxID = payload.TransactionID
	}

	state, err = s.supabase.upsertGameState(state)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, state)
}

func (s *Server) handleVows(w http.ResponseWriter, r *http.Request, user AuthUser) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var payload struct {
		Checked       int    `json:"checked"`
		TransactionID string `json:"transaction_id"`
	}
	if err := readJSON(r, &payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid payload")
		return
	}
	if payload.Checked < 4 {
		writeError(w, http.StatusBadRequest, "vows not completed")
		return
	}

	state, err := s.ensureState(user)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	if payload.TransactionID != "" && payload.TransactionID == state.LastTxID {
		writeJSON(w, http.StatusOK, state)
		return
	}

	now := time.Now().UTC()
	applyAutoMerit(&state, now)

	if state.VowsLastAt != "" {
		if last, ok := parseTime(state.VowsLastAt); ok && sameDay(last, now) {
			writeError(w, http.StatusBadRequest, "vows already completed today")
			return
		}
	}

	reward := float64(1000)
	if state.TempleStage >= 4 {
		reward *= 1.3
	}
	if talentLevel(&state, "sila") >= 1 {
		reward *= 2
	}
	rewardValue := int64(math.Floor(reward))

	state.Merit += rewardValue
	state.LifetimeMerit += rewardValue
	state.VowsLastAt = formatTime(now)

	if payload.TransactionID != "" {
		state.LastTxID = payload.TransactionID
	}

	state, err = s.supabase.upsertGameState(state)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, state)
}

func (s *Server) handleRebirth(w http.ResponseWriter, r *http.Request, user AuthUser) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var payload struct {
		TransactionID string `json:"transaction_id"`
	}
	if err := readJSON(r, &payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid payload")
		return
	}
	state, err := s.ensureState(user)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	if payload.TransactionID != "" && payload.TransactionID == state.LastTxID {
		writeJSON(w, http.StatusOK, state)
		return
	}

	now := time.Now().UTC()
	applyAutoMerit(&state, now)

	lifetimeMerit := float64(state.LifetimeMerit)
	if lifetimeMerit < 0 {
		lifetimeMerit = 0
	}
	prajnaBonus := 0.0
	if talentLevel(&state, "prajna") >= 3 {
		prajnaBonus = 0.20
	}
	basePoints := int(math.Floor(math.Sqrt(lifetimeMerit/10000.0) * (1 + prajnaBonus)))

	weights := map[string]float64{
		"viriya": float64(state.ManualClicksTotal),
		"dana":   float64(state.OfferingSpent),
		"karuna": float64(state.ReleaseCount),
		"dhyana": float64(state.ZenCount),
	}
	totalWeight := 0.0
	for _, v := range weights {
		totalWeight += v
	}
	allocated := 0
	if basePoints > 0 && totalWeight > 0 {
		for key, weight := range weights {
			points := int(math.Floor(float64(basePoints) * (weight / totalWeight)))
			if points > 0 {
				addTalentPoints(&state, key, points)
				allocated += points
			}
		}
	}
	remaining := basePoints - allocated
	if remaining > 0 {
		addTalentPoints(&state, "prajna", remaining)
	}

	offeringRatio := 0.0
	if state.LifetimeMerit > 0 {
		offeringRatio = float64(state.OfferingSpent) / float64(state.LifetimeMerit)
	}
	if offeringRatio >= 0.30 {
		addTalentPoints(&state, "dana", 3)
	}
	if state.ManualClicksTotal >= 100000 {
		addTalentPoints(&state, "viriya", 3)
	}
	if state.ZenCount >= 50 {
		addTalentPoints(&state, "dhyana", 3)
	}
	if state.ReleaseCount >= 20 {
		addTalentPoints(&state, "karuna", 3)
	}
	if state.RebirthCount == 0 {
		addTalentPoints(&state, "bodhi", 5)
	}

	kshantiBonus := 0.0
	if talentLevel(&state, "kshanti") >= 2 {
		kshantiBonus = 0.05
	}
	bodhiBonus := 0.0
	if talentLevel(&state, "bodhi") >= 1 {
		bodhiBonus = 0.10
	}

	state.WisdomRoot += (float64(state.LifetimeMerit) * (1 + kshantiBonus + bodhiBonus)) / (1000 + float64(state.RebirthCount)*100)

	state.RebirthCount++
	state.Merit = 0
	state.LifetimeMerit = 0
	state.Karma = 0
	state.Multiplier = 1
	state.Level = 1
	state.TempleStage = 1
	state.TempleClicks = 0
	state.ManualClicksTotal = 0
	state.ComboCount = 0
	state.LastClickAt = ""
	state.ClickWindowStart = ""
	state.ClickWindowCount = 0
	state.WarningWindowStart = ""
	state.WarningCount = 0
	state.DebuffUntil = ""
	state.OfferingType = ""
	state.OfferingBonus = 0
	state.OfferingEndsAt = ""
	state.OfferingSpent = 0
	state.ReleaseCount = 0
	state.ReleaseCooldownUntil = ""
	state.ZenCount = 0
	state.ZenCooldownUntil = ""
	state.OnlineSince = ""
	state.LastAutoAt = ""
	state.LastSeenAt = ""

	if payload.TransactionID != "" {
		state.LastTxID = payload.TransactionID
	}

	state, err = s.supabase.upsertGameState(state)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, state)
}

func (s *Server) handleTalent(w http.ResponseWriter, r *http.Request, user AuthUser) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var payload struct {
		Tree          string `json:"tree"`
		TransactionID string `json:"transaction_id"`
	}
	if err := readJSON(r, &payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid payload")
		return
	}
	tree := strings.TrimSpace(payload.Tree)
	if tree == "" {
		writeError(w, http.StatusBadRequest, "missing tree")
		return
	}

	state, err := s.ensureState(user)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	if payload.TransactionID != "" && payload.TransactionID == state.LastTxID {
		writeJSON(w, http.StatusOK, state)
		return
	}

	currentLevel := talentLevel(&state, tree)
	if currentLevel >= 3 {
		writeError(w, http.StatusBadRequest, "talent maxed")
		return
	}

	costs := []int{2, 3, 5}
	cost := costs[currentLevel]
	points := talentPoints(&state, tree)
	if points < cost {
		writeError(w, http.StatusBadRequest, "insufficient talent points")
		return
	}

	addTalentPoints(&state, tree, -cost)
	setTalentLevel(&state, tree, currentLevel+1)
	if payload.TransactionID != "" {
		state.LastTxID = payload.TransactionID
	}

	state, err = s.supabase.upsertGameState(state)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, state)
}

func (s *Server) ensureState(user AuthUser) (GameState, error) {
	state, err := s.supabase.getGameState(user.ID)
	if err != nil {
		return GameState{}, err
	}
	if state.UserID == "" {
		state = GameState{
			UserID:        user.ID,
			DisplayName:   user.DisplayName,
			Merit:         0,
			LifetimeMerit: 0,
			Karma:         0,
			Multiplier:    1,
			Level:         1,
			TempleStage:   1,
			TalentPoints:  map[string]float64{},
			TalentLevels:  map[string]float64{},
		}
		state, _ = s.supabase.upsertGameState(state)
	}
	if state.DisplayName == "" {
		state.DisplayName = user.DisplayName
	}
	if state.TalentPoints == nil {
		state.TalentPoints = map[string]float64{}
	}
	if state.TalentLevels == nil {
		state.TalentLevels = map[string]float64{}
	}
	return state, nil
}

func (s *Server) withAuth(next func(http.ResponseWriter, *http.Request, AuthUser)) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		token := strings.TrimSpace(strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer "))
		if token == "" {
			writeError(w, http.StatusUnauthorized, "missing access token")
			return
		}
		user, err := s.supabase.fetchUser(token)
		if err != nil {
			writeError(w, http.StatusUnauthorized, err.Error())
			return
		}
		next(w, r, user)
	}
}

func (s *Server) withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := s.cfg.AppOrigin
		if origin == "" {
			origin = "*"
		}
		w.Header().Set("Access-Control-Allow-Origin", origin)
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func readJSON(r *http.Request, dst any) error {
	defer r.Body.Close()
	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()
	return decoder.Decode(dst)
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func writeError(w http.ResponseWriter, status int, message string) {
	if message == "" {
		message = "request failed"
	}
	if DebugEnabled {
		log.Printf("api error status=%d message=%s", status, message)
	}
	writeJSON(w, status, map[string]string{
		"error": message,
	})
}

func normalizeLogin(value string) string {
	normalized := strings.TrimSpace(strings.ToLower(value))
	if normalized == "" {
		return ""
	}
	if strings.Contains(normalized, "@") {
		return normalized
	}
	return normalized + "@gongde.local"
}

func sameDay(a, b time.Time) bool {
	ay, am, ad := a.Date()
	by, bm, bd := b.Date()
	return ay == by && am == bm && ad == bd
}
