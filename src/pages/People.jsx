import { useState, useEffect, useMemo } from "react";
import { getPopularPeople } from "../services/api";
import PersonModal from "../components/PersonModal";
import "../css/People.css";

const GRADIENT_THEMES = [
  "people-theme-purple",
  "people-theme-blue",
  "people-theme-rust",
  "people-theme-teal",
  "people-theme-amber",
];

const FILTERS = ["All", "Actors", "Directors", "Writers", "Trending"];

function People() {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [activeFilter, setActiveFilter] = useState("All");
  const [followed, setFollowed] = useState(() => {
    try {
      const saved = localStorage.getItem("mmax_followed_people");
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    let cancelled = false;
    const fetchPeople = async () => {
      setLoading(true);
      try {
        const data = await getPopularPeople(page);
        if (!cancelled) {
          setPeople((prev) => (page === 1 ? data : [...prev, ...data]));
        }
      } catch (error) {
        console.error("Failed to fetch people:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchPeople();
    return () => {
      cancelled = true;
    };
  }, [page]);

  const toggleFollow = (personId, e) => {
    if (e) e.stopPropagation();
    setFollowed((prev) => {
      const next = new Set(prev);
      if (next.has(personId)) next.delete(personId);
      else next.add(personId);
      try {
        localStorage.setItem("mmax_followed_people", JSON.stringify([...next]));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const featuredPerson = people[0];
  const risingStar = people[1];
  const mostViewed = people[2];

  const filteredPeople = useMemo(() => {
    let list = [...people];
    if (activeFilter === "Actors") {
      list = list.filter((p) => p.known_for_department === "Acting");
    } else if (activeFilter === "Directors") {
      list = list.filter((p) => p.known_for_department === "Directing");
    } else if (activeFilter === "Writers") {
      list = list.filter((p) => p.known_for_department === "Writing");
    } else if (activeFilter === "Trending") {
      list = list.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    }
    return list;
  }, [people, activeFilter]);

  // If "All", show from index 3 onward so top 3 aren't duplicated in bottom grid
  const displayGridPeople = useMemo(() => {
    if (activeFilter === "All" && people.length > 3) {
      return people.slice(3);
    }
    return filteredPeople;
  }, [activeFilter, people, filteredPeople]);

  const getKnownForText = (person) => {
    if (!person?.known_for || person.known_for.length === 0) return "Renowned talent";
    return person.known_for
      .map((m) => m.title || m.name)
      .filter(Boolean)
      .slice(0, 2)
      .join(", ");
  };

  return (
    <div className="people-page">
      {/* ── Top Highlights Hero Section ── */}
      {featuredPerson && (
        <section className="people-highlights-stage">
          {/* Left Large Card: Trending Featured Person (Full Image) */}
          <div
            className="people-featured-hero-card"
            onClick={() => setSelectedPerson(featuredPerson.id)}
          >
            {featuredPerson.profile_path && (
              <div className="people-featured-bg-wrap">
                <img
                  src={`https://image.tmdb.org/t/p/w780${featuredPerson.profile_path}`}
                  alt={featuredPerson.name}
                  className="people-featured-bg-img"
                  loading="lazy"
                />
                <div className="people-featured-gradient-fade" />
              </div>
            )}

            <div className="people-featured-text-col">
              <span className="people-trending-pill">Trending this week</span>
              <h1 className="people-featured-name">{featuredPerson.name}</h1>
              <p className="people-featured-tagline">
                Best known for {getKnownForText(featuredPerson)}.
              </p>
              <div className="people-featured-cta-row">
                <button
                  type="button"
                  className="people-view-profile-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPerson(featuredPerson.id);
                  }}
                >
                  View profile
                </button>
                <button
                  type="button"
                  className={`people-follow-btn ${followed.has(featuredPerson.id) ? "is-following" : ""}`}
                  onClick={(e) => toggleFollow(featuredPerson.id, e)}
                >
                  {followed.has(featuredPerson.id) ? "Following" : "Follow"}
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Rising star & Most viewed today (Full Image) */}
          <div className="people-highlights-sidebar">
            {risingStar && (
              <div
                className="people-side-highlight-card"
                onClick={() => setSelectedPerson(risingStar.id)}
              >
                {risingStar.profile_path && (
                  <div className="people-side-bg-wrap">
                    <img
                      src={`https://image.tmdb.org/t/p/w342${risingStar.profile_path}`}
                      alt={risingStar.name}
                      className="people-side-bg-img"
                      loading="lazy"
                    />
                    <div className="people-side-gradient-fade" />
                  </div>
                )}
                <div className="people-side-card-info">
                  <span className="people-side-kicker">Rising star</span>
                  <h3 className="people-side-name">{risingStar.name}</h3>
                </div>
              </div>
            )}

            {mostViewed && (
              <div
                className="people-side-highlight-card"
                onClick={() => setSelectedPerson(mostViewed.id)}
              >
                {mostViewed.profile_path && (
                  <div className="people-side-bg-wrap">
                    <img
                      src={`https://image.tmdb.org/t/p/w342${mostViewed.profile_path}`}
                      alt={mostViewed.name}
                      className="people-side-bg-img"
                      loading="lazy"
                    />
                    <div className="people-side-gradient-fade" />
                  </div>
                )}
                <div className="people-side-card-info">
                  <span className="people-side-kicker">Most viewed today</span>
                  <h3 className="people-side-name">{mostViewed.name}</h3>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Popular People Section Header & Filters ── */}
      <section className="people-catalog-section">
        <div className="people-catalog-header">
          <h2 className="people-catalog-title">Popular People</h2>
          <p className="people-catalog-desc">
            Discover the faces behind the greatest stories.
          </p>

          <div className="people-filters-row" role="tablist" aria-label="Filter people by department">
            {FILTERS.map((filter) => (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={activeFilter === filter}
                className={`people-filter-pill ${activeFilter === filter ? "active" : ""}`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* ── People Cards Grid with Full Portrait Images ── */}
        <div className="people-cards-grid">
          {displayGridPeople.map((person, index) => {
            const themeClass = GRADIENT_THEMES[index % GRADIENT_THEMES.length];
            const isFav = followed.has(person.id);
            const knownForStr = getKnownForText(person);

            return (
              <div
                key={person.id}
                className={`people-portrait-card ${themeClass}`}
                onClick={() => setSelectedPerson(person.id)}
              >
                {/* Full Image Background */}
                <div className="people-card-photo-bg">
                  {person.profile_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w500${person.profile_path}`}
                      alt={person.name}
                      className="people-card-photo-img"
                      loading="lazy"
                    />
                  ) : (
                    <div className="people-card-photo-placeholder" aria-hidden="true">
                      <div className="silhouette-head" />
                      <div className="silhouette-body" />
                    </div>
                  )}
                  {/* Themed Color Wash & Legibility Gradient */}
                  <div className="people-card-gradient-overlay" />
                </div>

                {/* Top Favorite Heart Button */}
                <button
                  type="button"
                  className={`people-card-heart-btn ${isFav ? "is-fav" : ""}`}
                  onClick={(e) => toggleFollow(person.id, e)}
                  title={isFav ? "Unfavorite person" : "Favorite person"}
                  aria-label={isFav ? "Unfavorite" : "Favorite"}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="17"
                    height="17"
                    fill={isFav ? "#ff4757" : "rgba(0, 0, 0, 0.4)"}
                    stroke={isFav ? "#ff4757" : "#ffffff"}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </button>

                {/* Bottom Info Strip */}
                <div className="people-card-bottom-strip">
                  <h3 className="people-card-name" title={person.name}>
                    {person.name}
                  </h3>
                  <p className="people-card-known" title={`Known for: ${knownForStr}`}>
                    Known for: {knownForStr}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {loading && <div className="people-loading-shimmer">Loading talent...</div>}

        {!loading && (
          <div className="people-load-more-row">
            <button
              type="button"
              className="people-load-more-btn"
              onClick={() => setPage((p) => p + 1)}
            >
              Load More Talent
            </button>
          </div>
        )}
      </section>

      {/* Person Modal */}
      {selectedPerson && (
        <PersonModal personId={selectedPerson} onClose={() => setSelectedPerson(null)} />
      )}
    </div>
  );
}

export default People;
