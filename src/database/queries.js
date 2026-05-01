/**
 * src/database/queries.js
 * ────────────────────────
 * All database operations for the token economy.
 * Uses parameterised queries throughout to prevent SQL injection.
 */

"use strict";

const pool = require("./pool");

// ─────────────────────────────────────────────────────────────
// User helpers
// ─────────────────────────────────────────────────────────────

/**
 * Returns the token balance of a user.
 * Creates a row with 0 tokens if the user doesn't exist yet.
 *
 * @param {string} userId  Discord snowflake
 * @returns {Promise<number>}  Current token balance
 */
async function getBalance(userId) {
  const { rows } = await pool.query(
    `INSERT INTO users (user_id, tokens)
     VALUES ($1, 0)
     ON CONFLICT (user_id) DO NOTHING;

     SELECT tokens FROM users WHERE user_id = $1;`,
    [userId]
  );

  // Handle the case where the INSERT ran (no SELECT rows yet)
  // by running a second SELECT in a cleaner two-step approach:
  const result = await pool.query(
    `INSERT INTO users (user_id, tokens)
     VALUES ($1, 0)
     ON CONFLICT (user_id) DO UPDATE SET user_id = EXCLUDED.user_id
     RETURNING tokens;`,
    [userId]
  );

  return result.rows[0].tokens;
}

/**
 * Adds `amount` tokens to a user (upserts the row if needed).
 *
 * @param {string} userId
 * @param {number} amount  Positive integer
 * @returns {Promise<number>}  New balance
 */
async function addTokens(userId, amount) {
  const { rows } = await pool.query(
    `INSERT INTO users (user_id, tokens)
     VALUES ($1, $2)
     ON CONFLICT (user_id) DO UPDATE
       SET tokens = users.tokens + EXCLUDED.tokens
     RETURNING tokens;`,
    [userId, amount]
  );
  return rows[0].tokens;
}

/**
 * Removes up to `amount` tokens from a user (floors at 0).
 *
 * @param {string} userId
 * @param {number} amount  Positive integer
 * @returns {Promise<number>}  New balance
 */
async function removeTokens(userId, amount) {
  const { rows } = await pool.query(
    `INSERT INTO users (user_id, tokens)
     VALUES ($1, 0)
     ON CONFLICT (user_id) DO UPDATE
       SET tokens = GREATEST(0, users.tokens - $2)
     RETURNING tokens;`,
    [userId, amount]
  );
  return rows[0].tokens;
}

/**
 * Returns the top 10 users sorted by token count (descending).
 *
 * @returns {Promise<Array<{ user_id: string, tokens: number }>>}
 */
async function getLeaderboard() {
  const { rows } = await pool.query(
    `SELECT user_id, tokens
     FROM users
     ORDER BY tokens DESC
     LIMIT 10;`
  );
  return rows;
}

module.exports = { getBalance, addTokens, removeTokens, getLeaderboard };
