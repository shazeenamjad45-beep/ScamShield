import React, { createContext, useContext, useEffect, useState } from 'react';
import { Language } from '../ml/explainer';
import { ScanResult } from '../ml/scamAnalyzer';

export interface AuthUser {
  name: string;
  email: string;
}

interface StoredAccount {
  name: string;
  email: string;
  passwordHash: string;
}

interface AppContextValue {
  elderMode: boolean;
  setElderMode: (v: boolean) => void;
  language: Language;
  setLanguage: (l: Language) => void;
  user: AuthUser | null;
  history: ScanResult[];
  signUp: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  addScan: (scan: ScanResult) => void;
  deleteScan: (id: string) => void;
  getScanById: (id: string) => ScanResult | undefined;
  clearHistory: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const ACCOUNTS_KEY = 'scamshield_users_v2';
const SESSION_KEY = 'scamshield_session_v2';
const historyKeyFor = (email: string) => `scamshield_history_${email.toLowerCase().trim()}`;

async function hashPassword(email: string, password: string): Promise<string> {
  const input = `${email.toLowerCase().trim()}::${password}::scamshield_auth`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function loadAccounts(): Record<string, StoredAccount> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, StoredAccount>) : {};
  } catch {
    return {};
  }
}

function saveAccounts(accounts: Record<string, StoredAccount>) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage errors
  }
}

function loadUserHistory(email: string): ScanResult[] {
  try {
    const raw = localStorage.getItem(historyKeyFor(email));
    return raw ? (JSON.parse(raw) as ScanResult[]) : [];
  } catch {
    return [];
  }
}

function loadInitialSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [elderMode, setElderMode] = useState<boolean>(false);
  const [language, setLanguage] = useState<Language>('en');
  const [user, setUser] = useState<AuthUser | null>(() => loadInitialSession());
  const [history, setHistory] = useState<ScanResult[]>(() => {
    const initialUser = loadInitialSession();
    return initialUser ? loadUserHistory(initialUser.email) : [];
  });

  // Persist history for the signed-in user only
  useEffect(() => {
    if (!user) return;
    try {
      localStorage.setItem(historyKeyFor(user.email), JSON.stringify(history.slice(0, 50)));
    } catch {
      // ignore storage quota errors
    }
  }, [history, user]);

  const signUp = async (
    name: string,
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      return { ok: false, error: 'Please enter your full name.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters long.' };
    }

    const accounts = loadAccounts();
    if (accounts[cleanEmail]) {
      return { ok: false, error: 'An account with this email already exists. Please Sign In.' };
    }

    const passwordHash = await hashPassword(cleanEmail, password);
    accounts[cleanEmail] = { name: cleanName, email: cleanEmail, passwordHash };
    saveAccounts(accounts);

    const authUser: AuthUser = { name: cleanName, email: cleanEmail };
    localStorage.setItem(SESSION_KEY, JSON.stringify(authUser));
    setUser(authUser);
    setHistory([]);
    return { ok: true };
  };

  const signIn = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const accounts = loadAccounts();
    const account = accounts[cleanEmail];

    if (!account) {
      return { ok: false, error: 'No account found with this email. Please Sign Up first.' };
    }

    const passwordHash = await hashPassword(cleanEmail, password);
    if (passwordHash !== account.passwordHash) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }

    const authUser: AuthUser = { name: account.name, email: account.email };
    localStorage.setItem(SESSION_KEY, JSON.stringify(authUser));
    setUser(authUser);
    setHistory(loadUserHistory(account.email));
    return { ok: true };
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
    setHistory([]);
  };

  const addScan = (scan: ScanResult) => {
    setHistory((prev) => [scan, ...prev.filter((item) => item.id !== scan.id)].slice(0, 50));
  };

  const deleteScan = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const getScanById = (id: string) => history.find((item) => item.id === id);

  const clearHistory = () => {
    setHistory([]);
    if (user) {
      try {
        localStorage.removeItem(historyKeyFor(user.email));
      } catch {
        // ignore
      }
    }
  };

  return (
    <AppContext.Provider
      value={{
        elderMode,
        setElderMode,
        language,
        setLanguage,
        user,
        history,
        signUp,
        signIn,
        logout,
        addScan,
        deleteScan,
        getScanById,
        clearHistory,
      }}
    >
      <div className={elderMode ? 'elder-mode' : ''}>{children}</div>
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
