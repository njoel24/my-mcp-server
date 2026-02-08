import { MCPServer, object } from "mcp-use/server";

const server = new MCPServer({
  name: "my-mcp-server",
  title: "my-mcp-server", // display name
  version: "1.0.0",
  description: "MCP server with OpenAI Apps SDK integration",
  baseUrl: process.env.MCP_URL || "http://localhost:3000", // Full base URL (e.g., https://myserver.com)
  favicon: "favicon.ico",
  websiteUrl: "https://mcp-use.com", // Can be customized later
  icons: [
    {
      src: "icon.svg",
      mimeType: "image/svg+xml",
      sizes: ["512x512"],
    },
  ],
});

/**
 * AUTOMATIC UI WIDGET REGISTRATION
 * All React components in the `resources/` folder are automatically registered as MCP tools and resources.
 * Just export widgetMetadata with description and Zod schema, and mcp-use handles the rest!
 *
 * It will automatically add to your MCP server:
 * - server.tool('get-brand-info')
 * - server.resource('ui://widget/get-brand-info')
 *
 * See docs: https://mcp-use.com/docs/typescript/server/ui-widgets
 */

/**
 * Add here your standard MCP tools, resources and prompts
 */

// Fruits data for the API
const fruits = [
  { fruit: "mango", color: "bg-[#FBF1E1] dark:bg-[#FBF1E1]/10" },
  { fruit: "pineapple", color: "bg-[#f8f0d9] dark:bg-[#f8f0d9]/10" },
  { fruit: "cherries", color: "bg-[#E2EDDC] dark:bg-[#E2EDDC]/10" },
  { fruit: "coconut", color: "bg-[#fbedd3] dark:bg-[#fbedd3]/10" },
  { fruit: "apricot", color: "bg-[#fee6ca] dark:bg-[#fee6ca]/10" },
  { fruit: "blueberry", color: "bg-[#e0e6e6] dark:bg-[#e0e6e6]/10" },
  { fruit: "grapes", color: "bg-[#f4ebe2] dark:bg-[#f4ebe2]/10" },
  { fruit: "watermelon", color: "bg-[#e6eddb] dark:bg-[#e6eddb]/10" },
  { fruit: "orange", color: "bg-[#fdebdf] dark:bg-[#fdebdf]/10" },
  { fruit: "avocado", color: "bg-[#ecefda] dark:bg-[#ecefda]/10" },
  { fruit: "apple", color: "bg-[#F9E7E4] dark:bg-[#F9E7E4]/10" },
  { fruit: "pear", color: "bg-[#f1f1cf] dark:bg-[#f1f1cf]/10" },
  { fruit: "plum", color: "bg-[#ece5ec] dark:bg-[#ece5ec]/10" },
  { fruit: "banana", color: "bg-[#fdf0dd] dark:bg-[#fdf0dd]/10" },
  { fruit: "strawberry", color: "bg-[#f7e6df] dark:bg-[#f7e6df]/10" },
  { fruit: "lemon", color: "bg-[#feeecd] dark:bg-[#feeecd]/10" },
];

// API endpoint for fruits data
server.get("/api/fruits", (c) => {
  return c.json(fruits);
});

// TMDB API Configuration
const TMDB_API_KEY = process.env.TMDB_API_KEY || ""; // Get your free API key at https://www.themoviedb.org/settings/api
const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

// Helper function to fetch from TMDB API
async function fetchTMDB(endpoint: string, params: Record<string, string> = {}) {
  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  url.searchParams.append("api_key", TMDB_API_KEY);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.append(key, value);
  });

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.statusText}`);
  }
  return response.json();
}

// Movie Search Tool - Search for movies by title
server.tool(
  {
    name: "search-movies",
    description: "Search for movies by title and display results in an interactive widget with posters, ratings, and details",
  },
  async ({ query }: { query: string }) => {
    if (!TMDB_API_KEY) {
      return object({
        error: "TMDB_API_KEY not configured. Please add your API key to .env file",
        instructions: "Get your free API key at https://www.themoviedb.org/settings/api"
      });
    }

    const data = await fetchTMDB("/search/movie", { query, language: "en-US" });
    return object({
      results: data.results.slice(0, 12), // Limit to 12 movies for better widget display
      total_results: data.total_results,
      query,
    });
  }
);

// Movie Details Tool - Get detailed information about a specific movie
server.tool(
  {
    name: "get-movie-details",
    description: "Get detailed information about a movie including cast, crew, and similar movies",
  },
  async ({ movie_id }: { movie_id: number }) => {
    if (!TMDB_API_KEY) {
      return object({
        error: "TMDB_API_KEY not configured"
      });
    }

    const [details, credits, similar] = await Promise.all([
      fetchTMDB(`/movie/${movie_id}`, { language: "en-US" }),
      fetchTMDB(`/movie/${movie_id}/credits`, { language: "en-US" }),
      fetchTMDB(`/movie/${movie_id}/similar`, { language: "en-US" }),
    ]);

    return object({
      ...details,
      cast: credits.cast.slice(0, 10), // Top 10 cast members
      crew: credits.crew.slice(0, 5),  // Top 5 crew members
      similar_movies: similar.results.slice(0, 6), // 6 similar movies
    });
  }
);

// API endpoint for movie data (for widget to fetch)
server.get("/api/tmdb/config", (c) => {
  return c.json({
    image_base_url: TMDB_IMAGE_BASE,
    poster_sizes: ["w92", "w154", "w185", "w342", "w500", "w780", "original"],
    backdrop_sizes: ["w300", "w780", "w1280", "original"],
  });
});

// Brand Info Tool - Returns brand information
server.tool(
  {
    name: "get-brand-info",
    description:
      "Get information about the brand, including company details, mission, and values",
  },
  async () => {
    return object({
      name: "mcp-use",
      tagline: "Build MCP servers with UI widgets in minutes",
      description:
        "mcp-use is a modern framework for building Model Context Protocol (MCP) servers with automatic UI widget registration, making it easy to create interactive AI tools and resources.",
      founded: "2025",
      mission:
        "To simplify the development of MCP servers and make AI integration accessible for developers",
      values: [
        "Developer Experience",
        "Simplicity",
        "Performance",
        "Open Source",
        "Innovation",
      ],
      contact: {
        website: "https://mcp-use.com",
        docs: "https://mcp-use.com/docs",
        github: "https://github.com/mcp-use/mcp-use",
      },
      features: [
        "Automatic UI widget registration",
        "React component support",
        "Full TypeScript support",
        "Built-in HTTP server",
        "MCP protocol compliance",
      ],
    });
  }
);

server.listen().then(() => {
  console.log(`Server running`);
});
