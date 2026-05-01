/**
 * src/index.js
 * ─────────────
 * Application entry point.
 *
 * Boot sequence:
 *   1. Load environment variables from .env (local dev only)
 *   2. Validate required env vars
 *   3. Run database migrations (create tables if missing)
 *   4. Start health-check HTTP server (required by Railway)
 *   5. Create Discord client
 *   6. Load commands and events
 *   7. Login to Discord
 *
 * Environment variables referenced here (Railway Suggested Variables):
 *   process.env.DISCORD_TOKEN
 *   process.env.CLIENT_ID
 *   process.env.DATABASE_URL
 *   process.env.NODE_ENV
 *   process.env.PORT
 */

"use strict";

// Load .env file in non-production environments
require("dotenv").config();

const { Client, GatewayIntentBits, Partials } = require("discord.js");
const { migrate } = require("./database/migrate");
const { loadCommands } = require("./handlers/commandHandler");
const { loadEvents } = require("./handlers/eventHandler");
const { startServer } = require("./server");

// ── Validate critical environment variables ───────────────────
const REQUIRED_ENV = [
  "DISCORD_TOKEN",
  "CLIENT_ID",
  "ADMIN_ROLE_ID",
  "DATABASE_URL",
];

const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(
    `[Startup] ❌ Missing required environment variables:\n  ${missing.join("\n  ")}\n` +
    `  Copy .env.example → .env and fill in all values.`
  );
  process.exit(1);
}

// ── Main boot function ────────────────────────────────────────
async function main() {
  console.log("[Startup] 🚀 Starting Discord Token Bot…\n");

  // 1. Run database migrations
  await migrate();

  // 2. Start health-check HTTP server (Railway requires a bound port)
  startServer();

  // 3. Create the Discord client
  //    Intents:
  //      Guilds        — guild/channel metadata
  //      GuildMessages — messageCreate events for token awards
  //      MessageContent— read message.content (Privileged Intent —
  //                      enable in Discord Developer Portal → Bot)
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
    ],
    partials: [Partials.Message, Partials.Channel],
  });

  // 4. Load all commands and events
  loadCommands(client);
  loadEvents(client);

  // 5. Login using process.env.DISCORD_TOKEN
  //    (referenced here so Railway shows it as a Suggested Variable)
  await client.login(process.env.DISCORD_TOKEN);
}

// ── Global error handlers ─────────────────────────────────────

process.on("unhandledRejection", (reason) => {
  console.error("[Process] Unhandled rejection:", reason);
});

process.on("uncaughtException", (err) => {
  console.error("[Process] Uncaught exception:", err);
  process.exit(1);
});

// ── Run ───────────────────────────────────────────────────────

main().catch((err) => {
  console.error("[Startup] Fatal error:", err.message);
  process.exit(1);
});
