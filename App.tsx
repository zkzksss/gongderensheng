import React, { useCallback, useEffect, useMemo, useState, createContext } from 'react';
import { MainHall } from './screens/MainHall';
import { Offering } from './screens/Offering';
import { Temple } from './screens/Temple';
import { Sutras } from './screens/Sutras';
import { Rebirth } from './screens/Rebirth';
import { AppTab, GameContextType, Language, AuthUser, LeaderboardEntry } from './types';
import { translations } from './translations';
import * as api from './api';

export const GameContext = createContext<GameContextType>({
  merit: 0,
  lifetimeMerit: 0,
  karma: 0,
  multiplier: 1,
  level: 1,
  templeStage: 1,
  templeClicks: 0,
  manualClicksTotal: 0,
  comboCount: 0,
  offeringType: undefined,
  offeringBonus: 0,
  offeringEndsAt: undefined,
  wisdomRoot: 0,
  rebirthCount: 0,
  debuffUntil: undefined,
  talentPoints: {},
  talentLevels: {},
  releaseCount: 0,
  releaseCooldownUntil: undefined,
  zenCount: 0,
  zenCooldownUntil: undefined,
  vowsLastAt: undefined,
  user: null,
  leaderboard: [],
  refreshLeaderboard: async () => {},
  logout: () => {},
  performClick: async () => {},
  purchaseOffering: async () => {},
  buildTemple: async () => {},
  performRelease: async () => {},
  performZen: async () => {},
  performVows: async () => {},
  performRebirth: async () => {},
  upgradeTalent: async () => {},
  setTab: () => {},
  activeTab: AppTab.MainHall,
  language: 'zh',
  setLanguage: () => {},
});

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.MainHall);
  const [language, setLanguage] = useState<Language>('zh');
  const [merit, setMerit] = useState<number>(0);
  const [lifetimeMerit, setLifetimeMerit] = useState<number>(0);
  const [karma, setKarma] = useState<number>(0);
  const [multiplier, setMultiplier] = useState<number>(1);
  const [level, setLevel] = useState<number>(1);
  const [templeStage, setTempleStage] = useState<number>(1);
  const [templeClicks, setTempleClicks] = useState<number>(0);
  const [manualClicksTotal, setManualClicksTotal] = useState<number>(0);
  const [comboCount, setComboCount] = useState<number>(0);
  const [offeringType, setOfferingType] = useState<string | undefined>(undefined);
  const [offeringBonus, setOfferingBonus] = useState<number>(0);
  const [offeringEndsAt, setOfferingEndsAt] = useState<string | undefined>(undefined);
  const [wisdomRoot, setWisdomRoot] = useState<number>(0);
  const [rebirthCount, setRebirthCount] = useState<number>(0);
  const [debuffUntil, setDebuffUntil] = useState<string | undefined>(undefined);
  const [talentPoints, setTalentPoints] = useState<Record<string, number>>({});
  const [talentLevels, setTalentLevels] = useState<Record<string, number>>({});
  const [releaseCount, setReleaseCount] = useState<number>(0);
  const [releaseCooldownUntil, setReleaseCooldownUntil] = useState<string | undefined>(undefined);
  const [zenCount, setZenCount] = useState<number>(0);
  const [zenCooldownUntil, setZenCooldownUntil] = useState<string | undefined>(undefined);
  const [vowsLastAt, setVowsLastAt] = useState<string | undefined>(undefined);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  const DEBUG = import.meta.env.VITE_DEBUG === 'true';

  const t = translations[language];

  const renderScreen = () => {
    switch (activeTab) {
      case AppTab.MainHall: return <MainHall />;
      case AppTab.Offering: return <Offering />;
      case AppTab.Temple: return <Temple />;
      case AppTab.Sutras: return <Sutras />;
      case AppTab.Rebirth: return <Rebirth />;
      default: return <MainHall />;
    }
  };

  const applyState = useCallback((state: api.GameState) => {
    setMerit(state.merit);
    setLifetimeMerit(state.lifetime_merit);
    setKarma(state.karma);
    setMultiplier(state.multiplier);
    setLevel(state.level);
    setTempleStage(state.temple_stage);
    setTempleClicks(state.temple_clicks);
    setManualClicksTotal(state.manual_clicks_total);
    setComboCount(state.combo_count);
    setOfferingType(state.offering_type || undefined);
    setOfferingBonus(state.offering_bonus);
    setOfferingEndsAt(state.offering_ends_at || undefined);
    setWisdomRoot(state.wisdom_root);
    setRebirthCount(state.rebirth_count);
    setDebuffUntil(state.debuff_until || undefined);
    setTalentPoints(state.talent_points || {});
    setTalentLevels(state.talent_levels || {});
    setReleaseCount(state.release_count || 0);
    setReleaseCooldownUntil(state.release_cooldown_until || undefined);
    setZenCount(state.zen_count || 0);
    setZenCooldownUntil(state.zen_cooldown_until || undefined);
    setVowsLastAt(state.vows_last_at || undefined);
    if (DEBUG) {
      console.debug('[state]', {
        merit: state.merit,
        lifetimeMerit: state.lifetime_merit,
        templeStage: state.temple_stage,
        combo: state.combo_count,
        offering: state.offering_type,
        wisdomRoot: state.wisdom_root,
        rebirths: state.rebirth_count,
      });
    }
  }, []);

  const loadState = useCallback(async (token: string) => {
    const state = await api.getState(token);
    applyState(state);
  }, [applyState]);

  const refreshLeaderboard = useCallback(async () => {
    if (!accessToken) return;
    const list = await api.getLeaderboard(accessToken);
    setLeaderboard(
      list.map(item => ({
        userId: item.user_id,
        displayName: item.display_name,
        level: item.level,
        lifetimeMerit: item.lifetime_merit,
      }))
    );
  }, [accessToken]);

  const logout = useCallback(() => {
    localStorage.removeItem('gongde_access_token');
    setAccessToken(null);
    setUser(null);
    setLeaderboard([]);
    setMerit(0);
    setLifetimeMerit(0);
    setKarma(0);
    setMultiplier(1);
    setLevel(1);
    setTempleStage(1);
    setTempleClicks(0);
    setManualClicksTotal(0);
    setComboCount(0);
    setOfferingType(undefined);
    setOfferingBonus(0);
    setOfferingEndsAt(undefined);
    setWisdomRoot(0);
    setRebirthCount(0);
    setDebuffUntil(undefined);
    setTalentPoints({});
    setTalentLevels({});
    setReleaseCount(0);
    setReleaseCooldownUntil(undefined);
    setZenCount(0);
    setZenCooldownUntil(undefined);
    setVowsLastAt(undefined);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('gongde_access_token');
    if (!token) return;
    setAuthLoading(true);
    api.me(token)
      .then(currentUser => {
        setAccessToken(token);
        setUser({
          id: currentUser.id,
          email: currentUser.email,
          displayName: currentUser.display_name,
        });
        return loadState(token);
      })
      .then(() => refreshLeaderboard())
      .catch(() => {
        localStorage.removeItem('gongde_access_token');
        setAccessToken(null);
        setUser(null);
      })
      .finally(() => setAuthLoading(false));
  }, [loadState, refreshLeaderboard]);

  useEffect(() => {
    if (!accessToken) return;
    const interval = setInterval(() => {
      setSaving(true);
      api.getState(accessToken)
        .then(state => {
          applyState(state);
        })
        .finally(() => setSaving(false));
    }, 3000);
    return () => clearInterval(interval);
  }, [accessToken, applyState]);

  const generateTxId = () => {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  };

  const performClick = useCallback(async () => {
    if (!accessToken) return;
    setSaving(true);
    try {
      const state = await api.clickMerit(accessToken, generateTxId());
      applyState(state);
    } finally {
      setSaving(false);
    }
  }, [accessToken, applyState]);

  const purchaseOffering = useCallback(async (type: string) => {
    if (!accessToken) return;
    setSaving(true);
    try {
      const state = await api.makeOffering(accessToken, type, generateTxId());
      applyState(state);
    } finally {
      setSaving(false);
    }
  }, [accessToken, applyState]);

  const buildTemple = useCallback(async () => {
    if (!accessToken) return;
    setSaving(true);
    try {
      const state = await api.buildTemple(accessToken, generateTxId());
      applyState(state);
    } finally {
      setSaving(false);
    }
  }, [accessToken, applyState]);

  const performRelease = useCallback(async (type: string) => {
    if (!accessToken) return;
    setSaving(true);
    try {
      const state = await api.releaseLife(accessToken, type, generateTxId());
      applyState(state);
    } finally {
      setSaving(false);
    }
  }, [accessToken, applyState]);

  const performZen = useCallback(async () => {
    if (!accessToken) return;
    setSaving(true);
    try {
      const state = await api.zenPractice(accessToken, generateTxId());
      applyState(state);
    } finally {
      setSaving(false);
    }
  }, [accessToken, applyState]);

  const performVows = useCallback(async (checked: number) => {
    if (!accessToken) return;
    setSaving(true);
    try {
      const state = await api.dedicateVows(accessToken, checked, generateTxId());
      applyState(state);
    } finally {
      setSaving(false);
    }
  }, [accessToken, applyState]);

  const performRebirth = useCallback(async () => {
    if (!accessToken) return;
    setSaving(true);
    try {
      const state = await api.rebirth(accessToken, generateTxId());
      applyState(state);
    } finally {
      setSaving(false);
    }
  }, [accessToken, applyState]);

  const upgradeTalent = useCallback(async (tree: string) => {
    if (!accessToken) return;
    setSaving(true);
    try {
      const state = await api.upgradeTalent(accessToken, tree, generateTxId());
      applyState(state);
    } finally {
      setSaving(false);
    }
  }, [accessToken, applyState]);

  const contextValue = useMemo(() => ({
    merit,
    lifetimeMerit,
    karma,
    multiplier,
    level,
    templeStage,
    templeClicks,
    manualClicksTotal,
    comboCount,
    offeringType,
    offeringBonus,
    offeringEndsAt,
    wisdomRoot,
    rebirthCount,
    debuffUntil,
    talentPoints,
    talentLevels,
    releaseCount,
    releaseCooldownUntil,
    zenCount,
    zenCooldownUntil,
    vowsLastAt,
    user,
    leaderboard,
    refreshLeaderboard,
    logout,
    performClick,
    purchaseOffering,
    buildTemple,
    performRelease,
    performZen,
    performVows,
    performRebirth,
    upgradeTalent,
    setTab: setActiveTab,
    activeTab,
    language,
    setLanguage
  }), [merit, lifetimeMerit, karma, multiplier, level, templeStage, templeClicks, manualClicksTotal, comboCount, offeringType, offeringBonus, offeringEndsAt, wisdomRoot, rebirthCount, debuffUntil, talentPoints, talentLevels, releaseCount, releaseCooldownUntil, zenCount, zenCooldownUntil, vowsLastAt, activeTab, language, user, leaderboard, refreshLeaderboard, logout, performClick, purchaseOffering, buildTemple, performRelease, performZen, performVows, performRebirth, upgradeTalent]);

  return (
    <GameContext.Provider value={contextValue}>
      <div className="relative flex h-screen w-full flex-col bg-background-dark overflow-hidden font-sans">
        {!user && (
          <AuthScreen
            loading={authLoading}
            error={authError}
            onRegister={async (username, password) => {
              setAuthLoading(true);
              setAuthError(null);
              try {
                const result = await api.register(username, password, username);
                if (result.needs_email_confirm) {
                  setAuthError(t.auth_confirm_email);
                  setAuthLoading(false);
                  return;
                }
                localStorage.setItem('gongde_access_token', result.session.access_token);
                setAccessToken(result.session.access_token);
                setUser({
                  id: result.session.user.id,
                  email: result.session.user.email,
                  displayName: result.session.user.display_name,
                });
                await loadState(result.session.access_token);
                await refreshLeaderboard();
              } catch (err: any) {
                setAuthError(err.message || 'Registration failed');
              } finally {
                setAuthLoading(false);
              }
            }}
            onLogin={async (username, password) => {
              setAuthLoading(true);
              setAuthError(null);
              try {
                const result = await api.login(username, password);
                localStorage.setItem('gongde_access_token', result.session.access_token);
                setAccessToken(result.session.access_token);
                setUser({
                  id: result.session.user.id,
                  email: result.session.user.email,
                  displayName: result.session.user.display_name,
                });
                await loadState(result.session.access_token);
                await refreshLeaderboard();
              } catch (err: any) {
                setAuthError(err.message || 'Login failed');
              } finally {
                setAuthLoading(false);
              }
            }}
            language={language}
          />
        )}
        
        {/* Main Content Area */}
        <main className="flex-1 relative flex flex-col overflow-hidden">
          {renderScreen()}
        </main>

        {/* Bottom Navigation */}
        <nav className="relative z-50 w-full bg-[#1c1916]/95 backdrop-blur-md border-t border-[#3c352f] pb-safe">
          <div className="flex justify-around items-end w-full pb-2 pt-2 px-2">
            
            {/* Nav Item: Main Hall */}
            <button 
              onClick={() => setActiveTab(AppTab.MainHall)}
              className={`flex flex-1 flex-col items-center justify-end gap-1.5 transition-colors group ${activeTab === AppTab.MainHall ? 'text-sutra-yellow' : 'text-[#8D7F75] hover:text-[#b0a093]'}`}
            >
              <div className={`relative flex h-10 w-16 items-center justify-center rounded-2xl ${activeTab === AppTab.MainHall ? 'bg-[#3E3228] shadow-inner border border-sutra-yellow/10' : ''}`}>
                <span className="material-symbols-outlined text-[26px]">temple_buddhist</span>
                {activeTab === AppTab.MainHall && (
                   <div className="absolute -bottom-1 w-1 h-1 rounded-full bg-sutra-yellow shadow-[0_0_8px_2px_rgba(242,230,177,0.5)]"></div>
                )}
              </div>
              <p className="text-[10px] font-bold tracking-widest uppercase">{t.nav_main_hall}</p>
            </button>

            {/* Nav Item: Offering */}
            <button 
              onClick={() => setActiveTab(AppTab.Offering)}
              className={`flex flex-1 flex-col items-center justify-end gap-1.5 transition-colors ${activeTab === AppTab.Offering ? 'text-sutra-yellow' : 'text-[#8D7F75] hover:text-[#b0a093]'}`}
            >
              <div className="flex h-10 w-10 items-center justify-center">
                <span className="material-symbols-outlined text-[26px]">local_florist</span>
              </div>
              <p className="text-[10px] font-medium tracking-widest uppercase opacity-70">{t.nav_offering}</p>
            </button>

            {/* Nav Item: Temple */}
             <button 
              onClick={() => setActiveTab(AppTab.Temple)}
              className={`flex flex-1 flex-col items-center justify-end gap-1.5 transition-colors ${activeTab === AppTab.Temple ? 'text-sutra-yellow' : 'text-[#8D7F75] hover:text-[#b0a093]'}`}
            >
              <div className="flex h-10 w-10 items-center justify-center">
                <span className="material-symbols-outlined text-[26px]">construction</span>
              </div>
              <p className="text-[10px] font-medium tracking-widest uppercase opacity-70">{t.nav_build}</p>
            </button>

             {/* Nav Item: Sutras */}
             <button 
              onClick={() => setActiveTab(AppTab.Sutras)}
              className={`flex flex-1 flex-col items-center justify-end gap-1.5 transition-colors ${activeTab === AppTab.Sutras ? 'text-sutra-yellow' : 'text-[#8D7F75] hover:text-[#b0a093]'}`}
            >
              <div className="flex h-10 w-10 items-center justify-center">
                <span className="material-symbols-outlined text-[26px]">menu_book</span>
              </div>
              <p className="text-[10px] font-medium tracking-widest uppercase opacity-70">{t.nav_sutras}</p>
            </button>

            {/* Nav Item: Rebirth */}
            <button 
              onClick={() => setActiveTab(AppTab.Rebirth)}
              className={`flex flex-1 flex-col items-center justify-end gap-1.5 transition-colors ${activeTab === AppTab.Rebirth ? 'text-sutra-yellow' : 'text-[#8D7F75] hover:text-[#b0a093]'}`}
            >
              <div className="flex h-10 w-10 items-center justify-center">
                <span className="material-symbols-outlined text-[26px]">cached</span>
              </div>
              <p className="text-[10px] font-medium tracking-widest uppercase opacity-70">{t.nav_rebirth}</p>
            </button>
          </div>
          {/* iOS Home Bar spacing */}
          <div className="h-4 w-full"></div>
        </nav>
        {user && (
          <div className="absolute top-3 left-3 z-[60] flex items-center gap-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-full px-3 py-1.5 text-xs text-white">
            <span className="font-bold tracking-wide">{user.displayName}</span>
            <span className="opacity-60">{saving ? t.auth_saving : t.auth_synced}</span>
            <button
              onClick={logout}
              className="ml-2 text-sutra-yellow hover:text-white transition-colors"
            >
              {t.auth_logout}
            </button>
          </div>
        )}
      </div>
    </GameContext.Provider>
  );
};

