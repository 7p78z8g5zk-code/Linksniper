import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Simple API to show the node server is alive
  app.get('/api/movies', async (req, res) => {
    const movies = await storage.getMovies();
    res.json(movies);
  });

  // Movie of the Day API
  app.get('/api/motd', async (req, res) => {
    const movies = await storage.getMovies();
    if (!movies || movies.length === 0) {
      return res.json(null);
    }
    
    // Use current date as seed for deterministic daily selection
    const date = new Date();
    const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
    const index = seed % movies.length;
    const motd = movies[index];
    
    res.json({
      name: motd.name,
      synopsis: "Today's featured selection from our community library."
    });
  });
  
  return httpServer;
}
