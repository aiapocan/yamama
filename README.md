# Ya Mama 🤖💬

**An Arabic-first family chat app powered by Anthropic Claude.**

Ya Mama gives families warm, multi-character AI conversations in Arabic — built mobile-first with Expo and React Native, backed by a small Express API that streams responses from Claude.

> Built by [@aiapocan](https://github.com/aiapocan) — a side project in AI-native, Arabic-first product design.

---

## Why this project

Most AI chat apps are English-first and feel impersonal. Ya Mama is built around three ideas:

- **Arabic-first UX** — fonts, RTL layout, and character voices designed for Arabic speakers from day one (not bolted on).
- **Multi-character chat** — different AI personas with their own tone, memory, and conversation style.
- **Family-safe** — built so parents and kids can both use it without surprises.

---

## Tech stack

**Mobile (`/yamama`)**
- Expo SDK 54  ·  React Native 0.81  ·  React 19
- Expo Router (file-based navigation)
- Zustand for state
- TypeScript
- Cairo (Arabic Google Font) for typography
- Expo modules: AV, Speech, Haptics, Image Picker, Linear Gradient, Blur

**Backend (`/server`)**
- Node.js + Express + TypeScript
- Anthropic SDK (`@anthropic-ai/sdk`) for Claude streaming
- OpenAI Whisper-style transcription (optional)
- Streaming responses over HTTP
- ts-node-dev for local development

---

## Project shape

```
yamama-app/
├── yamama/         Expo Router app — onboarding, chats, memories, settings, paywall
└── server/         Express API — /api/chat (streaming), /api/transcribe
```

---

## Local development

### Backend

1. Copy `server/.env.example` → `server/.env`
2. Set `ANTHROPIC_API_KEY` (required) and `OPENAI_API_KEY` (optional, for audio transcription)
3. Start the API:

```bash
cd server
npm install
npm run dev
```

Server runs on `http://localhost:3001`.

### Mobile app

```bash
cd yamama
npm install
EXPO_PUBLIC_API_URL=http://localhost:3001 npm start
```

Without `EXPO_PUBLIC_API_URL`:
- Web uses the current browser hostname on port 3001
- Native dev builds infer the Metro host on port 3001

---

## Current status

- ✅ Streaming chat wired through `/api/chat`
- ✅ `/api/transcribe` supports text normalization and audio transcription when `OPENAI_API_KEY` is set
- ✅ Local persistence for notification settings
- 🚧 Premium purchase flow (currently simulated — payment provider integration in progress)
- 🚧 Cloud sync for chat memories
- 🚧 Voice mode with character-specific TTS

---

## What I learned building this

- **Streaming SSE through React Native** — handling chunked responses on iOS/Android while keeping the UI smooth.
- **Arabic typography in Expo** — getting Cairo to render correctly RTL across all screens, including mixed-direction text.
- **Cost-aware prompt design** — system prompts tuned for short, warm replies that don't burn tokens.
- **Side-project scope discipline** — shipping a v1 in weeks instead of months by ruthlessly cutting features.

---

## License

Personal project, all rights reserved. Ping me if you want to discuss the implementation.

---

*Built in Istanbul. Maintained between deep dives into n8n automation and customer-service AI.*
