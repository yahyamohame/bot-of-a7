/**
 * src/scripts/deploy-commands.js
 * ───────────────────────────────
 * Registers (or refreshes) slash commands with Discord's API.
 *
 * Run once after cloning, and again any time you modify commands:
 *
 *   node src/scripts/deploy-commands.js
 *
 * With GUILD_ID set → instant guild-scoped registration (dev).
 * Without GUILD_ID  → global registration (up to 1 h to propagate).
 *
 * Environment variables used (Railway Suggested Variables):
 *   process.env.DISCORD_TOKEN
 *   process.env.CLIENT_ID
 *   process.env.GUILD_ID
 */

"use strict";

require("dotenv").config();

const { REST, Routes } = require("discord.js");
const fs = require("fs");
const path = require("path");

// ── Collect all command data ──────────────────────────────────
const commandsDir = path.join(__dirname, "..", "commands");
const commandFiles = fs
  .readdirSync(commandsDir)
  .filter((f) => f.endsWith(".js"));

const commands = [];
for (const file of commandFiles) {
  const cmd = require(path.join(commandsDir, file));
  if (cmd.data) {
    commands.push(cmd.data.toJSON());
    console.log(`📦 Queued: /${cmd.data.name}`);
  }
}

// ── Validate env ──────────────────────────────────────────────
const discordToken = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

if (!discordToken || !clientId) {
  console.error("❌  DISCORD_TOKEN and CLIENT_ID must be set in your .env");
  process.exit(1);
}

// ── Deploy ────────────────────────────────────────────────────
const rest = new REST({ version: "10" }).setToken(discordToken);

(async () => {
  try {
    if (guildId) {
      console.log(`\n🚀 Deploying ${commands.length} command(s) to guild ${guildId}…`);
      await rest.put(
        Routes.applicationGuildCommands(clientId, guildId),
        { body: commands }
      );
      console.log("✅ Guild commands deployed (instant).");
    } else {
      console.log(`\n🌐 Deploying ${commands.length} command(s) globally…`);
      await rest.put(
        Routes.applicationCommands(clientId),
        { body: commands }
      );
      console.log("✅ Global commands deployed (up to 1 hour to propagate).");
    }
  } catch (err) {
    console.error("❌  Deploy failed:", err.message);
    process.exit(1);
  }
})();
