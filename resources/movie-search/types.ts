import { z } from "zod";

export const propSchema = z.object({
  query: z.string().describe("The movie search query"),
  results: z
    .array(
      z.object({
        id: z.number(),
        title: z.string(),
        overview: z.string(),
        poster_path: z.string().nullable(),
        backdrop_path: z.string().nullable(),
        vote_average: z.number(),
        release_date: z.string(),
        genre_ids: z.array(z.number()).optional(),
      })
    )
    .optional(),
  total_results: z.number().optional(),
});

export type MovieSearchProps = z.infer<typeof propSchema>;

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date: string;
  genre_ids?: number[];
}

export interface TMDBConfig {
  image_base_url: string;
  poster_sizes: string[];
  backdrop_sizes: string[];
}

export interface AccordionItemProps {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}
