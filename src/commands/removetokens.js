/**
 * src/commands/removetokens.js
 * ────────────────────────────
 * /removetokens @user <amount> — Admin only.
 * Removes tokens from a user (floors at 0, never goes negative).
 */

"use strict";

const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../database/queries");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("removetokens")
    .setDescription("(Admin) Remove tokens from a user.")
    .addUserOption((o) =>
      o.setName("user").setDescription("Target user.").setRequired(true)
    )
    .addIntegerOption((o) =>
      o
        .setName("amount")
        .setDescription("Tokens to remove (positive number).")
        .setMinValue(1)
        .setRequired(true)
    ),

  async execute(interaction) {
    // ── Admin gate ────────────────────────────────────────────
    // process.env.ADMIN_ROLE_ID is referenced here for Railway's
    // Suggested Variables detection.
    const adminRoleId = process.env.ADMIN_ROLE_ID;

    if (!interaction.member.roles.cache.has(adminRoleId)) {
      return interaction.reply({
        content: "❌ You don't have permission to use this command.",
        ephemeral: true,
      });
    }

    const target = interaction.options.getUser("user");
    const amount = interaction.options.getInteger("amount");

    if (target.bot) {
      return interaction.reply({
        content: "❌ You cannot remove tokens from a bot.",
        ephemeral: true,
      });
    }

    try {
      const oldBalance = await db.getBalance(target.id);
      const newBalance = await db.removeTokens(target.id, amount);
      const actualRemoved = oldBalance - newBalance;

      const embed = new EmbedBuilder()
        .setColor(0xed4245) // red
        .setTitle("🔻 Tokens Removed")
        .addFields(
          { name: "User", value: `<@${target.id}>`, inline: true },
          { name: "Removed", value: `-${actualRemoved.toLocaleString()}`, inline: true },
          { name: "New Balance", value: `${newBalance.toLocaleString()} tokens`, inline: true }
        )
        .setFooter({ text: `Admin action by ${interaction.user.tag}` })
        .setTimestamp();

      await interaction.reply({ embeds: [embed] });
    } catch (err) {
      console.error("[/removetokens] Error:", err.message);
      await interaction.reply({
        content: "⚠️ Database error. Please try again.",
        ephemeral: true,
      });
    }
  },
};