export default App;

type AuthScreenProps = {
  loading: boolean;
  error: string | null;
  onRegister: (username: string, password: string) => Promise<void>;
  onLogin: (username: string, password: string) => Promise<void>;
  language: Language;
};

const AuthScreen: React.FC<AuthScreenProps> = ({ loading, error, onRegister, onLogin, language }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const t = translations[language];

  return (
    <div className="absolute inset-0 z-[70] flex items-center justify-center bg-[#1c1916]/95 backdrop-blur-md text-white">
      <div className="w-full max-w-sm mx-4 bg-[#2b2622] border border-[#3c352f] rounded-2xl p-6 shadow-2xl">
        <h2 className="text-2xl font-bold text-sutra-yellow text-center mb-4">{mode === 'login' ? t.auth_login : t.auth_register}</h2>
        <div className="flex flex-col gap-3">
          <input
            className="w-full rounded-lg bg-[#1c1916] border border-[#3c352f] px-3 py-2 text-sm"
            placeholder={t.auth_username}
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
          <input
            className="w-full rounded-lg bg-[#1c1916] border border-[#3c352f] px-3 py-2 text-sm"
            placeholder={t.auth_password}
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <button
            disabled={loading}
            onClick={() =>
              mode === 'login'
                ? onLogin(username, password)
                : onRegister(username, password)
            }
            className="w-full h-11 rounded-lg bg-sutra-yellow text-[#2b2622] font-bold tracking-wide disabled:opacity-60"
          >
            {loading ? t.auth_processing : mode === 'login' ? t.auth_login : t.auth_register}
          </button>
          <button
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            className="text-xs text-[#b7aca4] hover:text-white transition-colors"
          >
            {mode === 'login' ? t.auth_switch_to_register : t.auth_switch_to_login}
          </button>
        </div>
      </div>
    </div>
  );
};
