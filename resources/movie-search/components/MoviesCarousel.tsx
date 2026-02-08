import { Animate } from "@openai/apps-sdk-ui/components/Transition";
import { useQuery } from "@tanstack/react-query";
import React, { useRef } from "react";
import { MovieCard } from "./MovieCard";
import { useCarouselAnimation } from "../hooks/useCarouselAnimation";
import type { Movie, TMDBConfig } from "../types";

interface MoviesCarouselProps {
  movies: Movie[];
  mcpUrl: string | undefined;
}

export const MoviesCarousel: React.FC<MoviesCarouselProps> = ({
  movies,
  mcpUrl,
}) => {
  const carouselContainerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Fetch TMDB config for image URLs
  const { data: config } = useQuery<TMDBConfig>({
    queryKey: ["tmdb-config"],
    queryFn: async () => {
      const response = await fetch(`${mcpUrl}/api/tmdb/config`);
      if (!response.ok) {
        throw new Error("Failed to fetch TMDB config");
      }
      return response.json();
    },
    enabled: !!mcpUrl,
  });

  // Carousel animation with pointer tracking
  useCarouselAnimation(carouselContainerRef, scrollContainerRef);

  const imageBaseUrl = config?.image_base_url || "https://image.tmdb.org/t/p";

  return (
    <div
      ref={scrollContainerRef}
      className="carousel-scroll-container w-full overflow-x-auto overflow-y-visible pl-8"
    >
      <div ref={carouselContainerRef} className="overflow-visible">
        {movies.length === 0 ? (
          <div className="flex items-center justify-center p-8">
            <p className="text-secondary">No movies found</p>
          </div>
        ) : (
          <Animate className="flex gap-4 pb-4">
            {movies.map((movie) => (
              <div key={movie.id} className="carousel-item">
                <MovieCard movie={movie} imageBaseUrl={imageBaseUrl} />
              </div>
            ))}
          </Animate>
        )}
      </div>
    </div>
  );
};
