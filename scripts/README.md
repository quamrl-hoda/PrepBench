# Curriculum scripts

Phase 4 stores categories, subjects, modules, topics, and lessons in MongoDB. The same records ship in `src/data/curriculum` so the site can render when `MONGODB_URI` is not set. A configured database with at least one published subject replaces that bundled catalog.

## Setup

```bash
cp .env.example .env.local
# Set MONGODB_URI, for example mongodb://127.0.0.1:27017/prepbench
```

The seed scripts read `.env.local` without printing the connection string.

## Commands

| Command                   | What it upserts                                                                                                                        |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run seed:categories` | The nine technology categories                                                                                                         |
| `npm run seed:subjects`   | Categories and every subject record, without syllabi                                                                                   |
| `npm run seed:python`     | Python subject, modules, topics, and lessons                                                                                           |
| `npm run seed:java`       | Java curriculum                                                                                                                        |
| `npm run seed:sql`        | SQL curriculum                                                                                                                         |
| `npm run seed:dsa`        | Data Structures and Algorithms curriculum                                                                                              |
| `npm run seed`            | Categories, all subject records, and the four syllabi                                                                                  |
| `npm run seed:practice`   | Exercises, test cases, questions, and quizzes. Seed the four syllabi first so subject and topic ids exist.                             |
| `npm run seed:interview`  | Interview categories, questions, and roles. Seed subjects first so a question can store a subject id. HR questions have no subject id. |
| `npm run seed:roadmaps`   | Published career roadmaps, including stages and project briefs. Re-running updates the same slug.                                      |

Re-running a command updates rows with the same slug. It does not delete rows you added by hand.

Python, Java, SQL, and Data Structures and Algorithms have modules, topics, and a lesson for every published topic. Foundational topics in `src/data/curriculum/lessons` are full lessons: theory, code, expected output, mistakes, revision notes, and study questions. Later topics in those subjects stay concise. They are real lessons, and they do not claim a full walkthrough. The other subject records are catalog entries only. They are not complete courses.

`npm run seed`, and the per-subject seed commands, upsert those lessons with the syllabus. Re-running a command updates the same topic slug, including a lesson that grew from concise to full.

## Staff admin

The site does not create an admin when it starts, and it does not read `ADMIN_EMAIL` or `ADMIN_PASSWORD`. Run this once against the same `MONGODB_URI` the site uses:

```bash
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='temporary-password' npm run admin:create
```

The command stops if any admin already exists. The password is temporary. The first sign-in at `/admin/login` asks for a new one before the staff home, users, or settings open.

To replace a lost password without creating another account:

```bash
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='another-temporary-password' npm run admin:recover
```

Recovery signs that account out and requires a password change. It does not print the password. A super admin adds content editors from `/admin/users` after their own password has been changed. There is no public registration page.

## Checks

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

## Completion checklist

- [x] Category, subject, module, topic, and lesson models
- [x] MongoDB connection helper and indexes
- [x] Category seed data and 50+ subject entries
- [x] Python, Java, SQL, and DSA curricula
- [x] Explore, category, and subject overview pages
- [x] Syllabus sidebar and topic routes
- [x] Search, category filter, difficulty filter, pagination
- [x] Public read APIs with Zod validation
- [x] Draft records stay out of public queries
- [x] Loading, empty, and not-found states
