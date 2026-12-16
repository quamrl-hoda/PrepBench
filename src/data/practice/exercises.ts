import type { ExerciseRecord, TestCaseRecord } from "@/types/practice";

const python = `import sys

data = sys.stdin.read().split()
`;

const java = `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
    }
}
`;

const c = `#include <stdio.h>

int main(void) {
    return 0;
}
`;

const cpp = `#include <iostream>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);
    return 0;
}
`;

const javascript = `const fs = require("fs");
const data = fs.readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean);
`;

const typescript = `import { readFileSync } from "fs";
const data = readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean);
`;

const go = `package main

import "bufio"
import "os"

func main() {
    in := bufio.NewReader(os.Stdin)
    _ = in
}
`;

const rust = `use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
}
`;

const php = `<?php
$input = stream_get_contents(STDIN);
`;

function starters(): Record<string, string> {
  return { python, java, c, cpp, javascript, typescript, go, rust, php };
}

function tests(
  exerciseSlug: string,
  cases: Array<[string, string, boolean]>,
): TestCaseRecord[] {
  return cases.map(([input, expectedOutput, isHidden], index) => ({
    exerciseSlug,
    input,
    expectedOutput,
    isHidden,
    order: index + 1,
    enabled: true,
  }));
}

const programming = {
  timeLimitMs: 2000,
  memoryLimitKb: 128000,
  status: "published" as const,
  starterCode: starters(),
};

