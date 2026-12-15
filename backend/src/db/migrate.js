import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getPool } from "./pool.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runMigrationsAndSeeds() {
  const migrationPath = path.resolve(__dirname, "../../db/migrations/001_init_logistics_schema.sql");
  const seedPath = path.resolve(__dirname, "../../db/seeds/001_seed_logistics_data.sql");

  const migrationSql = fs.readFileSync(migrationPath, "utf8");
  const seedSql = fs.readFileSync(seedPath, "utf8");

  const pool = getPool();
  await pool.query(migrationSql);
  await pool.query(seedSql);
  return { status: "MIGRATED_AND_SEEDED" };
}

if (process.argv[1] === __filename) {
  runMigrationsAndSeeds()
    .then(() => {
      console.log("RouteSphere PostgreSQL migrations and seeds applied successfully.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Migration failed:", err.message);
      process.exit(1);
    });
}