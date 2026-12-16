import type { Difficulty } from "@/types/curriculum";
import { flattenSyllabus, type ModuleSeed, type TopicSeed } from "@/data/curriculum/flatten";

function topic(
  slug: string,
  title: string,
  minutes: number,
  difficulty: Difficulty,
  description: string,
  objectives: string[],
  introduction: string,
  theoryHeading: string,
  theoryBody: string,
  code: { title: string; code: string; explanation: string } | null,
  exampleTitle: string,
  exampleBody: string,
  takeaways: string[],
): TopicSeed {
  return {
    slug,
    title,
    description,
    difficulty,
    estimatedMinutes: minutes,
    learningObjectives: objectives,
    lesson: {
      introduction,
      theorySections: [{ heading: theoryHeading, body: theoryBody }],
      codeExamples: code
        ? [{ title: code.title, language: "sql", code: code.code, explanation: code.explanation }]
        : [],
      realWorldExamples: [{ title: exampleTitle, body: exampleBody }],
      keyTakeaways: takeaways,
      commonMistakes: [],
      bestPractices: [],
      revision: null,
      questions: [],
      depth: "concise",
    },
  };
}

const modules: ModuleSeed[] = [
  {
    title: "Relational Foundations",
    slug: "relational-foundations",
    description: "Tables, keys, and the statements that change rows.",
    learningObjectives: ["Read a table", "Identify a key", "Insert and update a row"],
    topics: [
      topic("tables-rows-and-keys", "Tables, Rows, and Keys", 16, "beginner", "A table is a set of rows with a fixed set of columns. A key identifies a row.", ["Name a row and a column", "Explain a primary key", "See why a duplicate key is rejected"], "Each column has a type. Each row is one fact, such as one student. A primary key is a column or set of columns that is unique and not null. The database rejects a second row with the same key.", "Identity", "A surrogate key such as an integer id is common because names change and are not unique. A natural key such as an email can work when the business really treats it as identity.", null, "A student table", "Two students can share a name. They cannot share a primary key, so the school does not update the wrong person.", ["A row is one fact", "Primary keys are unique", "Names are often not keys"]),
      topic("creating-tables", "Creating Tables", 16, "beginner", "CREATE TABLE names columns, types, and the rules the database will enforce.", ["Write CREATE TABLE", "Choose a type", "Mark a primary key"], "Types differ by product, but the idea is stable: text, integers, timestamps, and booleans. Declare NOT NULL when a missing value would be nonsense. A primary key constraint is part of the table, not a comment in the application.", "Null", "NULL means unknown or not applicable. It is not zero and it is not an empty string. Comparisons with NULL use IS NULL, because NULL = NULL is not true.", { title: "A table", code: "CREATE TABLE students (\n  id integer PRIMARY KEY,\n  email text NOT NULL UNIQUE\n);", explanation: "id identifies the row. email must be present and cannot repeat." }, "Signups", "A signup table rejects a second account with the same email at the database, even if the application forgets the check.", ["Types live on columns", "NOT NULL is a rule", "NULL is not equal to NULL"]),
      topic("insert-update-delete", "Insert, Update, and Delete", 16, "beginner", "INSERT adds rows. UPDATE and DELETE change existing ones and need a WHERE.", ["Insert a row", "Update selected rows", "Delete with a predicate"], "An UPDATE without WHERE updates every row. That is the most expensive mistake in SQL. Write the WHERE first in your mind, and in production use a transaction so you can roll it back while you are still learning on a copy.", "Predicates", "WHERE uses the same comparisons as a filter. UPDATE can set several columns. DELETE removes rows. It does not drop the table.", { title: "Update one row", code: "UPDATE students\nSET email = 'ada@example.com'\nWHERE id = 4;", explanation: "Only the row with id 4 changes. Without WHERE, every email would change." }, "Correcting a typo", "Support updates one customer's email by primary key, not by a name that several people share.", ["WHERE limits the write", "INSERT adds rows", "DELETE removes rows, not the table"]),
    ],
  },
  {
    title: "Querying Data",
    slug: "querying-data",
    description: "SELECT chooses columns and rows.",
    learningObjectives: ["Project columns", "Filter rows", "Sort and limit a result"],
    topics: [
      topic("select-and-projection", "SELECT and Projection", 14, "beginner", "SELECT lists the columns you want. Star is convenient and often too wide.", ["Select named columns", "Alias a column", "Know what SELECT * returns"], "Projection means choosing columns. Naming them documents the query and survives a new column you did not mean to leak. An alias renames a column in the result.", "Expressions", "You can select `price * quantity AS line_total`. The result is a derived column. It is not stored unless you put it in a table.", { title: "Named columns", code: "SELECT id, email AS contact\nFROM students;", explanation: "The result has two columns. contact is the alias for email." }, "An API", "A public endpoint selects the columns it is allowed to show, not SELECT * from a table that also holds a password hash.", ["Name the columns", "AS aliases the result", "Expressions can be selected"]),
      topic("filtering-with-where", "Filtering with WHERE", 16, "beginner", "WHERE keeps rows that match a predicate. AND and OR combine predicates.", ["Filter with = and <", "Combine with AND and OR", "Test NULL correctly"], "The filter runs on rows, before grouping. Text comparisons may be case-sensitive depending on the database. Parentheses matter: `a OR b AND c` is not the same as `(a OR b) AND c`.", "Patterns", "`LIKE 'A%'` matches a prefix. A leading wildcard cannot use a normal index well. Prefer a prefix search when you can.", { title: "A filter", code: "SELECT id\nFROM students\nWHERE email IS NOT NULL\n  AND email LIKE '%@example.com';", explanation: "IS NOT NULL is required. A comparison with = NULL would not match." }, "Active customers", "A billing report filters status = 'active' AND country = 'IN' instead of downloading the table.", ["WHERE runs before grouping", "Parentheses fix AND/OR", "NULL needs IS NULL"]),
      topic("sorting-and-limiting", "Sorting and Limiting", 12, "beginner", "ORDER BY sorts. LIMIT, FETCH, or TOP keeps a page of rows.", ["Sort by a column", "Sort descending", "Limit a result"], "Without ORDER BY, the row order is not a promise. A page of results needs a stable order, usually a unique column as a tie break, or the next page can repeat or skip rows.", "Dialects", "PostgreSQL and MySQL use LIMIT. SQL Server traditionally uses TOP or OFFSET/FETCH. The idea is the same. This course writes LIMIT and notes that the keyword moves.", { title: "A page", code: "SELECT id, email\nFROM students\nORDER BY id\nLIMIT 20 OFFSET 40;", explanation: "ORDER BY id makes the page stable. OFFSET 40 skips two earlier pages of 20." }, "A leaderboard", "The top ten scores are ORDER BY score DESC LIMIT 10, with a unique id as a tie break.", ["Order is not guaranteed without ORDER BY", "Pages need a stable sort", "LIMIT keywords differ by product"]),
    ],
  },
  {
    title: "Joins",
    slug: "joins",
    description: "Joins combine rows from related tables.",
    learningObjectives: ["Write an inner join", "Keep unmatched rows with an outer join", "Alias tables"],
    topics: [
      topic("inner-joins", "Inner Joins", 18, "beginner", "An inner join keeps pairs of rows that match the condition.", ["Join two tables", "Match a foreign key", "Expect unmatched rows to disappear"], "A foreign key such as enrollment.student_id points at students.id. An inner join returns a row only when both sides match. Students with no enrollment do not appear.", "The condition", "Join on the key, not on a name that happens to match. `ON students.id = enrollments.student_id` is the relationship. Putting that test in WHERE is older style and easier to get wrong with outer joins.", { title: "Enrollments", code: "SELECT students.email, enrollments.course\nFROM students\nJOIN enrollments\n  ON students.id = enrollments.student_id;", explanation: "Only students who have an enrollment are returned." }, "Orders and customers", "An invoice line joins to a product on product_id so the page can show a title that lives in another table.", ["Inner join drops non-matches", "Join on keys", "Put the relationship in ON"]),
      topic("outer-joins", "Outer Joins", 16, "intermediate", "A left join keeps every row from the left table and fills NULLs when the right side is missing.", ["Write a left join", "Find rows with no match", "Avoid turning a left join back into an inner join"], "LEFT JOIN students to enrollments keeps students who have not enrolled. Their course column is NULL. A WHERE clause that requires `course = 'SQL'` removes those NULLs and you no longer have a left join in effect.", "Right and full", "Right join is a left join written backwards. Full outer join keeps unmatched rows from both sides and is less common. Most queries are inner or left.", { title: "Students without a course", code: "SELECT students.id\nFROM students\nLEFT JOIN enrollments\n  ON students.id = enrollments.student_id\nWHERE enrollments.student_id IS NULL;", explanation: "The WHERE keeps only left rows that found no match." }, "Unused accounts", "A report of accounts with no orders is a left join to orders and a filter on the order id being NULL.", ["Left join keeps the left rows", "Missing matches are NULL", "WHERE can accidentally drop them"]),
      topic("join-conditions-and-aliases", "Join Conditions and Aliases", 14, "intermediate", "Aliases keep multi-table queries readable. Every column in the result should be unambiguous.", ["Alias a table", "Qualify a column", "Join more than two tables"], "When both tables have an id, `id` alone is an error or a surprise. `students.id` or an alias `s.id` names it. Aliases are local to the query.", "Fan-out", "Joining orders to line items multiplies order columns once per line. If you then count orders, you count lines. Aggregate before you join, or count distinct order ids, when the question is about orders.", { title: "Aliases", code: "SELECT s.email, e.course\nFROM students AS s\nJOIN enrollments AS e\n  ON s.id = e.student_id;", explanation: "s and e keep the ON clause short and unambiguous." }, "A catalog page", "Product, price, and primary image live in three tables. Aliases make the join readable in the query the page uses.", ["Qualify shared names", "Aliases are query-local", "Joins can multiply rows"]),
    ],
  },
  {
    title: "Aggregation",
    slug: "aggregation",
    description: "GROUP BY turns many rows into one row per group.",
    learningObjectives: ["Group rows", "Apply an aggregate", "Filter groups with HAVING"],
    topics: [
      topic("group-by", "GROUP BY", 16, "intermediate", "GROUP BY collapses rows that share a key into one group.", ["Group by a column", "Select the group key", "Avoid selecting a bare non-grouped column"], "Every selected column must be grouped or wrapped in an aggregate. That rule keeps the result defined. `SELECT email, count(*) ... GROUP BY email` is clear. Selecting a random name that was not grouped is rejected by strict databases.", "Order of work", "FROM and WHERE happen first, then GROUP BY, then HAVING, then SELECT, then ORDER BY. A filter on a raw row belongs in WHERE. A filter on a count belongs in HAVING.", { title: "Per course", code: "SELECT course, count(*) AS seats\nFROM enrollments\nGROUP BY course;", explanation: "One output row per distinct course, with the number of enrollments." }, "Daily signups", "GROUP BY the date of created_at counts how many accounts appeared each day.", ["One row per group", "Group or aggregate every selected column", "WHERE filters rows before grouping"]),
      topic("aggregate-functions", "Aggregate Functions", 14, "intermediate", "count, sum, avg, min, and max summarize a group.", ["Count rows", "Sum a column", "Know that count(*) and count(column) differ"], "`count(*)` counts rows. `count(email)` counts rows where email is not NULL. `sum` ignores NULL. `avg` does too, which can surprise you if you expected missing values to count as zero.", "Empty groups", "A course with no rows does not appear in a GROUP BY of enrollments. If you need the zero, start from the course table and left join.", { title: "Average", code: "SELECT course, avg(score) AS mean_score\nFROM results\nGROUP BY course;", explanation: "avg skips NULL scores. The group still exists if some scores are present." }, "Revenue", "sum(amount) on payments is the total. A NULL amount should not exist if the column is NOT NULL.", ["count(*) counts rows", "count(column) skips NULL", "sum ignores NULL"]),
      topic("having", "HAVING", 12, "intermediate", "HAVING filters groups after they are computed.", ["Filter on an aggregate", "Keep WHERE for raw rows", "Combine WHERE and HAVING"], "You cannot write `WHERE count(*) > 2` because WHERE runs before the count exists. HAVING can. You can still WHERE the raw rows first, for example only this year's enrollments, then HAVING the groups.", "Readability", "A HAVING on a non-aggregate is usually a WHERE in disguise. Put row filters in WHERE so the grouping does less work.", { title: "Popular courses", code: "SELECT course\nFROM enrollments\nGROUP BY course\nHAVING count(*) >= 10;", explanation: "Courses with fewer than 10 enrollments are dropped after the count." }, "Abuse reports", "Accounts with more than five failed logins today are a GROUP BY user HAVING count(*) > 5, after WHERE limits the day.", ["HAVING filters groups", "WHERE cannot see aggregates", "Filter rows before you group"]),
    ],
  },
  {
    title: "Schema and Integrity",
    slug: "schema-and-integrity",
    description: "Keys, constraints, and a basic sense of normalization.",
    learningObjectives: ["Declare keys", "Add a check or unique constraint", "Spot a repeating group"],
    topics: [
      topic("primary-and-foreign-keys", "Primary and Foreign Keys", 16, "intermediate", "A foreign key keeps a reference pointed at a real row.", ["Declare a primary key", "Declare a foreign key", "See a delete restricted by a child row"], "A foreign key says enrollments.student_id must match a students.id. The database rejects an enrollment for a student who does not exist. ON DELETE CASCADE removes children. The default is often to reject the delete. Choose it on purpose.", "Orphans", "Without the constraint, application bugs create enrollments for deleted students. Reports then need special cases. The constraint makes the bug impossible.", { title: "Foreign key", code: "CREATE TABLE enrollments (\n  student_id integer NOT NULL REFERENCES students(id),\n  course text NOT NULL\n);", explanation: "student_id must match an existing student." }, "Orders", "An order line references a product. You cannot store a line for a product id you invented.", ["Foreign keys point at real rows", "Deletes can be restricted or cascaded", "The database enforces the link"]),
      topic("constraints", "Constraints", 14, "intermediate", "UNIQUE, NOT NULL, and CHECK state rules once.", ["Add UNIQUE", "Add CHECK", "Trust the database over a comment"], "A CHECK such as `score >= 0 AND score <= 100` rejects bad data from every client, not only the one you remembered to validate. UNIQUE can cover several columns: one enrollment per student per course.", "Names", "Name constraints when you can. The error message then tells an operator which rule failed.", { title: "Check", code: "ALTER TABLE results\nADD CONSTRAINT score_range\nCHECK (score >= 0 AND score <= 100);", explanation: "Any insert or update outside the range fails." }, "Quantities", "A cart line checks quantity > 0 so a bug cannot store a negative item.", ["Constraints apply to every client", "UNIQUE can be multi-column", "Named constraints are easier to diagnose"]),
      topic("normalization", "Normalization Basics", 16, "intermediate", "Normalization means each fact lives in one place.", ["Identify a repeating column", "Split a one-to-many into a table", "Know when a stored copy is a deliberate trade"], "A students table with course1, course2, and course3 cannot store a fourth course and makes counting painful. A separate enrollments table stores one course per row. Updating a course title then happens in one row, not in every student.", "Denormalization", "A copy of a product name on an old invoice can be deliberate: the invoice should show the name as it was. That is a snapshot, not a failure to normalize the live catalog.", { title: "The smell", code: "-- course1, course2, course3 on students\n-- becomes one row per course in enrollments", explanation: "The comment is the design change. The enrollments table from earlier topics is the result." }, "Addresses", "A customer has many addresses. They belong in an address table with a customer_id, not in address1 and address2 columns.", ["One fact, one place", "Repeating columns hide a table", "Snapshots are a conscious copy"]),
    ],
  },
  {
    title: "Indexes and Transactions",
    slug: "indexes-and-transactions",
    description: "Indexes speed lookups. Transactions make several writes succeed or fail together.",
    learningObjectives: ["Add an index for a lookup", "Commit or roll back", "Read a plan at a glance"],
    topics: [
      topic("indexes", "Indexes", 16, "intermediate", "An index is a structure that finds rows without reading the whole table.", ["Index a column you filter or join", "Expect writes to maintain the index", "Do not index everything"], "A primary key is already indexed. A foreign key used in joins often needs an index too, depending on the database. An index speeds a lookup and slows inserts and updates slightly because the index must change.", "Selectivity", "An index on a boolean column rarely helps. An index on a highly unique email does. A leftmost prefix of a composite index can be used. The rightmost column alone often cannot.", { title: "Index", code: "CREATE INDEX enrollments_student_idx\nON enrollments (student_id);", explanation: "Lookups and joins on student_id can use the index instead of reading every enrollment." }, "Login", "Finding a user by email is an index on email. A sequential scan of millions of users on every login will not do.", ["Indexes speed reads", "They cost writes", "Index selective columns you actually query"]),
      topic("transactions", "Transactions and Isolation", 18, "advanced", "A transaction groups statements so they commit together or not at all.", ["BEGIN and COMMIT", "ROLL BACK on failure", "Name a dirty read"], "If you debit one account and credit another, both updates belong in one transaction. A crash in the middle should leave neither applied. Isolation is about what concurrent transactions can see. Read committed hides uncommitted work from other transactions.", "Locks", "Two transactions updating the same row will queue or fail, depending on the database. That is preferable to a lost update. Keep transactions short so you do not hold locks while you call a slow external API.", { title: "Transfer", code: "BEGIN;\nUPDATE accounts SET balance = balance - 10 WHERE id = 1;\nUPDATE accounts SET balance = balance + 10 WHERE id = 2;\nCOMMIT;", explanation: "If the second update fails, ROLLBACK undoes the first. Applications issue these through a driver, not always as literal text." }, "Checkout", "Creating an order and decrementing stock is one transaction. Doing them in two requests can sell the same unit twice.", ["Commit is all or nothing", "Rollback undoes the transaction", "Keep transactions short"]),
      topic("query-plans", "Query Plans", 14, "advanced", "EXPLAIN shows how the database intends to run a query. It is not a timer.", ["Read a sequential scan", "Recognize an index lookup", "Measure before you rewrite"], "A sequential scan reads the table. That is fine for a small table. An index scan jumps to matching rows. The plan is an estimate. A slow query still needs a measurement, because the planner can be wrong about row counts.", "What to change", "Missing indexes, selecting too much, and joining before aggregating are the usual levers. Rewriting a clear query into a clever one is the last resort.", { title: "Explain", code: "EXPLAIN\nSELECT id FROM students WHERE email = 'ada@example.com';", explanation: "The plan names the scan or index. The exact text depends on the database." }, "A slow report", "A report that scanned orders for one customer became an index lookup on customer_id after EXPLAIN showed the scan.", ["EXPLAIN is a plan, not a benchmark", "Scans are fine on small tables", "Fix the access path before the prose"]),
    ],
  },
];

export const sqlSyllabus = flattenSyllabus("sql", modules);
