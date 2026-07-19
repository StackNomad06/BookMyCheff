import pkg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema.js";

const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || "postgresql://bookmycheff:bookmycheff_pass@localhost:5433/bookmycheff",
});

export const db = drizzle(pool, { schema });
export { schema };
