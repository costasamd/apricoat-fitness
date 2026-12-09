# Apricot Fitness Center

## Project description

Apricot Fitness Center is an all-in-one web platform offering professional coaching, custom fitness plans, and an online store for authentic gym gear. Our goal is to help users achieve their health goals by providing top-tier guidance and reliable fitness products in a single place.

**Roles**

- **Member:** manages their profile and fitness goals, and views assigned plans.
- **Coach:** views and works with the members assigned to them.
- **Admin:** views all members, assigns coaches, edits member details and deactivates members.

## Team members

| Name | Contribution |
|---|---|
| Samuel Costa | ___ |
| Damilola Adefenwa | ___ |
| Leilany Dumlao | ___ |
| Vivian Eze | ___ |

## Tech stack

Next.js 16 (App Router, Turbopack), React, TypeScript, Tailwind CSS, Neon (serverless PostgreSQL), bcryptjs for password hashing, deployed on Vercel.

## Setup

1. Clone the repository and install dependencies:
   ```bash
   git clone ___
   cd apricoat-fitness
   npm install
   ```
2. Create a `.env.local` file in the project root:
   ```
   DATABASE_URL=your-neon-connection-string
   ```
   If the project is linked to Vercel, you can run `vercel env pull .env.local` instead.
   
4. Start the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

**Scripts**

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | Run ESLint |
| `npm run prettier` | Format files (formats the whole repo, use with care) |

**Demo accounts** (seeded data): ___ (src/lib/mock-db.ts)

## Deployment

- Platform: ___ Vercel
- Live URL: ___ https://apricoat-fitness.vercel.app/
- How it deploys: ___ (e.g. automatically on merge to `main`)
- Environment variables: `DATABASE_URL` is set in ___ Vercel project settings.

## API routes

All routes return JSON. "Auth" means a valid session cookie.

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | Public | Create a member account |
| POST | `/api/auth/login` | Public | Log in and set the session cookie |
| POST | `/api/auth/logout` | Auth | End the session |
| GET | `/api/auth/me` | Auth | Current user |
| GET | `/api/users` | Coach, admin | Members visible to the viewer (coach: assigned only, admin: all active) |
| GET | `/api/users/me` | Auth | Current user's profile and goals |
| GET | `/api/users/[id]` | Owner, assigned coach, admin | User profile and goals |
| PATCH | `/api/users/[id]` | Owner or admin | Update name, phone and goals |
| PATCH | `/api/users/[id]` with `{ "coachId": number \| null }` | Admin | Assign or unassign a coach (send `coachId` on its own) |
| DELETE | `/api/users/[id]` | Admin | Deactivate a member (soft delete) |
| GET, POST | `/api/plans` | ___ | ___ |
| GET, PATCH, DELETE | `/api/plans/[id]` | ___ | ___ |

**Status codes:** 400 invalid input, 401 not logged in, 403 not allowed, 404 not found, 500 server error.

## Known issues and opportunities

**Known issues**

- Deleting a member is a soft delete (`status = 'inactive'`). There is no reactivation UI or endpoint yet, and the member's email stays taken.
- The build logs `cookies()` prerender messages for `/api/users` and `/api/users/me`. The routes still run dynamically, so it is cosmetic.
- The database schema isn't recorded in the repo (`scripts/migrate.ts` is empty), so a fresh database can't be recreated from code.
- Members who open `/members` are redirected to `/login` rather than `/profile`.

**Opportunities**

- Reactivate deactivated members.
- Search, filter and paginate the members list.
- Automated tests for the API routes and access rules.
- Record the schema in a migration file.

## Product demo

- Live site: ___ https://apricoat-fitness.vercel.app/

  
