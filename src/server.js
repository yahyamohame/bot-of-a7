/**
 * src/server.js
 * ──────────────
 * Lightweight Express HTTP server required by Railway.
 *
 * Railway expects a service to bind to process.env.PORT.
 * This server exposes two endpoints:
 *
 *   GET /         → 200 "OK" (basic liveness)
 *   GET /health   → 200 JSON with bot status details
 *
 * The Discord bot itself has no HTTP interface; this only exists
 * so Railway's health-check passes and the deployment stays green.
 */

"use strict";

const express = require("express");

const app = express();

// ── Routes ────────────────────────────────────────────────────

app.get("/", (_req, res) => {
  res.status(200).send("OK");
});

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "healthy",
    uptime: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });
});

// ── Start ─────────────────────────────────────────────────────

/**
 * Starts the HTTP server.
 * process.env.PORT is referenced here so Railway detects it
 * as a Suggested Variable.
 *
 * @returns {import('http').Server}
 */
function startServer() {
  const port = parseInt(process.env.PORT || "3000", 10);

  const server = app.listen(port, "0.0.0.0", () => {
    console.log(`[Server] Health-check HTTP server listening on port ${port}`);
  });

  return server;
}

module.exports = { startServer };
