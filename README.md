# Ya Mama 🤖💬

**An Arabic-first AI family chat app powered by Anthropic Claude.**

Multi-character AI conversations in Arabic — built mobile-first with Expo and React Native, backed by an Express API that streams responses from Claude in real time.

---

## What makes this different

Most AI chat apps are English-first and feel generic. Ya Mama is built around three principles:

- **Arabic-first UX** — RTL layout, Cairo Arabic typography, and character voices designed for Arabic speakers from day one
- **Multi-character agents** — distinct AI personas with their own tone, response style, and conversational behavior
- **Family-safe by design** — built for parents and kids to use together without friction

---

## Tech stack

**Mobile**
- Expo SDK 54 · React Native 0.81 · React 19
- Expo Router (file-based navigation)
- Zustand (state management)
- TypeScript
- Cairo Google Font (Arabic typography)
- Expo modules: AV, Speech, Haptics, Image Picker, Linear Gradient, Blur

**Backend**
- Node.js + Express + TypeScript
- Anthropic SDK (`@anthropic-ai/sdk`) — streaming responses via SSE
- Optional: OpenAI Whisper for audio transcription
- ts-node-dev for local development

---

## Architecture

```
yamama-app/
├── yamama/    Expo Router app — onboarding, chats, memories, settings, paywall
└── server/    Express API — /api/chat (streaming), /api/transcribe
```

---

## Local setup

### Backend

```bash
cd server
cp .env.example .env      # set ANTHROPIC_API_KEY (required), OPENAI_API_KEY (optional)
npm install
npm run dev               # runs on http://localhost:3001
```

### Mobile

```bash
cd yamama
npm install
EXPO_PUBLIC_API_URL=http://localhost:3001 npm start
```

---

## Status

| Feature | Status |
|---------|--------|
| Streaming chat via `/api/chat` | ✅ Shipped |
| Audio transcription via `/api/transcribe` | ✅ Shipped |
| Local notification preferences | ✅ Shipped |
| Premium paywall flow | 🚧 In progress |
| Cloud sync for chat memories | 🚧 In progress |
| Character-specific TTS voice mode | 🚧 In progress |

---

## What I learned building this

- **Streaming SSE on React Native** — handling chunked HTTP responses smoothly on iOS and Android
- **Arabic typography in Expo** — Cairo font rendering correctly RTL across all screens including mixed-direction text
- **Cost-aware prompt design** — system prompts tuned for short, warm replies without burning tokens
- **Agentic character design** — giving each AI persona distinct behavior through prompt architecture rather than fine-tuning

---

## License

Personal project, all rights reserved.
