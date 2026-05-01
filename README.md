# 🤖 Discord Token Bot

A production-ready Discord bot with a **PostgreSQL-backed token economy**. Users earn tokens by chatting; admins manage balances via slash commands. Built for instant one-click deployment on **Railway**.

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template)

---

## ✨ Features

| Feature | Details |
|---|---|
| 💬 Auto token earning | Users earn tokens per message with anti-spam cooldown |
| 💰 `/balance` | Check your private token balance |
| 🏆 `/leaderboard` | Top 10 token holders |
| ➕ `/addtokens @user amount` | Admin: award tokens |
| ➖ `/removetokens @user amount` | Admin: deduct tokens (floors at 0) |
| 🔒 Role-gated admin commands | Controlled by `ADMIN_ROLE_ID` |
| 🐘 PostgreSQL | Persistent, production-grade storage |
| 🚀 Railway-ready | Health-check server + auto-detected env vars |

---

## 📁 Project Structure

```
discord-token-bot/
├── src/
│   ├── index.js                    ← Entry point & boot sequence
│   ├── server.js                   ← Express health-check (Railway)
│   ├── commands/
│   │   ├── balance.js              ← /balance
│   │   ├── addtokens.js            ← /addtokens  (admin)
│   │   ├── removetokens.js         ← /removetokens (admin)
│   │   └── leaderboard.js          ← /leaderboard
│   ├── events/
│   │   ├── ready.js                ← Startup log + activity status
│   │   ├── interactionCreate.js    ← Slash command router
│   │   └── messageCreate.js        ← Token award + cooldown
│   ├── handlers/
│   │   ├── commandHandler.js       ← Auto-loads commands/
│   │   └── eventHandler.js         ← Auto-loads events/
│   ├── database/
│   │   ├── pool.js                 ← pg connection pool
│   │   ├── migrate.js              ← Schema creation (auto-run)
│   │   └── queries.js              ← All SQL operations
│   └── scripts/
│       └── deploy-commands.js      ← Register slash commands
├── .env.example                    ← Environment variable template
├── .gitignore
├── Dockerfile
├── docker-compose.yml              ← Local dev with Postgres
├── package.json
└── README.md
```

---

## 🚀 Railway Deployment (Recommended)

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/discord-token-bot.git
git push -u origin main
```

### Step 2 — Create Railway Project

1. Go to [railway.app](https://railway.app) → **New Project**
2. Choose **Deploy from GitHub repo** → select your repository
3. Railway auto-detects the `Dockerfile` ✅

### Step 3 — Add PostgreSQL

1. In your Railway project → **+ New** → **Database** → **PostgreSQL**
2. Railway automatically injects `DATABASE_URL` into your service ✅

### Step 4 — Set Environment Variables

In your Railway service → **Variables** tab, add:

| Variable | Value |
|---|---|
| `DISCORD_TOKEN` | Your bot token |
| `CLIENT_ID` | Your application ID |
| `GUILD_ID` | Your server ID (for dev; remove for global) |
| `ADMIN_ROLE_ID` | Admin role ID |
| `NODE_ENV` | `production` |
| `TOKENS_PER_MESSAGE` | `10` |
| `TOKEN_COOLDOWN_SECONDS` | `60` |

> `DATABASE_URL` and `PORT` are injected by Railway automatically.

### Step 5 — Register Slash Commands

Run locally (once) before or after deploying:

```bash
node src/scripts/deploy-commands.js
```

---

## 💻 Local Development

### Prerequisites
- Node.js ≥ 18
- Docker & Docker Compose (for local PostgreSQL)

### Setup

```bash
# 1. Clone and install
git clone https://github.com/your-username/discord-token-bot.git
cd discord-token-bot
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your values

# 3. Start PostgreSQL locally
docker-compose up postgres -d

# 4. Register slash commands
node src/scripts/deploy-commands.js

# 5. Start the bot
npm run dev
```

### Or run everything with Docker

```bash
docker-compose up -d        # starts bot + postgres
docker-compose logs -f bot  # stream logs
docker-compose down         # stop everything
```

---

## ⚙️ Environment Variables Reference

| Variable | Required | Default | Description |
|---|---|---|---|
| `DISCORD_TOKEN` | ✅ | — | Bot token from Discord Developer Portal |
| `CLIENT_ID` | ✅ | — | Application (client) ID |
| `GUILD_ID` | ❌ | — | Guild for command registration (dev mode) |
| `ADMIN_ROLE_ID` | ✅ | — | Role ID allowed to use admin commands |
| `DATABASE_URL` | ✅ | — | PostgreSQL connection string |
| `NODE_ENV` | ❌ | `development` | Set to `production` on Railway |
| `PORT` | ❌ | `3000` | HTTP health-check port (Railway injects this) |
| `TOKENS_PER_MESSAGE` | ❌ | `10` | Tokens earned per eligible message |
| `TOKEN_COOLDOWN_SECONDS` | ❌ | `60` | Seconds between token awards |

---

## 🗄️ Database Schema

```sql
CREATE TABLE users (
  id         SERIAL       PRIMARY KEY,
  user_id    VARCHAR(20)  NOT NULL UNIQUE,  -- Discord snowflake
  tokens     INTEGER      NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
```

The schema is created automatically on startup — no manual migration step needed.

---

## 🛠️ Adding New Commands

1. Create `src/commands/mycommand.js` exporting `{ data, execute }`
2. Run `node src/scripts/deploy-commands.js` to register it with Discord
3. The command handler auto-discovers it on next bot start

---

## ❗ Discord Setup Checklist

- [ ] Create application at [discord.com/developers](https://discord.com/developers/applications)
- [ ] Add a bot user and copy the **Bot Token**
- [ ] Enable **Message Content Intent** (Bot → Privileged Gateway Intents)
- [ ] Invite bot with scopes: `bot` + `applications.commands`, permission: `Send Messages`
- [ ] Copy your **Application ID** → `CLIENT_ID`
- [ ] Copy your **Server ID** → `GUILD_ID`
- [ ] Copy an admin **Role ID** → `ADMIN_ROLE_ID`

---

## 📄 License

MIT — use this freely as a template for your own projects.
