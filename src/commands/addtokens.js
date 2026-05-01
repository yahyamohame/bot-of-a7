/**
 * src/commands/addtokens.js
 * ─────────────────────────
 * /addtokens @user <amount> — Admin only.
 * Adds tokens to any user. Gated behind ADMIN_ROLE_ID.
 */

"use strict";

const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../database/queries");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("addtokens")
    .setDescription("(Admin) Add tokens to a user.")
    .addUserOption((o) =>
      o.setName("user").setDescription("Target user.").setRequired(true)
    )
    .addIntegerOption((o) =>
      o
        .setName("amount")
        .setDescription("Tokens to add (positive number).")
        .setMinValue(1)
        .setRequired(true)
    ),

  async execute(interaction) {
    // ── Admin gate ────────────────────────────────────────────
    // process.env.ADMIN_ROLE_ID is read here so Railway registers
    // it as a Suggested Variable.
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
        content: "❌ You cannot add tokens to a bot.",
        ephemeral: true,
      });
    }

    try {
      const newBalance = await db.addTokens(target.id, amount);

      const embed = new EmbedBuilder()
        .setColor(0x57f287) // green
        .setTitle("✅ Tokens Added")
        .addFields(
          { name: "Recipient", value: `<@${target.id}>`, inline: true },
          { name: "Added", value: `+${amount.toLocaleString()}`, inline: true },
          { name: "New Balance", value: `${newBalance.toLocaleString()} tokens`, inline: true }
        )
        .setFooter({ text: `Admin action by ${interaction.user.tag}` })
        .setTimestamp();

      await interaction.reply({ embeds: [embed] });
    } catch (err) {
      console.error("[/addtokens] Error:", err.message);
      await interaction.reply({
        content: "⚠️ Database error. Please try again.",
        ephemeral: true,
      });
    }
  },
};
