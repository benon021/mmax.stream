import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import MovieCard from "../components/MovieCard";
import MovieModal from "../components/MovieModal";
import {
  getSearchHistory,
  removeSearchQuery,
  clearSearchHistory,
  getWatchHistory,
  removeWatchHistory,
  clearWatchHistory,
  formatHistoryTime,
} from "../services/history";
import "../css/History.css";

function History() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("watch"); // "watch" | "searches"
  const [watchList, setWatchList] = useState([]);
  const [searchList, setSearchList] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);

  // Load history data
  const refreshHistory = () => {
    setWatchList(getWatchHistory());
    setSearchList(getSearchHistory());
  };

  useEffect(() => {
    refreshHistory();

    const handleWatchUpdate = () => setWatchList(getWatchHistory());
    const handleSearchUpdate = () => setSearchList(getSearchHistory());

    window.addEventListener("watchHistoryUpdated", handleWatchUpdate);
    window.addEventListener("searchHistoryUpdated", handleSearchUpdate);
    window.addEventListener("progressUpdate", handleWatchUpdate);

    return () => {
      window.removeEventListener("watchHistoryUpdated", handleWatchUpdate);
      window.removeEventListener("searchHistoryUpdated", handleSearchUpdate);
      window.removeEventListener("progressUpdate", handleWatchUpdate);
    };
  }, []);

  const handleClearWatch = () => {
    if (window.confirm("Clear all your watch history?")) {
      clearWatchHistory();
      setWatchList([]);
    }
  };

  const handleClearSearches = () => {
    if (window.confirm("Clear all your search history?")) {
      clearSearchHistory();
      setSearchList([]);
    }
  };

  const handleSearchClick = (query) => {
    navigate(`/movies?search=${encodeURIComponent(query)}`);
  };

  const handleRemoveSearch = (e, query) => {
    e.stopPropagation();
    removeSearchQuery(query);
    setSearchList((prev) => prev.filter((item) => item.query !== query));
  };

  const handleRemoveWatch = (e, id) => {
    e.stopPropagation();
    removeWatchHistory(id);
    setWatchList((prev) => prev.filter((item) => String(item.id) !== String(id)));
  };

  return (
    <div className="history-page">
      <div className="history-container">
        {/* Page Header */}
        <div className="history-header">
          <div className="history-header-titles">
            <span className="history-kicker">Account Activity</span>
            <h1 className="history-title">History &amp; Activity</h1>
            <p className="history-subtitle">
              Manage your streaming journey, continue where you left off, and review your searches.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="history-stats">
            <div className="history-stat-badge">
              <span className="stat-value">{watchList.length}</span>
              <span className="stat-label">Watched</span>
            </div>
            <div className="history-stat-badge">
              <span className="stat-value">{searchList.length}</span>
              <span className="stat-label">Searches</span>
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="history-tabs-bar">
          <div className="history-tabs-group" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "watch"}
              className={`history-tab-btn ${activeTab === "watch" ? "active" : ""}`}
              onClick={() => setActiveTab("watch")}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
                <line x1="7" y1="2" x2="7" y2="22" />
                <line x1="17" y1="2" x2="17" y2="22" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <line x1="2" y1="7" x2="7" y2="7" />
                <line x1="2" y1="17" x2="7" y2="17" />
                <line x1="17" y1="17" x2="22" y2="17" />
                <line x1="17" y1="7" x2="22" y2="7" />
              </svg>
              <span>Watch History</span>
              <span className="tab-counter">{watchList.length}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "searches"}
              className={`history-tab-btn ${activeTab === "searches" ? "active" : ""}`}
              onClick={() => setActiveTab("searches")}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <span>Search History</span>
              <span className="tab-counter">{searchList.length}</span>
            </button>
          </div>

          {/* Action Toolbar */}
          <div className="history-actions-bar">
            {activeTab === "watch" && watchList.length > 0 && (
              <button
                type="button"
                className="history-clear-btn"
                onClick={handleClearWatch}
                title="Clear all watch history"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
                <span>Clear Watch History</span>
              </button>
            )}

            {activeTab === "searches" && searchList.length > 0 && (
              <button
                type="button"
                className="history-clear-btn"
                onClick={handleClearSearches}
                title="Clear all search history"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
                <span>Clear Searches</span>
              </button>
            )}
          </div>
        </div>

        {/* ── Tab Content: Watch History ── */}
        {activeTab === "watch" && (
          <div className="history-tab-content">
            {watchList.length === 0 ? (
              <div className="history-empty-card">
                <div className="history-empty-icon">
                  <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <h3>No Watch History Yet</h3>
                <p>Movies and episodes you stream will automatically appear here with your watch progress.</p>
                <Link to="/movies" className="history-cta-btn">
                  Browse Movies &amp; Shows
                </Link>
              </div>
            ) : (
              <div className="watch-history-grid">
                {watchList.map((movie) => {
                  const mediaType = movie.mediaType === "tv" ? "TV Series" : movie.mediaType === "anime" ? "Anime" : "Movie";
                  const progressPct = Math.min(100, Math.max(0, movie.progressPercent || 15));

                  return (
                    <div
                      key={movie.id}
                      className="watch-history-card"
                      onClick={() => setSelectedMovie(movie)}
                    >
                      {/* Poster image container */}
                      <div className="watch-poster-wrap">
                        {movie.poster_path ? (
                          <img
                            src={`https://image.tmdb.org/t/p/w342${movie.poster_path}`}
                            alt={movie.title || "Poster"}
                            className="watch-poster-img"
                            loading="lazy"
                          />
                        ) : (
                          <div className="watch-poster-fallback">
                            <span>{movie.title?.charAt(0) || "M"}</span>
                          </div>
                        )}

                        <span className="watch-type-tag">{mediaType}</span>

                        <button
                          type="button"
                          className="watch-delete-btn"
                          title="Remove from history"
                          onClick={(e) => handleRemoveWatch(e, movie.id)}
                          aria-label="Remove from watch history"
                        >
                          ✕
                        </button>

                        <div className="watch-hover-play">
                          <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </div>

                        {/* Progress Bar */}
                        <div className="watch-progress-track">
                          <div className="watch-progress-bar" style={{ width: `${progressPct}%` }} />
                        </div>
                      </div>

                      {/* Details */}
                      <div className="watch-card-info">
                        <h4 className="watch-card-title" title={movie.title}>
                          {movie.title}
                        </h4>
                        
                        <div className="watch-card-meta">
                          {movie.season && movie.episode ? (
                            <span className="watch-episode-badge">
                              S{movie.season}:E{movie.episode}
                            </span>
                          ) : (
                            <span className="watch-time-string">{movie.timeString || "Watched"}</span>
                          )}
                          <span className="watch-time-ago">
                            {formatHistoryTime(movie.timestamp)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── Tab Content: Search History ── */}
        {activeTab === "searches" && (
          <div className="history-tab-content">
            {searchList.length === 0 ? (
              <div className="history-empty-card">
                <div className="history-empty-icon">
                  <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </div>
                <h3>No Search History</h3>
                <p>Titles and actors you search for will be saved here so you can quickly revisit them.</p>
                <Link to="/movies" className="history-cta-btn">
                  Search Discovery
                </Link>
              </div>
            ) : (
              <div className="search-history-container">
                <div className="search-history-list">
                  {searchList.map((item, index) => (
                    <div
                      key={`${item.query}-${index}`}
                      className="search-history-item"
                      onClick={() => handleSearchClick(item.query)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          handleSearchClick(item.query);
                        }
                      }}
                    >
                      <div className="search-item-left">
                        <span className="search-item-icon">
                          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                          </svg>
                        </span>
                        <div className="search-item-text">
                          <span className="search-query-string">&ldquo;{item.query}&rdquo;</span>
                          <span className="search-query-time">{formatHistoryTime(item.timestamp)}</span>
                        </div>
                      </div>

                      <div className="search-item-actions">
                        <button
                          type="button"
                          className="search-again-btn"
                          title="Search again"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSearchClick(item.query);
                          }}
                        >
                          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                          <span>Search</span>
                        </button>

                        <button
                          type="button"
                          className="search-remove-btn"
                          title="Delete from search history"
                          onClick={(e) => handleRemoveSearch(e, item.query)}
                          aria-label={`Remove ${item.query} from history`}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Movie Modal when a history card is clicked */}
      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => {
            setSelectedMovie(null);
            refreshHistory();
          }}
          initialPlaying={false}
        />
      )}
    </div>
  );
}

export default History;
