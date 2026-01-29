package main

import (
	"math"
	"time"
)

const (
	baseClickValue         = 1.0
	baseAutoRate           = 1.0
	maxComboDefault        = 100
	comboIncreaseWindowMs  = 500
	comboDecayWindowMs     = 1000
	comboDecayAmount       = 10
	maxClicksPerSecond     = 15
	warningWindowDuration  = time.Hour
	clickWindowDuration    = time.Second
	offlineCapDefault      = 12 * time.Hour
	offlineEfficiencyBase  = 0.8
	onlineGraceWindow      = time.Minute
)

type TempleStage struct {
	ID          int
	Name        string
	MeritReq    int64
	ClickReq    int64
	AutoBonus   float64
	GlobalBonus float64
}

var templeStages = []TempleStage{
	{ID: 1, Name: "结茅为庐", MeritReq: 1000, ClickReq: 0},
	{ID: 2, Name: "奠基立石", MeritReq: 5000, ClickReq: 50, AutoBonus: 0.05},
	{ID: 3, Name: "起建山门", MeritReq: 10000, ClickReq: 100},
	{ID: 4, Name: "筑造戒堂", MeritReq: 30000, ClickReq: 200},
	{ID: 5, Name: "修建禅房", MeritReq: 50000, ClickReq: 300},
	{ID: 6, Name: "竖立佛塔", MeritReq: 80000, ClickReq: 500},
	{ID: 7, Name: "兴建经阁", MeritReq: 120000, ClickReq: 800},
	{ID: 8, Name: "庄严大殿", MeritReq: 200000, ClickReq: 1200, GlobalBonus: 0.20},
	{ID: 9, Name: "金顶辉煌", MeritReq: 300000, ClickReq: 2000},
}

type Offering struct {
	Type     string
	Bonus    float64
	Duration time.Duration
	Cost     int64
}

var offerings = map[string]Offering{
	"jasmine":  {Type: "jasmine", Bonus: 1.0, Duration: 2 * time.Hour, Cost: 1000},
	"lotus":    {Type: "lotus", Bonus: 1.5, Duration: 2 * time.Hour, Cost: 5000},
	"mandala":  {Type: "mandala", Bonus: 2.0, Duration: 2 * time.Hour, Cost: 15000},
	"udumbara": {Type: "udumbara", Bonus: 3.0, Duration: 2 * time.Hour, Cost: 50000},
}

func applyAutoMerit(state *GameState, now time.Time) {
	lastAuto, ok := parseTime(state.LastAutoAt)
	if !ok {
		state.LastAutoAt = formatTime(now)
		state.LastSeenAt = formatTime(now)
		state.OnlineSince = formatTime(now)
		return
	}

	elapsed := now.Sub(lastAuto)
	if elapsed <= 0 {
		state.LastAutoAt = formatTime(now)
		state.LastSeenAt = formatTime(now)
		return
	}

	offlineCap := getOfflineCap(state)
	if elapsed > offlineCap {
		elapsed = offlineCap
	}

	efficiency := getOfflineEfficiency(state)
	if lastSeen, seenOK := parseTime(state.LastSeenAt); seenOK {
		if now.Sub(lastSeen) > onlineGraceWindow {
			efficiency = getOfflineEfficiency(state)
			state.OnlineSince = formatTime(now)
		}
	} else {
		efficiency = getOfflineEfficiency(state)
		state.OnlineSince = formatTime(now)
	}
	if state.OnlineSince == "" {
		state.OnlineSince = formatTime(now)
	}

	if state.OfferingEndsAt != "" {
		if endsAt, ok := parseTime(state.OfferingEndsAt); ok {
			if now.After(endsAt) {
				state.OfferingBonus = 0
				state.OfferingType = ""
				state.OfferingEndsAt = ""
			}
		}
	}

	autoBonus := templeAutoBonus(state.TempleStage) + talentAutoBonus(state, now)
	globalBonus := templeGlobalBonus(state.TempleStage)
	wisdomBonus := state.WisdomRoot * 0.001
	offeringBonus := state.OfferingBonus

	totalMultiplier := (1 + autoBonus + offeringBonus + wisdomBonus) * (1 + globalBonus)
	autoGain := int64(math.Floor(float64(elapsed.Seconds()) * baseAutoRate * totalMultiplier * efficiency))
	if autoGain > 0 {
		state.Merit += autoGain
		state.LifetimeMerit += autoGain
	}

	state.LastAutoAt = formatTime(now)
	state.LastSeenAt = formatTime(now)
	state.Level = state.TempleStage
}

