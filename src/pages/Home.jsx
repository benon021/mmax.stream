import { useState, useCallback, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import HeroSection from "../components/HeroSection";
import MovieRow from "../components/MovieRow";
import EndlessMediaGrid from "../components/EndlessMediaGrid";
import MovieCard from "../components/MovieCard";
import {
  getPopularMovies,
  getTrendingMovies,
  getMoviesInTheatres,
  getUpcomingMovies,
  getTopRatedMovies,
  getMoviesByGenre,
  searchMovies,
} from "../services/api";
import { saveSearchQuery, getSearchHistory, getWatchHistory } from "../services/history";
import "../css/Home.css";

const continueWatchingTabs = [
  {
    label: "Recent",
    fetchFn: async () =>
      getWatchHistory().filter((item) => item.mediaType !== "tv" && item.mediaType !== "anime"),
  },
];

const topTenTabs = [
  { label: "Today", fetchFn: (page) => getTrendingMovies("day", page) },
];

const trendingMovieTabs = [
  { label: "Today", fetchFn: (page) => getTrendingMovies("day", page) },
  { label: "This Week", fetchFn: (page) => getTrendingMovies("week", page) },
];

const popularMovieTabs = [
  { label: "Popular", fetchFn: getPopularMovies },
  { label: "In Theatres", fetchFn: getMoviesInTheatres },
  { label: "Upcoming", fetchFn: getUpcomingMovies },
];

const topRatedMovieTabs = [
  { label: "Top Rated", fetchFn: getTopRatedMovies },
];

const actionMovieTabs = [
  { label: "Action", fetchFn: (page) => getMoviesByGenre(28, page) },
];

const sciFiMovieTabs = [
  { label: "Sci-Fi", fetchFn: (page) => getMoviesByGenre(878, page) },
];

const horrorMovieTabs = [
  { label: "Horror & Thriller", fetchFn: (page) => getMoviesByGenre(27, page) },
];

const comedyMovieTabs = [
  { label: "Comedy", fetchFn: (page) => getMoviesByGenre(35, page) },
];

function Home() {
  const navigate = useNavigate();
  const [searchResults, setSearchResults] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get("search");
  const isSearchPage = Boolean(searchQuery);
  const [lastQuery, setLastQuery] = useState(searchQuery || "");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [recentSearches, setRecentSearches] = useState(() => getSearchHistory());

  useEffect(() => {
    const handleUpdate = () => setRecentSearches(getSearchHistory());
    window.addEventListener("searchHistoryUpdated", handleUpdate);
    return () => window.removeEventListener("searchHistoryUpdated", handleUpdate);
  }, []);

  const handleSearch = useCallback(async (query) => {
    if (!query) {
      setSearchResults(null);
      return;
    }
    const clean = query.trim();
    setLastQuery(clean);
    saveSearchQuery(clean);
    setSearching(true);
    setSearchError(null);
    try {
      const results = await searchMovies(clean);
      setSearchResults(results || []);
    } catch {
      setSearchError("Failed to search. Please try again.");
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    const q = searchParams.get("search");
    if (q) {
      handleSearch(q);
    } else {
      setSearchResults(null);
    }
  }, [searchParams, handleSearch]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setSearchResults(null);
        setSearchParams({});
      }
    };
    if (searchResults !== null) {
      window.addEventListener("keydown", handleEsc);
    }
    return () => window.removeEventListener("keydown", handleEsc);
  }, [searchResults, setSearchParams]);

  const clearSearch = () => {
    setSearchResults(null);
    navigate("/movies", { replace: true });
  };

  const goBack = () => {
    navigate("/movies", { replace: true });
  };

  return (
    <div className="home">
      {!isSearchPage && <HeroSection onSearch={handleSearch} />}

      {/* Search results overlay */}
      {isSearchPage && (
        <div className="search-results-section">
          <div className="search-page-toolbar">
            <button className="search-back-btn" onClick={goBack} aria-label="Go back">
              <span aria-hidden="true">←</span>
              <span>Back</span>
            </button>
            <div className="search-page-heading">
              <span className="search-page-kicker">mmax.stream discovery</span>
              <h1>Search results</h1>
              <p>&ldquo;{lastQuery}&rdquo; {searching ? "• Searching" : `• ${searchResults?.length || 0} results`}</p>
            </div>
            <button
              onClick={(event) => {
                event.stopPropagation();
                clearSearch();
              }}
              className="search-clear-inline"
              type="button"
            >
              ✕ Clear
            </button>
          </div>

          {recentSearches.length > 0 && (
            <div className="search-page-recent-tags">
              <span className="recent-tags-label">Recent:</span>
              <div className="recent-tags-list">
                {recentSearches.slice(0, 8).map((item) => (
                  <button
                    key={item.query}
                    type="button"
                    className={`recent-tag-pill ${item.query.toLowerCase() === lastQuery.toLowerCase() ? "active" : ""}`}
                    onClick={() => {
                      setSearchParams({ search: item.query });
                      handleSearch(item.query);
                    }}
                  >
                    <span>{item.query}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {searching && <div className="loading">Searching...</div>}
          {searchError && <div className="error-message">{searchError}</div>}
          {!searching && searchResults?.length === 0 && (
            <p style={{ color: "var(--text-muted)" }}>No results found.</p>
          )}
          <div className="movies-grid">
            {searchResults?.map((movie) => (
              <MovieCard key={movie.id} movie={movie} variant="grid" />
            ))}
          </div>
        </div>
      )}

      {/* Netflix-style Categorized Rows + Endless Discovery */}
      {!isSearchPage && (
        <div className="section-content">
          <MovieRow title="Continue Watching" tabs={continueWatchingTabs} layout="row" />
          <MovieRow title="Top 10 Movies Today" tabs={topTenTabs} layout="row" isTopTen={true} />
          <MovieRow title="Trending Now" tabs={trendingMovieTabs} layout="row" />
          <MovieRow title="What's Popular" tabs={popularMovieTabs} layout="row" />
          <MovieRow title="Top Rated Classics" tabs={topRatedMovieTabs} layout="row" />
          <MovieRow title="Action & Adventure" tabs={actionMovieTabs} layout="row" />
          <MovieRow title="Sci-Fi & Fantasy" tabs={sciFiMovieTabs} layout="row" />
          <MovieRow title="Horror & Thriller" tabs={horrorMovieTabs} layout="row" />
          <MovieRow title="Comedy Hits" tabs={comedyMovieTabs} layout="row" />

          <h2 className="netflix-explore-heading">Explore All Movies</h2>
          <EndlessMediaGrid fetchFn={getPopularMovies} mediaType="movie" />
        </div>
      )}
    </div>
  );
}

export default Home;
