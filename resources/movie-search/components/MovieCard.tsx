import { Image } from "mcp-use/react";
import React from "react";
import { GENRES, PLACEHOLDER_POSTER, POSTER_SIZE } from "../constants";
import type { Movie } from "../types";

export interface MovieCardProps {
  movie: Movie;
  imageBaseUrl: string;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, imageBaseUrl }) => {
  const posterUrl = movie.poster_path
    ? `${imageBaseUrl}/${POSTER_SIZE}${movie.poster_path}`
    : PLACEHOLDER_POSTER;

  const releaseYear = movie.release_date
    ? new Date(movie.release_date).getFullYear()
    : "N/A";

  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";

  // Get first 2 genres
  const genres = movie.genre_ids
    ?.slice(0, 2)
    .map((id) => GENRES[id])
    .filter(Boolean)
    .join(", ");

  return (
    <div className="movie-card group relative flex-shrink-0 w-52 rounded-xl border border-subtle overflow-hidden transition-all duration-300 hover:scale-105 hover:border-info cursor-pointer">
      {/* Poster Image */}
      <div className="relative aspect-[2/3] bg-surface-elevated overflow-hidden">
        <Image
          src={posterUrl}
          alt={movie.title}
          className="w-full h-full object-cover"
        />
        
        {/* Rating Badge */}
        <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1">
          <span className="text-yellow-400 text-sm">★</span>
          <span className="text-white text-sm font-medium">{rating}</span>
        </div>
      </div>

      {/* Movie Info */}
      <div className="p-4 bg-surface-elevated">
        <h3 className="font-semibold text-default text-sm line-clamp-2 mb-1">
          {movie.title}
        </h3>
        <div className="flex items-center justify-between text-xs text-secondary">
          <span>{releaseYear}</span>
          {genres && <span className="line-clamp-1">{genres}</span>}
        </div>
        {movie.overview && (
          <p className="text-xs text-tertiary mt-2 line-clamp-3">
            {movie.overview}
          </p>
        )}
      </div>

      {/* Hover Glow Effect */}
      <div className="movie-card-glow absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </div>
  );
};
