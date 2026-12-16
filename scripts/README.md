# Curriculum scripts

Phase 4 stores categories, subjects, modules, topics, and lessons in MongoDB. The same records ship in `src/data/curriculum` so the site can render when `MONGODB_URI` is not set. A configured database with at least one published subject replaces that bundled catalog.

## Setup

```bash
cp .env.example .env.local
# Set MONGODB_URI, for example mongodb://127.0.0.1:27017/prepbench
```

The seed scripts read `.env.local` without printing the connection string.

## Commands

| Command | What it upserts |
| --- | --- |
| `npm run seed:categories` | The nine technology categories |
| `npm run seed:subjects` | Categories and every subject record, without syllabi |
| `npm run seed:python` | Python subject, modules, topics, and lessons |
| `npm run seed:java` | Java curriculum |
| `npm run seed:sql` | SQL curriculum |
| `npm run seed:dsa` | Data Structures and Algorithms curriculum |
| `npm run seed` | Categories, all subject records, and the four syllabi |

Re-running a command updates rows with the same slug. It does not delete rows you added by hand.

Python, Java, SQL, and Data Structures and Algorithms have modules and topics. The other subject records are catalog entries only. They are not complete courses.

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
