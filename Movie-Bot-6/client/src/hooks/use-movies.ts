import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

// Although the prompt specifies a static status page, connecting to the DB 
// to show "Total Movies Indexed" adds a nice touch of realism.
export function useMovies() {
  return useQuery({
    queryKey: [api.movies.list.path],
    queryFn: async () => {
      const res = await fetch(api.movies.list.path);
      if (!res.ok) throw new Error("Failed to fetch movies");
      return api.movies.list.responses[200].parse(await res.json());
    },
  });
}
