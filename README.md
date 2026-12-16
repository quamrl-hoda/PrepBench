# PrepBench

**Learn. Practice. Prepare. Succeed.**

PrepBench is a Next.js application for structured learning. The public catalog is Category → Subject → Module → Topic → Lesson. Python, Java, SQL, and Data Structures and Algorithms ship with syllabi. Other technologies are catalog records until a syllabus is added. There is no login.

Seed MongoDB with `npm run seed` after setting `MONGODB_URI`. See [scripts/README.md](./scripts/README.md). Without a database, the site serves the same bundled catalog.

## Stack

- [Next.js](https://nextjs.org/) (App Router) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/) v4
- [shadcn/ui](https://ui.shadcn.com/) + [Lucide](https://lucide.dev/) icons
- [MongoDB](https://www.mongodb.com/) + [Mongoose](https://mongoosejs.com/) (connection utilities)

## Prerequisites

- Node.js 20+
- npm 10+
- MongoDB (local or Atlas) when you start using database code in Phase 2+

## Installation

```bash
git clone https://origin.cursor.com/git/quamrul-hoda/PrepBench.git
cd PrepBench
npm install
cp .env.example .env.local
# Edit .env.local — set MONGODB_URI when you need the database
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Run the production server |
| `npm run lint` | ESLint |
| `npm run format` | Prettier write |
| `npm run format:check` | Prettier check (CI-friendly) |

## Environment variables

See [`.env.example`](./.env.example). Copy it to `.env.local` for local development.

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | For DB | MongoDB connection string |
| `NEXT_PUBLIC_APP_URL` | No | Public site URL (default `http://localhost:3000`) |

Server-side config lives in `src/config/env.ts`. Connect with `connectToDatabase()` from `src/lib/db/mongoose.ts`.

## Project structure

```
src/
  app/              # App Router routes and global styles
  components/
    ui/             # shadcn/ui primitives
    layout/         # App shell, header, footer
    shared/         # Reusable presentational components
  config/           # Site metadata and environment helpers
  hooks/            # Client hooks (Phase 2+)
  lib/              # Utilities (incl. db/)
  models/           # Mongoose models (Phase 2+)
  services/         # Domain services (Phase 2+)
  types/            # Shared TypeScript types
  utils/            # Public utility re-exports
  validations/      # Schemas (Phase 2+)
public/             # Static assets
scripts/            # Maintenance scripts (Phase 2+)
```

## License

Private / all rights reserved unless otherwise noted by the repository owner.