# J.A.R.V.I.S.
**Just A Rather Very Intelligent System**

A Jarvis-like AI assistant with a futuristic Iron Man HUD interface, powered by Claude AI.

## Features
- Holographic Iron Man HUD design with arc reactor animation
- Animated radar, particle grid background, scan lines
- Real-time streaming responses from Claude AI
- Persistent conversation memory per session
- Quick command shortcuts

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy the env file and add your Anthropic API key:
```bash
cp .env.example .env
# Edit .env and set ANTHROPIC_API_KEY
```

3. Start the server:
```bash
npm start
```

4. Open your browser at `http://localhost:3000`

## Tech Stack
- **Backend**: Node.js + Express
- **AI**: Anthropic Claude API (streaming)
- **Frontend**: Vanilla HTML/CSS/JS