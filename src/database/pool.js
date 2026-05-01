/**
 * src/database/pool.js
 * ─────────────────────
 * Creates and exports a shared PostgreSQL connection pool.
 *
 * Railway injects DATABASE_URL automatically when a PostgreSQL
 * plugin is attached to the service. We read it here with
 * process.env.DATABASE_URL so Railway detects it as a
 * "Suggested Variable" in the dashboard.
 */

"use strict";

const { Pool } = require("pg");

// Railway provides DATABASE_URL from the PostgreSQL plugin.
// SSL is required on Railway's managed Postgres instances.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,

  // Use SSL in production (Railway requires it); skip in local dev
  ssl:
    process.env.NODE_ENV === "production"
      ? { rejectUnauthorized: false }
      : false,

  // Connection pool settings
  max: 10,               // max number of pooled connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

// Log when a new client is acquired (useful for debugging leaks)
pool.on("error", (err) => {
  console.error("[Database] Unexpected pool error:", err.message);
});

module.exports = pool;
