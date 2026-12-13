# Snack Quest

A lightweight Node.js + Express web app for choosing snacks across **Sweet**, **Savory**, and **Drinks** with category counts, locally saved snack photos, and a **Surprise me** spotlight picker.

## Features

- **9 curated items** (3 Sweet, 3 Savory, 3 Drinks) with deep-frozen immutable data (`Object.freeze`)
- **`GET /get` endpoint** returning JSON `{ items, counts, activeCategory }` (supports optional `?category=`, returns `400` on invalid category, `405` on non-`GET` methods)
- **Plain HTML/CSS/JS frontend** with a warm cream-and-orange palette and responsive rounded cards
- **Interactive filters & Surprise me**: live category counts, URL `?filter=` persistence across reloads, active-filter random spotlight without immediate repeats, graceful image fallback, and error banner with retry
- **Zero database, zero login, zero runtime AI API calls**

## Quick Start

```bash
npm install
npm test
npm start
```

Open `http://localhost:3000` in your browser.

## Docker

```bash
docker compose up --build
```

Or build and run directly with Docker:

```bash
docker build -t snack-quest .
docker run --rm -p 3000:3000 snack-quest
```