func applyManualClick(state *GameState, now time.Time) (int64, bool) {
	if overLimit := updateClickWindow(state, now); overLimit {
		registerWarning(state, now)
		return 0, false
	}

	combo := state.ComboCount
	if lastClick, ok := parseTime(state.LastClickAt); ok {
		diffMs := now.Sub(lastClick).Milliseconds()
		if diffMs <= comboIncreaseWindowMs {
			if combo < getMaxCombo(state) {
				combo++
			}
		} else if diffMs <= comboDecayWindowMs {
			combo -= comboDecayAmount
			if combo < 0 {
				combo = 0
			}
		} else {
			combo = 0
		}
	}
	state.ComboCount = combo
	state.LastClickAt = formatTime(now)

	comboMultiplier := 1 + (float64(combo) * 0.001)
	globalBonus := templeGlobalBonus(state.TempleStage)
	manualGain := baseClickValue * (1 + globalBonus + talentManualBonus(state)) * comboMultiplier

	if debuffActive(state, now) {
		manualGain *= 0.5
	}

	rounded := int64(math.Floor(manualGain))
	if rounded < 1 {
		rounded = 1
	}

	state.Merit += rounded
	state.LifetimeMerit += rounded
	state.ManualClicksTotal++
	state.TempleClicks++

	return rounded, true
}

func updateClickWindow(state *GameState, now time.Time) bool {
	windowStart, ok := parseTime(state.ClickWindowStart)
	if !ok || now.Sub(windowStart) > clickWindowDuration {
		state.ClickWindowStart = formatTime(now)
		state.ClickWindowCount = 0
	}
	state.ClickWindowCount++
	return state.ClickWindowCount > maxClicksPerSecond
}

func registerWarning(state *GameState, now time.Time) {
	windowStart, ok := parseTime(state.WarningWindowStart)
	if !ok || now.Sub(windowStart) > warningWindowDuration {
		state.WarningWindowStart = formatTime(now)
		state.WarningCount = 0
	}
	state.WarningCount++
	if state.WarningCount > 50 {
		state.DebuffUntil = formatTime(now.Add(time.Hour))
	}
}

func debuffActive(state *GameState, now time.Time) bool {
	if state.DebuffUntil == "" {
		return false
	}
	if until, ok := parseTime(state.DebuffUntil); ok {
		return now.Before(until)
	}
	return false
}

func templeAutoBonus(stage int) float64 {
	if stage >= 2 {
		return 0.05
	}
	return 0
}

func templeGlobalBonus(stage int) float64 {
	if stage >= 8 {
		return 0.20
	}
	return 0
}

func getMaxCombo(state *GameState) int {
	if talentLevel(state, "viriya") >= 2 {
		return 200
	}
	return maxComboDefault
}

func getOfflineCap(state *GameState) time.Duration {
	if talentLevel(state, "sila") >= 2 {
		return 24 * time.Hour
	}
	return offlineCapDefault
}

func getOfflineEfficiency(state *GameState) float64 {
	if talentLevel(state, "viriya") >= 3 {
		return 1.0
	}
	return offlineEfficiencyBase
}

func talentManualBonus(state *GameState) float64 {
	if talentLevel(state, "viriya") >= 1 {
		return 0.20
	}
	return 0
}

func talentAutoBonus(state *GameState, now time.Time) float64 {
	total := 0.0
	if talentLevel(state, "sila") >= 3 {
		total += 0.15
	}
	if talentLevel(state, "kshanti") >= 3 {
		if since, ok := parseTime(state.OnlineSince); ok {
			if now.Sub(since) >= time.Hour {
				total += 0.30
			}
		}
	}
	return total
}

func talentLevel(state *GameState, key string) int {
	if state.TalentLevels == nil {
		return 0
	}
	value, ok := state.TalentLevels[key]
	if !ok {
		return 0
	}
	return int(value)
}

func talentPoints(state *GameState, key string) int {
	if state.TalentPoints == nil {
		return 0
	}
	value, ok := state.TalentPoints[key]
	if !ok {
		return 0
	}
	return int(value)
}

func addTalentPoints(state *GameState, key string, amount int) {
	if state.TalentPoints == nil {
		state.TalentPoints = map[string]float64{}
	}
	state.TalentPoints[key] = float64(talentPoints(state, key) + amount)
}

func setTalentLevel(state *GameState, key string, level int) {
	if state.TalentLevels == nil {
		state.TalentLevels = map[string]float64{}
	}
	state.TalentLevels[key] = float64(level)
}

func currentStage(stageID int) (TempleStage, bool) {
	for _, stage := range templeStages {
		if stage.ID == stageID {
			return stage, true
		}
	}
	return TempleStage{}, false
}

func parseTime(value string) (time.Time, bool) {
	if value == "" {
		return time.Time{}, false
	}
	parsed, err := time.Parse(time.RFC3339Nano, value)
	if err == nil {
		return parsed, true
	}
	parsed, err = time.Parse(time.RFC3339, value)
	if err != nil {
		return time.Time{}, false
	}
	return parsed, true
}

func formatTime(value time.Time) string {
	return value.UTC().Format(time.RFC3339Nano)
}
