export type AuthUser = {
  id: string;
  email: string;
  display_name: string;
};

export type AuthSession = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: AuthUser;
};

export type GameState = {
  user_id: string;
  display_name: string;
  merit: number;
  lifetime_merit: number;
  karma: number;
  multiplier: number;
  level: number;
  temple_stage: number;
  temple_clicks: number;
  manual_clicks_total: number;
  combo_count: number;
  last_click_at?: string;
  offering_type?: string;
  offering_bonus: number;
  offering_ends_at?: string;
  last_auto_at?: string;
  last_seen_at?: string;
  wisdom_root: number;
  rebirth_count: number;
  debuff_until?: string;
  talent_points: Record<string, number>;
  talent_levels: Record<string, number>;
  release_count: number;
  release_cooldown_until?: string;
  zen_count: number;
  zen_cooldown_until?: string;
  vows_last_at?: string;
  updated_at?: string;
};

export type LeaderboardEntry = {
  user_id: string;
  display_name: string;
  level: number;
  lifetime_merit: number;
};

const API_BASE = import.meta.env.VITE_API_BASE || '';
const DEBUG = import.meta.env.VITE_DEBUG === 'true';

function logDebug(...args: unknown[]) {
  if (DEBUG) {
    console.debug('[api]', ...args);
  }
}

function logWarn(...args: unknown[]) {
  if (DEBUG) {
    console.warn('[api]', ...args);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const start = performance.now();
  const method = options.method || 'GET';
  logDebug(`${method} ${path}`);
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const payload = await res.json().catch(() => ({}));
    const message = payload?.error || res.statusText;
    logWarn(`${method} ${path} -> ${res.status} ${message}`);
    throw new Error(message);
  }

  const result = await res.json();
  const duration = Math.round(performance.now() - start);
  logDebug(`${method} ${path} -> ${res.status} (${duration}ms)`);
  return result;
}

export async function register(username: string, password: string, displayName: string) {
  return request<{ session: AuthSession; needs_email_confirm: boolean }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, password, display_name: displayName }),
  });
}

export async function login(username: string, password: string) {
  return request<{ session: AuthSession }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function me(accessToken: string) {
  return request<AuthUser>('/api/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function getState(accessToken: string) {
  return request<GameState>('/api/state', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function clickMerit(accessToken: string, transactionId: string) {
  return request<GameState>('/api/action/click', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ transaction_id: transactionId }),
  });
}

export async function buildTemple(accessToken: string, transactionId: string) {
  return request<GameState>('/api/action/build', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ transaction_id: transactionId }),
  });
}

export async function makeOffering(accessToken: string, type: string, transactionId: string) {
  return request<GameState>('/api/action/offering', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ type, transaction_id: transactionId }),
  });
}

export async function releaseLife(accessToken: string, type: string, transactionId: string) {
  return request<GameState>('/api/action/release', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ type, transaction_id: transactionId }),
  });
}

export async function zenPractice(accessToken: string, transactionId: string) {
  return request<GameState>('/api/action/zen', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ transaction_id: transactionId }),
  });
}

export async function dedicateVows(accessToken: string, checked: number, transactionId: string) {
  return request<GameState>('/api/action/vows', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ checked, transaction_id: transactionId }),
  });
}

export async function rebirth(accessToken: string, transactionId: string) {
  return request<GameState>('/api/action/rebirth', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ transaction_id: transactionId }),
  });
}

export async function upgradeTalent(accessToken: string, tree: string, transactionId: string) {
  return request<GameState>('/api/action/talent', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ tree, transaction_id: transactionId }),
  });
}

export async function getLeaderboard(accessToken: string) {
  return request<LeaderboardEntry[]>('/api/leaderboard', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}
