import { ApiSettings, HistoryRecord, StoragePersistence } from "../types";

const SETTINGS_KEY = "tsinghua_eval_api_settings_v1";
const SESSION_KEY_ONLY = "tsinghua_eval_session_key_v1";
const HISTORY_KEY = "tsinghua_eval_history_v1";
const MAX_HISTORY_ITEMS = 12;

export const DEFAULT_MODEL = "gemini-4-hydrogen";

export function loadApiSettings(): ApiSettings {
  try {
    const rawLocal = localStorage.getItem(SETTINGS_KEY);
    const sessionApiKey = sessionStorage.getItem(SESSION_KEY_ONLY) || "";

    if (rawLocal) {
      const parsed = JSON.parse(rawLocal) as Partial<ApiSettings>;
      const persistence: StoragePersistence =
        parsed.persistence === "session" ? "session" : "local";

      return {
        apiKey: persistence === "session" ? sessionApiKey : (parsed.apiKey || ""),
        model: parsed.model || DEFAULT_MODEL,
        persistence,
      };
    }

    if (sessionApiKey) {
      return {
        apiKey: sessionApiKey,
        model: DEFAULT_MODEL,
        persistence: "session",
      };
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }

  return {
    apiKey: "",
    model: DEFAULT_MODEL,
    persistence: "local",
  };
}

export function saveApiSettings(settings: ApiSettings): void {
  const cleanKey = settings.apiKey.trim();
  const cleanModel = settings.model.trim() || DEFAULT_MODEL;

  try {
    if (settings.persistence === "session") {
      sessionStorage.setItem(SESSION_KEY_ONLY, cleanKey);
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({
          apiKey: "",
          model: cleanModel,
          persistence: "session",
        })
      );
    } else {
      sessionStorage.removeItem(SESSION_KEY_ONLY);
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({
          apiKey: cleanKey,
          model: cleanModel,
          persistence: "local",
        })
      );
    }
  } catch {
    // Ignore storage write errors
  }
}

export function clearStoredApiKey(): ApiSettings {
  const current = loadApiSettings();
  try {
    sessionStorage.removeItem(SESSION_KEY_ONLY);
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        apiKey: "",
        model: current.model || DEFAULT_MODEL,
        persistence: current.persistence,
      })
    );
  } catch {
    // Ignore storage errors
  }
  return {
    apiKey: "",
    model: current.model || DEFAULT_MODEL,
    persistence: current.persistence,
  };
}

export function loadHistory(): HistoryRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveHistoryRecord(record: HistoryRecord): HistoryRecord[] {
  const existing = loadHistory().filter((item) => item.id !== record.id);
  const next = [record, ...existing].slice(0, MAX_HISTORY_ITEMS);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // If quota exceeded, trim older entries and retry once
    try {
      const trimmed = next.slice(0, 4);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
      return trimmed;
    } catch {
      return next;
    }
  }
  return next;
}

export function deleteHistoryRecord(id: string): HistoryRecord[] {
  const next = loadHistory().filter((item) => item.id !== id);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function clearAllHistory(): HistoryRecord[] {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore
  }
  return [];
}
