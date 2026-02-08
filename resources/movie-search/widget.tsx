import { AppsSDKUIProvider } from "@openai/apps-sdk-ui/components/AppsSDKUIProvider";
import { QueryClientProvider } from "@tanstack/react-query";
import { McpUseProvider, useWidget, type WidgetMetadata } from "mcp-use/react";
import React from "react";
import { Link } from "react-router";
import "../styles.css";
import { Accordion } from "./components/Accordion";
import { MoviesCarousel } from "./components/MoviesCarousel";
import { queryClient } from "./constants";
import type { MovieSearchProps } from "./types";
import { propSchema } from "./types";

export const widgetMetadata: WidgetMetadata = {
  description:
    "Search for movies and display results in an interactive widget with movie posters, ratings, release dates, and detailed information. Perfect for browsing and discovering films.",
  props: propSchema,
  metadata: {
    csp: {
      connectDomains: ["image.tmdb.org"],
      resourceDomains: ["image.tmdb.org"],
    },
  },
};

const MovieSearch: React.FC = () => {
  const { props, mcp_url, isPending } = useWidget<MovieSearchProps>();

  console.log("Movie Search Props:", props);

  const movies = props.results || [];
  const totalResults = props.total_results || 0;
  const query = props.query || "";

  // Create accordion items with movie info
  const accordionItems = [
    {
      question: "About this movie search",
      answer: `Found ${totalResults} movies matching "${query}". Showing the top ${movies.length} results. Click on any movie poster to learn more about it.`,
    },
    {
      question: "How to use this widget",
      answer:
        "Scroll through the movie posters horizontally. Each card shows the movie title, release year, rating, and genres. Hover over cards for a smooth animation effect. The widget automatically resizes to fit your screen.",
    },
    {
      question: "Data source",
      answer:
        "Movie data is provided by The Movie Database (TMDB). TMDB is a community-built movie and TV database with over 1 million movies and TV shows.",
    },
  ];

  return (
    <McpUseProvider debugger viewControls autoSize>
      <AppsSDKUIProvider linkComponent={Link}>
        {isPending ? (
          <div className="relative bg-surface-elevated border border-default rounded-3xl p-8">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 dark:border-gray-100"></div>
            </div>
          </div>
        ) : (
          <div className="relative bg-surface-elevated border border-default rounded-3xl">
            <div className="p-8">
              <h5 className="text-secondary mb-1">🎬 Movie Search Results</h5>
              <h2 className="heading-xl mb-3">
                {query ? `"${query}"` : "Movie Browser"}
              </h2>
              <p className="text-md">
                {totalResults > 0
                  ? `Found ${totalResults} movies. Browse through the posters below and discover your next favorite film!`
                  : "No movies found. Try a different search term."}
              </p>
            </div>

            {movies.length > 0 && (
              <>
                <MoviesCarousel movies={movies} mcpUrl={mcp_url} />
                <Accordion items={accordionItems} />
              </>
            )}
          </div>
        )}
      </AppsSDKUIProvider>
    </McpUseProvider>
  );
};

const MovieSearchWithProvider: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <MovieSearch />
    </QueryClientProvider>
  );
};

export default MovieSearchWithProvider;
