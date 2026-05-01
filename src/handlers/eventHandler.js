/**
 * src/handlers/eventHandler.js
 * ─────────────────────────────
 * Walks src/events/, loads every .js file, and binds each event
 * to the Discord.js client via .on() or .once().
 */

"use strict";

const fs = require("fs");
const path = require("path");

/**
 * @param {import('discord.js').Client} client
 */
function loadEvents(client) {
  const eventsDir = path.join(__dirname, "..", "events");
  const files = fs.readdirSync(eventsDir).filter((f) => f.endsWith(".js"));

  for (const file of files) {
    const event = require(path.join(eventsDir, file));

    if (!event.name || !event.execute) {
      console.warn(`[Events] ⚠  ${file} is missing name or execute — skipped`);
      continue;
    }

    const handler = (...args) => event.execute(...args, client);

    event.once
      ? client.once(event.name, handler)
      : client.on(event.name, handler);

    console.log(`[Events] ✅ ${event.name} (${event.once ? "once" : "on"})`);
  }

  console.log(`[Events] Loaded ${files.length} event(s)\n`);
}

module.exports = { loadEvents };
