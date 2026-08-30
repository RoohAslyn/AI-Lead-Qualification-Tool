import { config as loadEnv } from "dotenv";
import type { Config } from "drizzle-kit";

// drizzle-kit runs as a standalone CLI tool, outside of Next.js, so it
// doesn't automatically read .env.local the way `next dev` does. Load it
// explicitly here.
loadEnv({ path: ".env.local" });

export default {
  schema: "./lib/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL as string,
  },
} satisfies Config;