export const exercises: ExerciseRecord[] = [
  {
    ...programming,
    slug: "python-sum-of-two",
    title: "Sum of two numbers",
    description:
      "Read two integers and print their sum. The integers can be negative. Print the sum on one line.",
    category: "variables",
    subjectSlug: "python",
    moduleSlug: "variables-and-data-types",
    topicSlug: "variables",
    difficulty: "easy",
    inputFormat: "One line with two integers separated by a space.",
    outputFormat: "A single integer, the sum.",
    constraints: ["Each integer is between -10^9 and 10^9."],
    examples: [
      { input: "2 3", output: "5", explanation: "2 + 3 is 5." },
      { input: "-1 4", output: "3", explanation: "Adding a negative number decreases the total." },
    ],
    hints: ["input() returns text. Convert each token with int before you add.", "Print the sum once. Do not add extra words."],
    expectedComplexity: "O(1) time and memory.",
    featured: true,
  },
  {
    ...programming,
    slug: "python-even-or-odd",
    title: "Even or odd",
    description: "Read one integer and print even when it is divisible by 2, otherwise print odd. Zero is even.",
    category: "conditions",
    subjectSlug: "python",
    moduleSlug: "operators",
    topicSlug: "comparison-and-logical-operators",
    difficulty: "easy",
    inputFormat: "One integer n.",
    outputFormat: "The word even or the word odd, in lowercase.",
    constraints: ["n is between -10^6 and 10^6."],
    examples: [
      { input: "4", output: "even", explanation: "4 divided by 2 has no remainder." },
      { input: "7", output: "odd", explanation: "7 divided by 2 leaves remainder 1." },
    ],
    hints: ["The remainder operator is %.", "A remainder of 0 means even, including 0."],
    expectedComplexity: "O(1) time.",
    featured: true,
  },
  {
    ...programming,
    slug: "python-sum-to-n",
    title: "Sum from 1 to n",
    description: "Read a non-negative integer n and print the sum of the integers from 1 through n. The sum of no integers is 0.",
    category: "loops",
    subjectSlug: "python",
    moduleSlug: "loops",
    topicSlug: "for-loops",
    difficulty: "easy",
    inputFormat: "One integer n.",
    outputFormat: "The sum 1 + 2 + ... + n.",
    constraints: ["0 ≤ n ≤ 10^5."],
    examples: [
      { input: "5", output: "15", explanation: "1 + 2 + 3 + 4 + 5 = 15." },
      { input: "1", output: "1", explanation: "The range contains only 1." },
    ],
    hints: ["A loop from 1 to n inclusive adds each value.", "The closed form n * (n + 1) / 2 is also correct. Use integer division."],
    expectedComplexity: "O(1) or O(n). Either is fine at this limit.",
    featured: true,
  },
  {
    ...programming,
    slug: "python-count-vowels",
    title: "Count vowels",
    description:
      "Read one line of letters and print how many vowels it contains. Count a, e, i, o, and u. Treat uppercase and lowercase as the same. Y is not a vowel here.",
    category: "functions",
    subjectSlug: "python",
    moduleSlug: "functions",
    topicSlug: "defining-functions",
    difficulty: "medium",
    inputFormat: "One line of letters, with no spaces.",
    outputFormat: "One integer, the vowel count.",
    constraints: ["The line contains 1 to 100 letters.", "Only English letters appear."],
    examples: [
      { input: "hello", output: "2", explanation: "e and o are vowels." },
      { input: "xyz", output: "0", explanation: "None of these letters is a vowel in this problem." },
    ],
    hints: ["Lowercase the line before you count.", "A set of the five vowels makes the check obvious."],
    expectedComplexity: "O(n) in the length of the line.",
    featured: false,
  },
  {
    ...programming,
    slug: "java-sum-of-two",
    title: "Sum of two integers",
    description: "Read two integers and print their sum. The public class must be named Main.",
    category: "variables",
    subjectSlug: "java",
    moduleSlug: "language-basics",
    topicSlug: "variables-and-types",
    difficulty: "easy",
    inputFormat: "One line with two integers separated by a space.",
    outputFormat: "A single integer, the sum.",
    constraints: ["Each integer fits in a 32-bit int."],
    examples: [
      { input: "2 3", output: "5", explanation: "2 + 3 is 5." },
      { input: "10 20", output: "30", explanation: "The sum is 30." },
    ],
    hints: ["Scanner.nextInt reads an int.", "Print with System.out.println."],
    expectedComplexity: "O(1) time.",
    featured: true,
  },
  {
    ...programming,
    slug: "java-max-of-three",
    title: "Maximum of three integers",
    description: "Read three integers and print the largest. If several share the largest value, print that value once.",
    category: "conditions",
    subjectSlug: "java",
    moduleSlug: "language-basics",
    topicSlug: "control-flow",
    difficulty: "easy",
    inputFormat: "One line with three integers.",
    outputFormat: "The maximum value.",
    constraints: ["Each integer fits in a 32-bit int."],
    examples: [
      { input: "1 9 3", output: "9", explanation: "9 is larger than 1 and 3." },
      { input: "4 4 4", output: "4", explanation: "All three values are equal, so the maximum is 4." },
    ],
    hints: ["Math.max can be nested.", "An if/else chain that tracks a current maximum also works."],
    expectedComplexity: "O(1) time.",
    featured: false,
  },
  {
    slug: "sql-select-names",
    title: "Select the name column",
    description:
      "A table people has columns id, name, and age. Write a query that returns only the name column for every row. This exercise is for writing SQL in the editor. The sandbox is not configured to score SQL.",
    category: "sql-queries",
    subjectSlug: "sql",
    moduleSlug: "querying-data",
    topicSlug: "select-and-projection",
    difficulty: "easy",
    inputFormat: "There is no stdin. The table is people(id, name, age).",
    outputFormat: "One column, name.",
    constraints: ["Return every row.", "Do not use SELECT *."],
    starterCode: { sql: "SELECT\nFROM people;\n" },
    examples: [
      {
        input: "people: (1, 'Ada', 36), (2, 'Lin', 41)",
        output: "Ada\nLin",
        explanation: "Projection keeps the name column and drops id and age.",
      },
    ],
    hints: ["Name the column instead of using a star.", "FROM names the table."],
    timeLimitMs: 2000,
    memoryLimitKb: 128000,
    status: "published",
    featured: false,
  },
  {
    slug: "sql-filter-adults",
    title: "Filter adults",
    description:
      "Using people(id, name, age), write a query that returns the name of each person whose age is at least 18. The sandbox is not configured to score SQL.",
    category: "sql-queries",
    subjectSlug: "sql",
    moduleSlug: "querying-data",
    topicSlug: "filtering-with-where",
    difficulty: "easy",
    inputFormat: "There is no stdin. Filter the people table.",
    outputFormat: "One column, name, for rows with age >= 18.",
    constraints: ["Age is an integer.", "Keep the filter in WHERE."],
    starterCode: { sql: "SELECT name\nFROM people\nWHERE ;\n" },
    examples: [
      {
        input: "(Ada, 36), (Bea, 17), (Lin, 18)",
        output: "Ada\nLin",
        explanation: "17 is below 18. 18 meets the bound.",
      },
    ],
    hints: ["WHERE age >= 18 keeps the boundary.", "SELECT still names the column you want."],
    timeLimitMs: 2000,
    memoryLimitKb: 128000,
    status: "published",
    featured: false,
  },
  {
    ...programming,
    slug: "dsa-array-sum",
    title: "Sum an array",
    description: "Read n, then n integers, and print their sum.",
    category: "arrays",
    subjectSlug: "dsa",
    moduleSlug: "linear-structures",
    topicSlug: "arrays",
    difficulty: "easy",
    inputFormat: "The first line is n. The second line contains n integers.",
    outputFormat: "One integer, the sum.",
    constraints: ["1 ≤ n ≤ 10^5.", "Each value fits in a 32-bit integer. The sum fits in a 64-bit integer."],
    examples: [
      { input: "3\n1 2 3", output: "6", explanation: "1 + 2 + 3 = 6." },
      { input: "1\n5", output: "5", explanation: "A one-element array sums to that element." },
    ],
    hints: ["Read n first so you know how many values follow.", "In Python, int is unbounded. In Java, use long for the sum."],
    expectedComplexity: "O(n) time.",
    featured: true,
  },
  {
    ...programming,
    slug: "dsa-binary-search",
    title: "Binary search",
    description:
      "The array is sorted in increasing order and contains distinct integers. Read n, the array, and a target. Print the 0-based index of the target, or -1 when it is absent.",
    category: "searching",
    subjectSlug: "dsa",
    moduleSlug: "sorting-and-searching",
    topicSlug: "binary-search",
    difficulty: "medium",
    inputFormat: "Line 1: n. Line 2: n sorted integers. Line 3: the target.",
    outputFormat: "The index, or -1.",
    constraints: ["1 ≤ n ≤ 10^5.", "Values fit in a 32-bit integer and are strictly increasing."],
    examples: [
      { input: "5\n1 3 5 7 9\n7", output: "3", explanation: "7 is at index 3." },
      { input: "3\n2 4 6\n5", output: "-1", explanation: "5 is not in the array." },
    ],
    hints: ["Keep a half-open or inclusive range and move the bound past the middle.", "A linear scan is correct but slower than the intended solution."],
    expectedComplexity: "O(log n) comparisons.",
    featured: false,
  },
  {
    ...programming,
    slug: "dsa-valid-parentheses",
    title: "Valid parentheses",
    description:
      "Read one string of brackets. The brackets are (), [], and {}. Print Yes when every closer matches the most recent unmatched opener and every opener is closed. Otherwise print No.",
    category: "stacks",
    subjectSlug: "dsa",
    moduleSlug: "linear-structures",
    topicSlug: "stacks",
    difficulty: "medium",
    inputFormat: "One line containing only the characters ( ) [ ] { }.",
    outputFormat: "Yes or No.",
    constraints: ["The line length is between 1 and 10^4."],
    examples: [
      { input: "()[]", output: "Yes", explanation: "Each pair closes immediately." },
      { input: "([)]", output: "No", explanation: "The closer does not match the most recent opener." },
    ],
    hints: ["Push openers. A closer must match the top of the stack.", "The stack must be empty at the end."],
    expectedComplexity: "O(n) time.",
    featured: false,
  },
  {
    ...programming,
    slug: "dsa-two-sum",
    title: "Two sum",
    description:
      "Read n, then n integers, then a target. Print the two 0-based indexes i and j (i < j) whose values add to the target. There is exactly one such pair. If you scan from the left, the expected pair is the one with the smaller i, then the smaller j.",
    category: "hashing",
    subjectSlug: "dsa",
    moduleSlug: "hashing",
    topicSlug: "hash-tables",
    difficulty: "medium",
    inputFormat: "Line 1: n. Line 2: n integers. Line 3: the target.",
    outputFormat: "Two indexes separated by a space.",
    constraints: ["2 ≤ n ≤ 10^5.", "Exactly one pair sums to the target."],
    examples: [
      { input: "4\n2 7 11 15\n9", output: "0 1", explanation: "2 + 7 = 9." },
      { input: "3\n3 2 4\n6", output: "1 2", explanation: "2 + 4 = 6. 3 + 2 does not." },
    ],
    hints: ["A map from value to index lets you ask whether target - current was seen.", "Do not use the same index twice."],
    expectedComplexity: "Expected O(n) time with a hash table.",
    featured: false,
  },
];

