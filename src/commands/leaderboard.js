/**
 * src/commands/leaderboard.js
 * ────────────────────────────
 * /leaderboard — top 10 token holders, sorted descending.
 */

"use strict";

const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../database/queries");

const MEDALS = ["🥇", "🥈", "🥉"];

module.exports = {
  data: new SlashCommandBuilder()
    .setName("leaderboard")
    .setDescription("Show the top 10 token holders."),

  async execute(interaction) {
    // Defer so we have time for DB + multiple user fetches
    await interaction.deferReply();

    try {
      const rows = await db.getLeaderboard();

      if (rows.length === 0) {
        return interaction.editReply(
          "No token data yet — start chatting to earn tokens! 🚀"
        );
      }

      // Fetch Discord usernames concurrently
      const userFetches = rows.map((row) =>
        interaction.client.users.fetch(row.user_id).catch(() => null)
      );
      const users = await Promise.all(userFetches);

      // Build leaderboard text
      const lines = rows.map((row, i) => {
        const user = users[i];
        const name = user ? `**${user.username}**` : `Unknown (<@${row.user_id}>)`;
        const medal = MEDALS[i] ?? `\`#${i + 1}\``;
        return `${medal} ${name} — ${Number(row.tokens).toLocaleString()} tokens`;
      });

      const embed = new EmbedBuilder()
        .setColor(0xfee75c) // gold
        .setTitle("🏆 Token Leaderboard — Top 10")
        .setDescription(lines.join("\n"))
        .setFooter({ text: "Keep chatting to climb the ranks!" })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (err) {
      console.error("[/leaderboard] Error:", err.message);
      await interaction.editReply(
        "⚠️ Could not load the leaderboard. Please try again."
      );
    }
  },
};
