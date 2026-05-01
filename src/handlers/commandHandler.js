/**
 * src/handlers/commandHandler.js
 * ──────────────────────────────
 * Walks src/commands/, loads every .js file, and registers each
 * command on client.commands (a Discord.js Collection).
 * The interactionCreate event looks commands up by name from there.
 */

"use strict";

const fs = require("fs");
const path = require("path");
const { Collection } = require("discord.js");

/**
 * @param {import('discord.js').Client} client
 */
function loadCommands(client) {
  client.commands = new Collection();

  const commandsDir = path.join(__dirname, "..", "commands");
  const files = fs.readdirSync(commandsDir).filter((f) => f.endsWith(".js"));

  for (const file of files) {
    const command = require(path.join(commandsDir, file));

    if (!command.data || !command.execute) {
      console.warn(`[Commands] ⚠  ${file} is missing data or execute — skipped`);
      continue;
    }

    client.commands.set(command.data.name, command);
    console.log(`[Commands] ✅ /${command.data.name}`);
  }

  console.log(`[Commands] Loaded ${client.commands.size} command(s)\n`);
}

module.exports = { loadCommands };
