/**
 * src/events/ready.js
 * ────────────────────
 * Fires once when the bot successfully connects to Discord.
 * Logs startup info and sets the bot's activity status.
 */

"use strict";

const { Events, ActivityType } = require("discord.js");

module.exports = {
  name: Events.ClientReady,
  once: true,

  execute(client) {
    // ── Startup banner ────────────────────────────────────────
    console.log("╔══════════════════════════════════════════╗");
    console.log(`║  ✅  Bot is online!                       ║`);
    console.log(`║  👤  Logged in as: ${client.user.tag.padEnd(20)}║`);
    console.log(`║  🏠  Guilds: ${String(client.guilds.cache.size).padEnd(27)}║`);
    console.log(`║  ⚙️   NODE_ENV: ${(process.env.NODE_ENV || "development").padEnd(24)}║`);
    console.log("╚══════════════════════════════════════════╝");

    // Set bot activity
    client.user.setActivity("your messages 👀", {
      type: ActivityType.Watching,
    });
  },
};
