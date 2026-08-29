import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// DATABASE_URL is provided automatically by Vercel when you attach a Neon
// Postgres database to your project (Vercel dashboard -> Storage -> Create
// Database -> Postgres). For local development, copy the same connection
// string into .env.local.
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL is not set. Add a Neon/Vercel Postgres database and set " +
      "DATABASE_URL in your environment (see .env.example)."
  );
}

const sql = neon(process.env.DATABASE_URL);

export const db = drizzle(sql, { schema });
