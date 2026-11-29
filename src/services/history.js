// MMAX Stream History & Search Tracker Service
import { getAllProgress, clearProgress } from "./progress";

const SEARCH_HISTORY_KEY = "mmax_search_history";
const WATCH_HISTORY_KEY = "mmax_watch_history";
const MAX_SEARCH_ITEMS = 25;
const MAX_WATCH_ITEMS = 50;

/**
 * Safely read from localStorage with fallback
 */
function readStorage(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (err) {
    console.warn(`[HistoryService] Failed to read ${key}:`, err);
    return fallback;
  }
}

/**
 * Safely write to localStorage with fallback
 */
function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`[HistoryService] Failed to write ${key}:`, err);
  }
}

// ─────────────────────────────────────────────────────────────
// SEARCH HISTORY TRACKER
// ─────────────────────────────────────────────────────────────

/**
 * Get list of saved search queries, newest first
 * @returns {Array<{ query: string, timestamp: number }>}
 */
export function getSearchHistory() {
  const rawList = readStorage(SEARCH_HISTORY_KEY, []);
  // Normalize items to ensure { query, timestamp } structure
  return rawList
    .map((item) => {
      if (typeof item === "string") {
        return { query: item.trim(), timestamp: Date.now() };
      }
      if (item && item.query) {
        return { query: item.query.trim(), timestamp: item.timestamp || Date.now() };
      }
      return null;
    })
    .filter(Boolean)
    .sort((a, b) => b.timestamp - a.timestamp);
}

/**
 * Save a search query to history
 * @param {string} rawQuery
 */
export function saveSearchQuery(rawQuery) {
  if (!rawQuery) return;
  const clean = rawQuery.trim();
  if (clean.length < 2) return;

  const current = getSearchHistory();
  // Filter out duplicate existing entries (case-insensitive)
  const filtered = current.filter(
    (item) => item.query.toLowerCase() !== clean.toLowerCase()
  );

  // Prepend new search at top
  const updated = [
    { query: clean, timestamp: Date.now() },
    ...filtered,
  ].slice(0, MAX_SEARCH_ITEMS);

  writeStorage(SEARCH_HISTORY_KEY, updated);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("searchHistoryUpdated", { detail: updated }));
  }
}

/**
 * Remove an individual search query from history
 * @param {string} queryToRemove
 */
export function removeSearchQuery(queryToRemove) {
  if (!queryToRemove) return;
  const target = queryToRemove.trim().toLowerCase();
  const current = getSearchHistory();
  const updated = current.filter((item) => item.query.toLowerCase() !== target);

  writeStorage(SEARCH_HISTORY_KEY, updated);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("searchHistoryUpdated", { detail: updated }));
  }
}

/**
 * Clear all search history
 */
export function clearSearchHistory() {
  try {
    localStorage.removeItem(SEARCH_HISTORY_KEY);
  } catch (err) {
    console.warn("[HistoryService] Failed to clear search history:", err);
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("searchHistoryUpdated", { detail: [] }));
  }
}

// ─────────────────────────────────────────────────────────────
// WATCH HISTORY TRACKER
// ─────────────────────────────────────────────────────────────

/**
 * Get comprehensive watch history merged with progress tracking
 * @returns {Array<Object>}
 */
export function getWatchHistory() {
  const watchItems = readStorage(WATCH_HISTORY_KEY, []);
  const progressItems = getAllProgress();

  // Create lookup map by ID
  const map = new Map();

  // Seed with watch items
  watchItems.forEach((item) => {
    if (item && item.id) {
      map.set(String(item.id), { ...item });
    }
  });

  // Merge progress tracking items (which have accurate current season/episode and progress percent)
  progressItems.forEach((p) => {
    if (!p || !p.id) return;
    const strId = String(p.id);
    const existing = map.get(strId) || {};
    map.set(strId, {
      ...existing,
      ...p,
      timestamp: Math.max(p.timestamp || 0, existing.timestamp || 0, Date.now() - 1000),
    });
  });

  return Array.from(map.values()).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
}

/**
 * Record a movie or show to watch history
 * @param {Object} movie
 */
export function recordWatchHistory(movie) {
  if (!movie || !movie.id) return;

  const current = readStorage(WATCH_HISTORY_KEY, []);
  const strId = String(movie.id);

  // Filter out existing occurrence
  const remaining = current.filter((item) => String(item.id) !== strId);

  const entry = {
    id: movie.id,
    title: movie.title || movie.name || movie.original_title || "Untitled",
    poster_path: movie.poster_path || null,
    backdrop_path: movie.backdrop_path || null,
    mediaType: movie.mediaType || movie.media_type || (movie.name ? "tv" : "movie"),
    vote_average: movie.vote_average || null,
    release_date: movie.release_date || movie.first_air_date || null,
    season: movie.season || null,
    episode: movie.episode || null,
    episodeName: movie.episodeName || null,
    progressPercent: movie.progressPercent || 10,
    timeString: movie.timeString || null,
    timestamp: Date.now(),
  };

  const updated = [entry, ...remaining].slice(0, MAX_WATCH_ITEMS);
  writeStorage(WATCH_HISTORY_KEY, updated);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("watchHistoryUpdated", { detail: updated }));
  }
}

/**
 * Remove an item from watch history and progress
 * @param {string|number} id
 */
export function removeWatchHistory(id) {
  if (!id) return;
  const strId = String(id);
  const current = readStorage(WATCH_HISTORY_KEY, []);
  const updated = current.filter((item) => String(item.id) !== strId);

  writeStorage(WATCH_HISTORY_KEY, updated);
  clearProgress(id);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("watchHistoryUpdated", { detail: updated }));
  }
}

/**
 * Clear all watch history
 */
export function clearWatchHistory() {
  try {
    localStorage.removeItem(WATCH_HISTORY_KEY);
    localStorage.removeItem("mmax_stream_progress");
  } catch (err) {
    console.warn("[HistoryService] Failed to clear watch history:", err);
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("watchHistoryUpdated", { detail: [] }));
    window.dispatchEvent(new CustomEvent("progressUpdate"));
  }
}

/**
 * Relative time formatter (e.g., "Just now", "5m ago", "2h ago", "Yesterday")
 * @param {number} timestamp
 * @returns {string}
 */
export function formatHistoryTime(timestamp) {
  if (!timestamp) return "Recently";
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);

  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 172800) return "Yesterday";
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;

  const date = new Date(timestamp);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