export const testCases: TestCaseRecord[] = [
  ...tests("python-sum-of-two", [
    ["2 3\n", "5\n", false],
    ["0 0\n", "0\n", false],
    ["10 20\n", "30\n", true],
    ["-1 4\n", "3\n", true],
  ]),
  ...tests("python-even-or-odd", [
    ["4\n", "even\n", false],
    ["7\n", "odd\n", false],
    ["0\n", "even\n", true],
    ["1\n", "odd\n", true],
  ]),
  ...tests("python-sum-to-n", [
    ["5\n", "15\n", false],
    ["1\n", "1\n", false],
    ["10\n", "55\n", true],
    ["0\n", "0\n", true],
  ]),
  ...tests("python-count-vowels", [
    ["hello\n", "2\n", false],
    ["xyz\n", "0\n", false],
    ["Education\n", "5\n", true],
    ["aei\n", "3\n", true],
  ]),
  ...tests("java-sum-of-two", [
    ["2 3\n", "5\n", false],
    ["0 0\n", "0\n", false],
    ["10 20\n", "30\n", true],
    ["-1 4\n", "3\n", true],
  ]),
  ...tests("java-max-of-three", [
    ["1 9 3\n", "9\n", false],
    ["4 4 4\n", "4\n", false],
    ["-5 -1 -8\n", "-1\n", true],
    ["7 2 7\n", "7\n", true],
  ]),
  ...tests("sql-select-names", [["", "Ada\nLin\n", false]]),
  ...tests("sql-filter-adults", [["", "Ada\nLin\n", false]]),
  ...tests("dsa-array-sum", [
    ["3\n1 2 3\n", "6\n", false],
    ["1\n5\n", "5\n", false],
    ["4\n-1 0 1 2\n", "2\n", true],
    ["2\n10 20\n", "30\n", true],
  ]),
  ...tests("dsa-binary-search", [
    ["5\n1 3 5 7 9\n7\n", "3\n", false],
    ["3\n2 4 6\n5\n", "-1\n", false],
    ["4\n1 2 3 4\n1\n", "0\n", true],
    ["4\n1 2 3 4\n4\n", "3\n", true],
  ]),
  ...tests("dsa-valid-parentheses", [
    ["()[]\n", "Yes\n", false],
    ["([)]\n", "No\n", false],
    ["([])\n", "Yes\n", true],
    ["(]\n", "No\n", true],
  ]),
  ...tests("dsa-two-sum", [
    ["4\n2 7 11 15\n9\n", "0 1\n", false],
    ["3\n3 2 4\n6\n", "1 2\n", false],
    ["2\n1 5\n6\n", "0 1\n", true],
    ["4\n0 4 3 0\n0\n", "0 3\n", true],
  ]),
];

export const exerciseCategoryLabels: Record<string, string> = {
  variables: "Variables",
  conditions: "Conditions",
  loops: "Loops",
  functions: "Functions",
  arrays: "Arrays",
  searching: "Searching",
  stacks: "Stacks",
  hashing: "Hashing",
  "sql-queries": "SQL queries",
};

export const challengeCategories = [
  "arrays",
  "searching",
  "stacks",
  "hashing",
  "sql-queries",
] as const;
