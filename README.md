# Timosha Learning

- `lms-system/frontend/` hosts the Next.js site, LMS and Game Playlist.
- `lms-system/backend/` hosts the NestJS API and Prisma migrations.
- `games/count-saga/` contains the game, assets and engine tests. The frontend copies the static files into its public output before build and development.

Run `npm run setup` and `npm run dev` to start the frontend and the local development database. Run `npm test` for backend integration tests and `npm run test:games` for the Count Saga engine tests.

The Vercel frontend and backend use `lms-system/frontend` and `lms-system/backend` as their root directories. Enable access to repository files outside the frontend root so its build can copy the game. Keep database secrets in the backend environment.

Count Saga is available at `/games/count-saga`. Guests save on this device. Students sign in with their Timosha account to sync personal progress. The game save is separate from LMS grades.

? 2026 Timosha Learning. All Rights Reserved.
