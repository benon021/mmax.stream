import { useState, useEffect, useMemo, memo, useCallback } from "react";
import "../css/MovieCard.css";
import "../css/MovieCardRow.css";
import "../css/MovieCardGrid.css";
import { useMovieContext } from "../contexts/MovieContext";
import MovieModal from "./MovieModal";
import { getProgress } from "../services/progress";

const IMG_BASE_BACKDROP = "https://image.tmdb.org/t/p/w500";
const IMG_BASE_POSTER = "https://image.tmdb.org/t/p/w342";

function MovieCard({ movie, onSelect, variant = "row" }) {
  const { isFavorite, addToFavorites, removeFromFavorites } = useMovieContext();
  const [showModal, setShowModal] = useState(false);
  const [localProgress, setLocalProgress] = useState(null);

  const favorite = useMemo(() => isFavorite(movie.id), [isFavorite, movie.id]);

  // Robust Metadata Fallbacks
  const title = movie.title || movie.name || movie.original_title || movie.original_name || "Untitled";
  const date = movie.release_date || movie.first_air_date || "";
  const _year = date ? date.split("-")[0] : "Release TBD";
  const mediaType = movie.media_type === "tv" || movie.mediaType === "tv" || movie.name ? "TV" : "Movie";

  // Check if movie/show is unreleased and determine when it will release
  const releaseInfo = useMemo(() => {
    const rawDate = movie.release_date || movie.first_air_date || "";
    let isUnreleased = false;
    let formattedDate = null;
    let releaseYear = null;

    if (rawDate) {
      const parts = String(rawDate).trim().split("-");
      if (parts.length === 3) {
        const y = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        const d = parseInt(parts[2], 10);
        if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
          const checkDate = new Date(y, m, d, 0, 0, 0);
          const now = new Date();
          now.setHours(0, 0, 0, 0);
          if (checkDate.getTime() > now.getTime()) {
            isUnreleased = true;
          }
          formattedDate = checkDate.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
          });
          releaseYear = y;
        }
      } else {
        const parsedDate = new Date(rawDate);
        if (!isNaN(parsedDate.getTime())) {
          if (parsedDate.getTime() > Date.now()) {
            isUnreleased = true;
          }
          formattedDate = parsedDate.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
          });
          releaseYear = parsedDate.getFullYear();
        }
      }
    }

    if (movie.status && ["Planned", "In Production", "Post Production", "Upcoming"].includes(movie.status)) {
      isUnreleased = true;
    }

    return {
      isUnreleased,
      formattedDate,
      releaseYear,
      rawDate
    };
  }, [movie.release_date, movie.first_air_date, movie.status]);

  const imagePath = useMemo(() => {
    if (variant === "grid" && movie.poster_path) return `${IMG_BASE_POSTER}${movie.poster_path}`;
    if (movie.backdrop_path) return `${IMG_BASE_BACKDROP}${movie.backdrop_path}`;
    if (movie.poster_path) return `${IMG_BASE_POSTER}${movie.poster_path}`;
    return null;
  }, [movie.backdrop_path, movie.poster_path, variant]);

  useEffect(() => {
    setLocalProgress(getProgress(movie.id));
  }, [movie.id]);

  const onFavoriteClick = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (favorite) removeFromFavorites(movie.id);
    else addToFavorites(movie);
  }, [favorite, movie, removeFromFavorites, addToFavorites]);

  const handleCardClick = useCallback(() => {
    if (onSelect) {
      onSelect(movie);
    } else {
      setShowModal(true);
    }
  }, [onSelect, movie]);

  return (
    <>
      <div
        className={`movie-card-wrapper variant-${variant} ${releaseInfo.isUnreleased ? "is-unreleased" : ""}`}
        onKeyDown={(event) => {
          if ((event.key === "Enter" || event.key === " ") && event.target === event.currentTarget) {
            event.preventDefault();
            handleCardClick();
          }
        }}
        tabIndex={0}
        aria-label={`Open details for ${title}`}
        onClick={handleCardClick}
      >
        <div className="movie-card">
          <div className="movie-poster">
            {imagePath ? (
              <img src={imagePath} alt={title} loading="lazy" />
            ) : (
              <div className="poster-placeholder">🎬</div>
            )}

            {/* Unreleased indicator vs HD badge */}
            {releaseInfo.isUnreleased ? (
              <div 
                className="unreleased-card-badge" 
                title={`Expected Release: ${releaseInfo.formattedDate || 'To be announced'}`}
              >
                <span className="unreleased-badge-dot" />
                <span className="unreleased-badge-text">
                  {releaseInfo.formattedDate ? `Coming ${releaseInfo.formattedDate}` : "Coming Soon"}
                </span>
              </div>
            ) : (
              <span className="hd-badge">HD</span>
            )}

            {localProgress && (
              <div className="persistent-progress-container">
                <div 
                  className="persistent-progress-fill" 
                  style={{ width: `${localProgress.progressPercent || 0}%` }}
                ></div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showModal && !onSelect && (
        <MovieModal movie={movie} onClose={() => setShowModal(false)} />
      )}
    </>
  );
}

export default memo(MovieCard);