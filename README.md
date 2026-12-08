# Tawasol

A full-stack social media web application built with React, TypeScript, Express 5, and MongoDB.

<!-- Screenshot placeholder -->
![Tawasol Application Screenshot](./docs/screenshot-placeholder.png)

---

## Features

- **Authentication & Sessions**: User registration (with optional avatar and cover image), login, logout, and authenticated session lookup (`GET /api/v1/user/me`).
- **Home & Explore Feeds**: Infinite-scrolling following feed (`/home`) and public explore feed (`/explore`) with hashtag extraction and trending hashtags aggregated from the last 48 hours.
- **Posts & Media**: Create, edit, and delete posts (up to 280 characters) with optional image upload and replacement via Cloudinary.
- **Comments**: Create, edit, delete, and paginate comments on individual post detail pages (`/post/:id`).
- **Likes & Bookmarks**: Optimistic like/unlike and bookmark/unbookmark toggles, plus dedicated views for liked, commented, and bookmarked posts.
- **Follow Graph & Suggestions**: Follow/unfollow users, view followers and following lists with search filtering, and get "Who to follow" recommendations (mutual connections with random fallback).
- **Notifications**: Persistent notifications for likes, comments, and follows, with mark-as-read and mark-all-as-read actions.
- **Profiles & Preferences**: User profile pages, profile editing (username, bio, avatar, cover image), and persistent light/dark mode switching.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, TanStack React Query v5, React Router v7, Lucide React |
| **Backend** | Node.js, Express 5, TypeScript, Mongoose 9 (MongoDB), Zod v4, `jsonwebtoken`, `bcryptjs`, Multer, Cloudinary, `node-cache`, `express-rate-limit` |
| **Testing** | Vitest, React Testing Library, `@testing-library/user-event`, `@testing-library/jest-dom`, MSW, Supertest, `mongodb-memory-server` |

---

## Architecture Overview

```text
full stack Twitter Clone/
├── backend/
│   ├── src/
│   │   ├── app.ts              # Express app, CORS, JSON/cookie parsing, apiLimiter, route mounts, error handler
│   │   ├── server.ts           # Connects to MongoDB and starts HTTP server on port 3000
│   │   ├── config/             # MongoDB connection & Cloudinary configuration
│   │   ├── controllers/        # Route handlers (user, post, comment, follow, like, bookmark, notification)
│   │   ├── middlewares/        # verifyToken, rateLimiter, validate, upload (Multer), GlobalError
│   │   ├── models/             # Mongoose schemas & indexes
│   │   ├── routes/             # Express v5 routers mounted under /api/v1/*
│   │   ├── schemas/            # Zod request validation schemas
│   │   ├── scripts/seeder.ts   # Sample data seeder
│   │   └── utils/              # ApiError, asyncHandler, cache, generateToken, uploadToCloudinary
│   └── tests/                  # Vitest + Supertest + MongoMemoryReplSet test suites
└── frontend/
    ├── src/
    │   ├── api/                # Fetch-based apiClient & endpoint wrappers
    │   ├── components/         # PostCard, AuthModal, NewPostModal, EditProfileModal, layout, etc.
    │   ├── context/            # AuthContext, ThemeContext, AppContext
    │   ├── hooks/              # React Query hooks & useInfiniteScrollTrigger
    │   ├── lib/                # queryClient & pagination helpers
    │   ├── pages/              # Home, Explore, Bookmarks, Notifications, Profile, FollowList, PostDetails, Settings
    │   └── test/               # MSW handlers, test server, setup, and renderWithProviders helper
    └── ...
```

---

## Technical Decisions

### 1. Offset Pagination with Client-Side De-duplication
- **Backend**: `parsePagination` in `backend/src/controllers/post.controller.ts` (and `comment.controller.ts`) clamps `page >= 1` and `1 <= limit <= 50` (default `15`), returning `pagination` metadata (`page`, `limit`, `total`, `totalPages`, `hasMore`).
- **Frontend**: `useInfiniteQuery` drives infinite feeds, `useInfiniteScrollTrigger` observes the item 3 positions from the end via `IntersectionObserver`, and `flattenUniqueById` in `frontend/src/lib/pagination.ts` de-duplicates items by `_id` so new posts shifting offsets do not render duplicate cards.

### 2. Three-Tier Rate Limiting
Implemented with `express-rate-limit` in `backend/src/middlewares/rateLimiter.ts` using IETF `draft-8` `RateLimit` headers and IPv6-safe `ipKeyGenerator`:
- `apiLimiter`: `200` requests / `15` minutes per IP on `/api/v1` (mounted after `cors()`).
- `authLimiter`: `10` requests / `15` minutes per IP on `POST /register` and `POST /login` (before Multer).
- `writeLimiter`: `30` requests / `1` minute keyed by `user:<id>` (falling back to IP) on mutating routes after `verifyToken`.
- All three skip automatically when `NODE_ENV === "test"`.

### 3. MongoDB Transactions
Multi-document mutations (like/unlike in `like.controller.ts`, follow/unfollow in `follow.controll.ts`, and comment create/delete in `comment.controller.ts`) use Mongoose `startSession()` / `startTransaction()` so relationship records, denormalized counters (`likesCount`, `followersCount`, `followingCount`, `commentsCount`), and notifications commit or abort together. *(Requires a MongoDB replica set, including `MongoMemoryReplSet` in tests.)*

