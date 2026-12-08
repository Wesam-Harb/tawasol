# Tawasol Backend

Express 5 + TypeScript + MongoDB REST API for the Tawasol social media application.

For full project documentation, technical decisions, and API endpoints, see the [root README](../README.md).

> **Note:** Multi-document transactions (likes, follows, comments) require a MongoDB **replica set** (`MongoMemoryReplSet` is used automatically in tests).

## Scripts

| Script | Command | Description |
| --- | --- | --- |
| `dev` | `npm run dev` | Start development server with `tsx watch` |
| `build` | `npm run build` | Compile TypeScript (`tsc`) to `dist/` |
| `start` | `npm start` | Run compiled production server (`dist/server.js`) |
| `seed` | `npm run seed` | Seed sample data via `src/scripts/seeder.ts` |
| `test` | `npm test` | Run Vitest test suite |
| `test:watch` | `npm run test:watch` | Run Vitest in watch mode |
| `test:coverage` | `npm run test:coverage` | Run Vitest with coverage report |

## Environment Variables

Copy `.env.example` to `.env` and fill in your values. See [Environment Variables](../README.md#environment-variables) in the root README for details.

## `backend/src` Structure

```text
src/
├── app.ts            # Express app setup, middleware, and route mounts
├── server.ts         # Database connection and HTTP listener
├── config/           # MongoDB and Cloudinary configuration
├── controllers/      # Request handlers
├── middlewares/      # Auth, rate limiting, validation, uploads, error handling
├── models/           # Mongoose schemas and indexes
├── routes/           # Express v5 routers
├── schemas/          # Zod validation schemas
├── scripts/          # Database seeder
└── utils/            # Error, async handler, cache, JWT, and upload helpers
```
