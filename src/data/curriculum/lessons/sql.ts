import type { LessonBody } from "@/types/curriculum";

export const sqlFoundationLessons: Record<string, LessonBody> = {
  "sql:creating-tables": {
    depth: "full",
    introduction:
      "A table is a named set of columns. `CREATE TABLE` declares those columns, their types, and the rules the database will enforce. A primary key identifies a row. `NULL` means unknown, not zero and not an empty string.",
    theorySections: [
      {
        level: "beginner",
        heading: "Columns, types, and keys",
        body: `Each column has a type. Product names differ, but the idea is stable: text, integers, timestamps, and booleans.

\`NOT NULL\` means a missing value is rejected. A primary key constraint is part of the table. It is not a comment in the application.

> **Note:** This course writes PostgreSQL-style types such as \`integer\` and \`text\`. The same design maps to other products with different type names.`,
      },
      {
        level: "intermediate",
        heading: "NULL is a value of its own",
        body: "`NULL` means unknown or not applicable. It is not equal to another `NULL`. Comparisons use `IS NULL` and `IS NOT NULL`. A column that must always have a value should be `NOT NULL` so the database rejects the bad row instead of storing an unknown.",
      },
      {
        level: "advanced",
        heading: "Rules belong in the table",
        body: "A unique email enforced only in application code fails the day a second program inserts a row. A `UNIQUE` constraint holds for every client. Put invariants that must always be true in the schema. Put formatting and page layout in the application.",
      },
    ],
    codeExamples: [
      {
        title: "A students table",
        language: "sql",
        code: "CREATE TABLE students (\n  id integer PRIMARY KEY,\n  email text NOT NULL UNIQUE\n);\n",
        expectedOutput: "CREATE TABLE",
        steps: [
          "students is the table name.",
          "id is the primary key, so each value identifies one row and cannot be null.",
          "email must be present and cannot repeat.",
        ],
        explanation: "The database answers CREATE TABLE when the statement succeeds. It has not inserted any students yet.",
      },
    ],
    realWorldExamples: [
      {
        title: "Signups",
        body: "A signup table rejects a second account with the same email at the database, even if one of the application servers forgets the check.",
      },
    ],
    commonMistakes: [
      {
        title: "Using NULL as zero",
        body: "A missing score is not 0. Storing NULL and then averaging it skips that row in most aggregates. Storing 0 counts it. Pick the meaning you want.",
      },
      {
        title: "Leaving the primary key to the application",
        body: "Without a primary key, the table cannot promise that a row is uniquely addressable. Updates then depend on a lucky WHERE clause.",
      },
    ],
    bestPractices: [
      "Give every table a primary key.",
      "Mark required columns NOT NULL.",
      "Put uniqueness rules in the schema.",
    ],
    keyTakeaways: [
      "Types live on columns.",
      "NOT NULL is a rule the database enforces.",
      "NULL is unknown, and it is not equal to NULL.",
    ],
    revision: {
      definition: "CREATE TABLE names columns, types, and constraints.",
      concepts: ["Primary key", "NOT NULL", "UNIQUE", "NULL"],
      syntax: "CREATE TABLE students (\n  id integer PRIMARY KEY,\n  email text NOT NULL UNIQUE\n);",
      summary: "The schema is where permanent rules live. NULL is unknown, tested with IS NULL.",
      points: ["Primary key identifies a row", "UNIQUE can sit beside NOT NULL", "Type names vary by product"],
    },
    questions: [
      {
        kind: "conceptual",
        prompt: "Why does WHERE email = NULL fail to find missing emails?",
        answer: "NULL means unknown. A comparison with = does not yield true for unknown. Use WHERE email IS NULL.",
      },
      {
        kind: "interview",
        prompt: "Why enforce a unique email in the table instead of only in the signup form?",
        answer:
          "The form is one client. Imports, admin tools, and a second service can insert rows too. A UNIQUE constraint rejects the duplicate no matter which client sends it.",
      },
    ],
  },
  "sql:select-and-projection": {
    depth: "full",
    introduction:
      "`SELECT` lists the columns you want from a table. Choosing columns is called projection. `SELECT *` is convenient while you explore and too wide for a query you will keep.",
    theorySections: [
      {
        level: "beginner",
        heading: "Name the columns",
        body: `A query has a select list and a \`FROM\` clause:

\`\`\`sql
SELECT id, email
FROM students;
\`\`\`

The result has those columns, in that order, for every row in the table. Naming them documents what the caller needed.

> **Tip:** \`AS\` renames a column in the result. It does not rename the column in the table.`,
      },
      {
        level: "intermediate",
        heading: "Expressions are columns too",
        body: "You can select `price * quantity AS line_total`. The result is a derived column. It is not stored unless you put it in a table or a view. The database computes it for this result.",
      },
      {
        level: "advanced",
        heading: "Why star is a contract problem",
        body: "A new column appears in every `SELECT *`. If that column holds a password hash or a private note, the query just started returning it. A named list stays stable when the table gains a column the caller should not see.",
      },
    ],
    codeExamples: [
      {
        title: "Named columns and an alias",
        language: "sql",
        code: "SELECT id, email AS contact\nFROM students;\n",
        expectedOutput: "id | contact\n----+------------------\n 1 | ada@example.com",
        steps: [
          "FROM students reads that table.",
          "The select list keeps id and email.",
          "AS contact is the name of email in this result only.",
        ],
        explanation: "The table column is still called email. contact exists in the result of this statement.",
      },
    ],
    realWorldExamples: [
      {
        title: "An API response",
        body: "A public endpoint selects the columns it is allowed to show. It does not use SELECT * on a table that also holds a password hash.",
      },
    ],
    commonMistakes: [
      {
        title: "Thinking AS changes the table",
        body: "The alias is local to the query. The next statement still uses the original column name.",
      },
      {
        title: "Selecting every column into an object you serialize",
        body: "ORMs that load the whole row have the same risk as SELECT *. Map the fields you intend to return.",
      },
    ],
    bestPractices: [
      "Name the columns in queries you keep.",
      "Alias expressions so the result is readable.",
      "Use SELECT * only while exploring.",
    ],
    keyTakeaways: [
      "Projection chooses columns.",
      "AS names a result column.",
      "A named list survives a new table column.",
    ],
    revision: {
      definition: "SELECT lists the result columns. FROM names the source.",
      concepts: ["Projection", "Aliases", "SELECT *"],
      syntax: "SELECT id, email AS contact\nFROM students;",
      summary: "Name what you need. Alias expressions. Leave star out of saved queries.",
      points: ["Order in the select list is the result order", "AS does not alter the table", "Expressions are computed, not stored"],
    },
    questions: [
      {
        kind: "conceptual",
        prompt: "What does AS change?",
        answer: "The name of that column in the result of this query. The table definition is unchanged.",
      },
      {
        kind: "interview",
        prompt: "When is SELECT * a problem in production code?",
        answer:
          "When the query is a contract. A later column, including a secret, is returned automatically, and the result shape can change under a client that expected a fixed list.",
      },
    ],
  },
  "sql:inner-joins": {
    depth: "full",
    introduction:
      "An inner join keeps pairs of rows that match a condition. A foreign key such as `enrollments.student_id` points at `students.id`. Students with no enrollment do not appear in an inner join of those tables.",
    theorySections: [
      {
        level: "beginner",
        heading: "Match on the key",
        body: `Join on the relationship, not on a name that happens to match:

\`\`\`sql
SELECT students.email, enrollments.course
FROM students
JOIN enrollments
  ON students.id = enrollments.student_id;
\`\`\`

\`JOIN\` without a qualifier means an inner join. Unmatched rows on either side disappear.

> **Important:** The \`ON\` clause states how the tables relate. It is not a filter you add later if you remember.`,
      },
      {
        level: "intermediate",
        heading: "Why unmatched rows vanish",
        body: "Each result row is a pair. If a student has two enrollments, that student appears twice, once per course. If a student has none, there is no pair, so the inner join omits them. A left join, in a later topic, keeps the student and fills the course side with NULL.",
      },
      {
        level: "advanced",
        heading: "ON versus WHERE",
        body: "For an inner join, a condition in `ON` and the same condition in `WHERE` often return the same rows. The habit still matters: put the relationship in `ON`. When you later change the join to a left join, a condition in `WHERE` that rejects NULL will silently turn it back into an inner join.",
      },
    ],
    codeExamples: [
      {
        title: "Students who have an enrollment",
        language: "sql",
        code: "SELECT students.email, enrollments.course\nFROM students\nJOIN enrollments\n  ON students.id = enrollments.student_id;\n",
        expectedOutput: "email            | course\n-----------------+--------\nada@example.com | SQL",
        steps: [
          "FROM starts at students.",
          "JOIN enrollments looks for matching rows.",
          "ON compares the primary key with the foreign key.",
        ],
        explanation: "A student with no row in enrollments is absent. A student with two courses produces two result rows.",
      },
    ],
    realWorldExamples: [
      {
        title: "Orders and products",
        body: "An invoice line stores a product id. The page joins to products on that id so it can show a title that lives in the product table, not a copy of the title on every line.",
      },
    ],
    commonMistakes: [
      {
        title: "Joining on a name",
        body: "Two people can share a name. Join on the key that the schema says is the relationship.",
      },
      {
        title: "Forgetting that one-to-many multiplies rows",
        body: "Counting students after joining enrollments counts enrollment rows. Count before you join, or count distinct student ids, when the question is about students.",
      },
    ],
    bestPractices: [
      "Join on keys.",
      "Put the relationship in ON.",
      "Qualify column names when both tables have the same column.",
    ],
    keyTakeaways: [
      "An inner join keeps matching pairs.",
      "Unmatched rows disappear.",
      "One student with many courses appears many times.",
    ],
    revision: {
      definition: "INNER JOIN returns rows only where the ON condition finds a match.",
      concepts: ["Foreign keys", "ON", "Row multiplication"],
      syntax: "JOIN enrollments ON students.id = enrollments.student_id",
      summary: "Match keys in ON. Expect missing children to vanish and multiple children to repeat the parent.",
      points: ["JOIN means inner join", "WHERE is the wrong place for the relationship", "Count carefully after a one-to-many join"],
    },
    questions: [
      {
        kind: "conceptual",
        prompt: "A student has no enrollments. Does an inner join to enrollments return that student?",
        answer: "No. An inner join requires a match. There is no pair, so the student is omitted.",
      },
      {
        kind: "interview",
        prompt: "Why can a count of orders jump after you join line items?",
        answer:
          "Each order with several line items becomes several result rows. Counting those rows counts lines. Count order ids before the join, or count distinct order ids, when you want orders.",
      },
    ],
  },
};
