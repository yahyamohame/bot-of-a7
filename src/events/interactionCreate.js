/**
 * src/events/interactionCreate.js
 * ────────────────────────────────
 * Routes every slash command interaction to the correct handler.
 * Non-command interactions (buttons, modals) are silently ignored.
 */

"use strict";

const { Events } = require("discord.js");

module.exports = {
  name: Events.InteractionCreate,
  once: false,

  async execute(interaction, client) {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);

    if (!command) {
      console.warn(`[Interactions] Unknown command: /${interaction.commandName}`);
      return interaction.reply({
        content: "❓ Unknown command.",
        ephemeral: true,
      });
    }

    try {
      await command.execute(interaction);
    } catch (err) {
      console.error(`[Interactions] Error in /${interaction.commandName}:`, err);

      const errorMsg = {
        content: "⚠️ An error occurred. Please try again later.",
        ephemeral: true,
      };

      // Reply or follow-up depending on interaction state
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(errorMsg).catch(() => {});
      } else {
        await interaction.reply(errorMsg).catch(() => {});
      }
    }
  },
};
