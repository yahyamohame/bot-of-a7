/**
 * src/commands/balance.js
 * ────────────────────────
 * /balance — shows the caller's current token balance.
 */

"use strict";

const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../database/queries");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("balance")
    .setDescription("Check your current token balance."),

  async execute(interaction) {
    try {
      const balance = await db.getBalance(interaction.user.id);

      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle("💰 Token Balance")
        .setDescription(
          `Hey **${interaction.user.displayName}**, you have **${balance.toLocaleString()} tokens**.`
        )
        .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
        .setFooter({ text: "Keep chatting to earn more!" })
        .setTimestamp();

      await interaction.reply({ embeds: [embed], ephemeral: true });
    } catch (err) {
      console.error("[/balance] Error:", err.message);
      await interaction.reply({
        content: "⚠️ Could not fetch your balance. Please try again.",
        ephemeral: true,
      });
    }
  },
};
