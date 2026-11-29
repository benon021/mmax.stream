import AnimeHeroSection from "../components/AnimeHeroSection";
import MovieRow from "../components/MovieRow";
import EndlessMediaGrid from "../components/EndlessMediaGrid";
import {
  getPopularAnime,
  getTrendingAnime,
  getTopRatedAnime,
  getAnimeByGenre,
  getAnimeMovies,
} from "../services/api";
import { getWatchHistory } from "../services/history";
import "../css/Anime.css";

const continueWatchingAnimeTabs = [
  {
    label: "Recent",
    fetchFn: async () =>
      getWatchHistory().filter(
        (item) => item.mediaType === "anime" || item.mediaType === "tv"
      ),
  },
];

const topTenAnimeTabs = [
  { label: "Trending", fetchFn: getTrendingAnime },
];

const popularAnimeTabs = [
  { label: "Most Popular", fetchFn: getPopularAnime },
  { label: "Top Rated", fetchFn: getTopRatedAnime },
];

const animeMoviesTabs = [
  { label: "Anime Films", fetchFn: getAnimeMovies },
];

const shonenAnimeTabs = [
  { label: "Action & Shonen", fetchFn: (page) => getAnimeByGenre(10759, page) },
];

const sciFiFantasyAnimeTabs = [
  { label: "Sci-Fi & Fantasy", fetchFn: (page) => getAnimeByGenre(10765, page) },
];

const mysteryAnimeTabs = [
  { label: "Mystery & Thriller", fetchFn: (page) => getAnimeByGenre(9648, page) },
];

const comedyAnimeTabs = [
  { label: "Comedy & Slice of Life", fetchFn: (page) => getAnimeByGenre(35, page) },
];

function Anime() {
  return (
    <div className="anime-page">
      <AnimeHeroSection />
      <div className="section-content">
        <MovieRow title="Continue Watching Anime" tabs={continueWatchingAnimeTabs} layout="row" />
        <MovieRow title="Top 10 Anime" tabs={topTenAnimeTabs} layout="row" isTopTen={true} />
        <MovieRow title="Popular & Top Rated Anime" tabs={popularAnimeTabs} layout="row" />
        <MovieRow title="Anime Movies" tabs={animeMoviesTabs} layout="row" />
        <MovieRow title="Shonen & Action" tabs={shonenAnimeTabs} layout="row" />
        <MovieRow title="Sci-Fi & Fantasy" tabs={sciFiFantasyAnimeTabs} layout="row" />
        <MovieRow title="Mystery & Psychological" tabs={mysteryAnimeTabs} layout="row" />
        <MovieRow title="Comedy & Slice of Life" tabs={comedyAnimeTabs} layout="row" />

        <h2 className="netflix-explore-heading">Explore All Anime</h2>
        <EndlessMediaGrid fetchFn={getPopularAnime} mediaType="tv" />
      </div>
    </div>
  );
}

export default Anime;
