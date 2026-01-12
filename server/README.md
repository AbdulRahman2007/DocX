# Medcare Server

Simple Express + MongoDB backend for the Medcare frontend.

Setup

1. Copy `.env.example` to `.env` and set values (MongoDB URI, secrets).
2. From `server/` install dependencies:

```bash
npm install
```

3. Run in development:

```bash
npm run dev
```

Endpoints mirror the frontend client at `src/api.js` and are mounted under `/api`.
