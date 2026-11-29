import { db, closeDatabase } from "./db.js";

try {
  const tables = db.prepare(`
    SELECT name
    FROM sqlite_master
    WHERE type = 'table'
      AND name NOT LIKE 'sqlite_%'
    ORDER BY name
  `).all() as Array<{ name: string }>;

  console.log("\nDatabase initialization successful.");

  console.log("\nAvailable tables:");

  for (const table of tables) {
    console.log(`- ${table.name}`);
  }

  console.log(`\nTotal tables: ${tables.length}`);
} catch (error) {
  console.error("Database initialization failed:", error);
  process.exitCode = 1;
} finally {
  closeDatabase();
}