### 4. JWT in `httpOnly` Cookies
On login/register, `sendTokenInCookie` signs a 15-day JWT (`{ id: userId }`) with `SECRET_KEY` and stores it in an `httpOnly`, `sameSite: "strict"` cookie named `jwt` (`secure: true` in production). The frontend sends `credentials: "include"` on all `fetch` calls, and `verifyToken` reads `req.cookies?.jwt` (with an `Authorization: Bearer` fallback).

### 5. React Query State & Error Handling
TanStack React Query manages server state in `frontend/src/lib/queryClient.ts` (`staleTime: 60s`, `gcTime: 10m`, `refetchOnWindowFocus: true`). Its `retry` callback skips retries for `CustomApiError` `4xx` responses (including `429` rate-limit errors) so rate-limited clients do not amplify traffic, while retrying transient `5xx`/network errors once.

---

## Getting Started

### Prerequisites
- Node.js `v20+` (tested with `v22.12.0`)
- MongoDB instance running as a **replica set** (required for transactions)
- A Cloudinary account for image uploads

### 1. Backend Setup
```bash
cd backend
npm install
# Create backend/.env using the Environment Variables table below
npm run dev
```
The API server starts on `http://localhost:3000`.

*(Optional)* Seed sample data:
```bash
npm run seed
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The Vite dev server starts on `http://localhost:5173` (configured in backend CORS).

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_CONNETION_STRING` | Yes | MongoDB connection URI (note exact variable spelling used in `config/db.ts` and `scripts/seeder.ts`) |
| `SECRET_KEY` | Yes | Secret key used to sign and verify JWT tokens |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name for image uploads |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret |
| `NODE_ENV` | No | `development` (returns stack traces in `GlobalError`), `production` (sets `secure` cookie flag), or `test` (skips app rate limiters) |

### Frontend (`frontend/.env`)
| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | No | Backend API base URL (defaults to `http://localhost:3000/api/v1` when empty or unset) |

---

## Running Tests

### Frontend (Vitest + React Testing Library + MSW)
```bash
npm --prefix frontend test
npm --prefix frontend run test:watch
npm --prefix frontend run test:coverage
```

### Backend (Vitest + Supertest + `MongoMemoryReplSet`)
```bash
npm --prefix backend test
npm --prefix backend run test:watch
npm --prefix backend run test:coverage
```
*(Note: The first backend test run downloads and caches the MongoDB binary for `mongodb-memory-server` unless `MONGOMS_SYSTEM_BINARY` is set.)*

---

## API Overview

All routes are mounted under `/api/v1`. Protected routes require a valid `jwt` cookie or `Bearer` token (`verifyToken`).

| Prefix | Method & Path | Auth | Description |
| --- | --- | --- | --- |
| `/user` | `POST /register` | Public (`authLimiter`) | Register a new user with optional `image` / `coverImage` |
| `/user` | `POST /login` | Public (`authLimiter`) | Authenticate user and set `jwt` cookie |
| `/user` | `POST /logout` | Public | Clear `jwt` cookie |
| `/user` | `GET /me` | Protected | Get authenticated user profile |
| `/user` | `PUT /profile` | Protected (`writeLimiter`) | Update username, bio, avatar, or cover image |
| `/user` | `GET /followSuggestions` | Protected | Get recommended users to follow |
| `/user` | `GET /:id` | Protected | Get user profile by ID |
| `/post` | `POST /create` | Protected (`writeLimiter`) | Create post with optional image |
| `/post` | `GET /home` | Protected | Paginated feed of followed users |
| `/post` | `GET /explore` | Protected | Cached paginated public explore feed |
| `/post` | `GET /trends` | Protected | Top 5 trending hashtags (last 48 hours) |
| `/post` | `GET /liked`, `/commented`, `/bookmarked`, `/all` | Protected | Paginated user interaction feeds and all posts |
| `/post` | `GET /single/:id`, `GET /{/:id}` | Protected | Single post details or user posts |
| `/post` | `GET /:id`, `PUT /:id`, `DELETE /:id` | Protected (`writeLimiter` on `PUT`/`DELETE`) | Read, edit, or delete a post |
| `/comment` | `POST /create` | Protected (`writeLimiter`) | Create comment on a post |
| `/comment` | `GET /:id`, `PUT /:id`, `DELETE /:id` | Protected (`writeLimiter` on `PUT`/`DELETE`) | List, edit, or delete comments |
| `/like` | `POST /:id`, `DELETE /:id` | Protected (`writeLimiter`) | Like or unlike a post |
| `/bookmark` | `POST /:id`, `DELETE /:id` | Protected (`writeLimiter`) | Bookmark or remove bookmark on a post |
| `/follow` | `GET /followers`, `GET /following` | Protected | List current user's followers or following |
| `/follow` | `POST /:id`, `DELETE /:id` | Protected (`writeLimiter`) | Follow or unfollow a user |
| `/notification` | `GET /` | Protected | Fetch user notifications |
| `/notification` | `PUT /read-all`, `PUT /:id` | Protected (`writeLimiter`) | Mark all or one notification as read |

---

## Future Improvements

- Move from offset (`skip`/`limit`) pagination to cursor-based pagination for stable scrolling on high-velocity feeds.
- Back `express-rate-limit` and `node-cache` with Redis when scaling across multiple backend instances.
- Add real-time notification delivery via WebSockets or Server-Sent Events (SSE).
- Add explicit `Retry-After` UI feedback when the client receives HTTP `429`.
