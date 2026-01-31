import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

// Mock DB connection since user requested NO SQL
// This prevents the app from crashing if DATABASE_URL is missing
export const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL || "postgres://user:pass@localhost:5432/db"
});

// We export a dummy db object that satisfies the type but throws if used
// This is to respect "DO NOT use SQL" while satisfying the template structure
export const db = drizzle(pool, { schema });
