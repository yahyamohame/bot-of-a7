/**
 * src/database/migrate.js
 * ────────────────────────
 * Runs on bot startup to ensure the required schema exists.
 * Safe to re-run multiple times (uses IF NOT EXISTS).
 *
 * Table: users
 *   id       — auto-increment primary key
 *   user_id  — Discord snowflake (unique)
 *   tokens   — integer balance, default 0
 */

"use strict";

const pool = require("./pool");

const CREATE_USERS_TABLE = `
  CREATE TABLE IF NOT EXISTS users (
    id         SERIAL       PRIMARY KEY,
    user_id    VARCHAR(20)  NOT NULL UNIQUE,
    tokens     INTEGER      NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );
`;

// Automatically update updated_at on every row change
const CREATE_UPDATED_AT_TRIGGER = `
  CREATE OR REPLACE FUNCTION set_updated_at()
  RETURNS TRIGGER AS $$
  BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql;

  DROP TRIGGER IF EXISTS users_updated_at ON users;

  CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
`;

/**
 * Applies all migrations. Called once during bot startup.
 * @returns {Promise<void>}
 */
async function migrate() {
  const client = await pool.connect();
  try {
    console.log("[Database] Running migrations…");
    await client.query("BEGIN");
    await client.query(CREATE_USERS_TABLE);
    await client.query(CREATE_UPDATED_AT_TRIGGER);
    await client.query("COMMIT");
    console.log("[Database] ✅ Migrations complete.");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("[Database] ❌ Migration failed:", err.message);
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { migrate };

// Allow running directly: node src/database/migrate.js
if (require.main === module) {
  require("dotenv").config();
  migrate()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
