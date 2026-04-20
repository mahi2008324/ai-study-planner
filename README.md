# AI Study Planner & Smart Revision System

A React + Vite learning workspace built for college students and self-learners.

## Features

- Firebase authentication with signup, login and logout
- Protected dashboard and route guard
- Intelligent study plan generation based on subjects, topics, deadlines and daily hours
- Spaced repetition revision scheduling (1-day, 3-day, 7-day review)
- Full task CRUD with completion tracking
- Notes and flashcards module for memory retention
- Progress analytics with weekly charts and subject progress summaries
- Dark/light mode toggle and responsive layout

## Setup

1. Copy environment variables:

   ```bash
   cp .env.example .env
   ```

2. Add your Firebase configuration values in `.env`.

3. Restart the development server after creating `.env`:

   ```bash
   npm run dev
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Run the app locally:

   ```bash
   npm run dev
   ```

## Firebase configuration

Set these values in your `.env` file:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

## App structure

- `src/components` — reusable UI elements like navigation, loader, protected route wrapper
- `src/context` — authentication state and Firebase auth helpers
- `src/hooks` — study plan generation logic with memoization
- `src/pages` — feature screens for dashboard, planner, tasks, notes, and revision
- `src/services` — Firebase Auth and Firestore integration

## Deployment

The project is ready to deploy to Vercel, Netlify, or any static hosting service supporting Vite.

```bash
npm run build
```

## Notes

- The current Firebase config uses Vite environment variables.
- Replace placeholders in `.env` with your Firebase app values.
- The app uses Tailwind CSS for responsive styling and modern UI.
