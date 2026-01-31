import { type Movie } from "@shared/schema";

export interface IStorage {
  getMovies(): Promise<Movie[]>;
}

export class MemStorage implements IStorage {
  private movies: Movie[] = [];
  async getMovies(): Promise<Movie[]> {
    return this.movies;
  }
}

export const storage = new MemStorage();
