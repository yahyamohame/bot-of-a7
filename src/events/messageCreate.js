/**
 * src/events/messageCreate.js
 * ────────────────────────────
 * Awards tokens to users for sending messages.
 *
 * Anti-spam rules:
 *  • Bots are ignored.
 *  • DMs are ignored (guild-only feature).
 *  • Each user has a per-process in-memory cooldown.
 *    TOKEN_COOLDOWN_SECONDS controls the gap between awards.
 *  • Slash-command messages are ignored.
 *
 * The cooldown map lives in memory — it resets on restart, which
 * is acceptable since cooldowns are short relative to deploy gaps.
 */

"use strict";

const { Events } = require("discord.js");
const db = require("../database/queries");

// In-memory cooldown store: userId → Date.now() of last award
const cooldowns = new Map();

module.exports = {
  name: Events.MessageCreate,
  once: false,

  async execute(message) {
    // ── Guard clauses ─────────────────────────────────────────
    if (message.author.bot) return;
    if (!message.guild) return; // ignore DMs
    if (message.content.startsWith("/")) return; // ignore slash triggers

    // ── Cooldown check ────────────────────────────────────────
    // process.env.TOKEN_COOLDOWN_SECONDS is referenced here so
    // Railway registers it as a Suggested Variable.
    const cooldownMs =
      parseInt(process.env.TOKEN_COOLDOWN_SECONDS || "60", 10) * 1000;

    const lastAward = cooldowns.get(message.author.id) ?? 0;
    const now = Date.now();

    if (now - lastAward < cooldownMs) return; // still on cooldown

    // ── Award tokens ──────────────────────────────────────────
    // process.env.TOKENS_PER_MESSAGE is referenced here so
    // Railway registers it as a Suggested Variable.
    const tokensPerMessage = parseInt(
      process.env.TOKENS_PER_MESSAGE || "10",
      10
    );

    cooldowns.set(message.author.id, now);

    try {
      await db.addTokens(message.author.id, tokensPerMessage);
      // Uncomment for verbose logging:
      // console.log(`[Tokens] +${tokensPerMessage} → ${message.author.tag}`);
    } catch (err) {
      console.error("[messageCreate] Failed to award tokens:", err.message);
    }
  },
};
