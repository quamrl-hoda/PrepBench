import type { LessonBody } from "@/types/curriculum";

export const dsaFoundationLessons: Record<string, LessonBody> = {
  "dsa:big-o-notation": {
    depth: "full",
    introduction:
      "Big-O names an upper bound on how work grows as the input grows. It is not a stopwatch reading. $O(1)$ does not mean fast. It means the work does not grow with $n$, past some point, up to a constant factor.",
    theorySections: [
      {
        level: "beginner",
        heading: "What n is",
        body: `Say what $n$ counts before you name a bound. It might be the number of items, characters, nodes, or edges.

Common bounds:

- $O(1)$: the work stays flat as $n$ grows
- $O(\\log n)$: each step throws away a fraction of the input, as in binary search
- $O(n)$: one pass
- $O(n^2)$: a loop inside a loop over the same $n$

> **Note:** Drop lower terms and constant factors. $3n + 20$ is $O(n)$. The 3 and the 20 do not change the name of the growth.`,
      },
      {
        level: "intermediate",
        heading: "How to read a loop",
        body: `Two separate loops over $n$ are still $O(n)$. They are one pass, then another pass. A loop inside a loop, each running $n$ times, is $O(n^2)$ because the inner body runs about $n \\times n$ times.

A function call inside the loop counts too. If the call scans the whole list, the loop is not $O(n)$ anymore.

$$
T(n) = O(n)
$$

That line is a claim about growth, not a measurement of milliseconds.`,
      },
      {
        level: "advanced",
        heading: "What Big-O leaves out",
        body: "Big-O hides constants and the cost of a cache miss. An $O(n)$ scan of an array is often faster than an $O(n)$ walk of pointer-chasing nodes because the array is contiguous. Use Big-O to reject a design that will not scale. Measure when two $O(n)$ designs compete and the constant matters.",
      },
    ],
    codeExamples: [
      {
        title: "Nested visits",
        language: "python",
        code: "def pairs(items):\n    found = []\n    for a in items:\n        for b in items:\n            found.append((a, b))\n    return found\n",
        steps: [
          "The outer loop runs once per item.",
          "The inner loop runs once per item for every outer step.",
          "For n items the body runs n times n times.",
        ],
        explanation: "The growth is O(n^2). Building the list of pairs really does produce n squared tuples, so the bound is tight for this function.",
      },
    ],
    realWorldExamples: [
      {
        title: "Autocomplete",
        body: "Checking a prefix by scanning every stored word is linear in the dictionary. A structure that jumps down a tree of prefixes is closer to the length of the prefix. The bound tells you which design survives a large dictionary.",
      },
    ],
    commonMistakes: [
      {
        title: "Calling two loops quadratic",
        body: "One loop after another is O(n) + O(n), which is O(n). Nested loops over the same collection are the quadratic case.",
      },
      {
        title: "Forgetting to name n",
        body: "O(n) is meaningless until you say whether n is users, bytes, or edges. A graph algorithm often has both n and m.",
      },
    ],
    bestPractices: [
      "State what n counts.",
      "Drop constants when you name the bound.",
      "Look inside called functions before you finish the bound.",
    ],
    keyTakeaways: [
      "Big-O describes growth, not a timer.",
      "Nested loops over n are O(n^2).",
      "Separate loops stay linear.",
    ],
    revision: {
      definition: "Big-O is an upper bound on growth as n gets large, ignoring constants and lower terms.",
      concepts: ["O(1)", "O(log n)", "O(n)", "O(n^2)"],
      syntax: "for a in items:\n    for b in items:\n        ...",
      summary: "Name n. Nested full scans multiply. Sequential scans add, and addition of the same bound does not change it.",
      points: ["O(1) is not a promise of speed", "3n + 20 is O(n)", "Constants still matter when you measure"],
    },
    questions: [
      {
        kind: "conceptual",
        prompt: "Is O(1) always faster than O(n)?",
        answer:
          "No. Big-O ignores constants. A huge constant-time step can be slower than a short linear scan for the n you actually have. O(1) only says the work does not grow with n.",
      },
      {
        kind: "interview",
        prompt: "A function loops over a list and calls a helper that also loops over the same list. What is the bound?",
        answer: "O(n^2), if both loops run n times. The helper's scan is the inner cost. You have to open the helper. The outer loop alone is not the whole story.",
      },
    ],
  },
  "dsa:arrays": {
    depth: "full",
    introduction:
      "An array stores items in contiguous slots. The address of item $i$ is the base address plus $i$ times the size of one item. That formula is why reading by index is $O(1)$. Inserting in the middle is not, because later items must move.",
    theorySections: [
      {
        level: "beginner",
        heading: "Index versus scan",
        body: `Indexes start at 0 in the languages this course uses for examples. \`nums[1]\` is the second item. The read does not walk from the start.

A Python list is a dynamic array: it grows by allocating a larger block and copying. Most appends are cheap. The occasional append that copies the block is expensive. Across many appends, the average cost stays constant.

> **Note:** Contiguous layout is also why arrays are friendly to CPU caches. Items you will read next are often already nearby.`,
      },
      {
        level: "intermediate",
        heading: "Where the cost goes",
        body: `Inserting at index 0 shifts every later item. That is $O(n)$. Appending at the end of a dynamic array is $O(1)$ on average because shifts do not happen and copies are rare.

If you need many inserts at the front, an array is the wrong structure. A later topic covers linked lists and deques for that pattern.`,
      },
      {
        level: "advanced",
        heading: "Static arrays and dynamic arrays",
        body: "A static array has a fixed capacity. Writing past the end is an error. A dynamic array hides that limit by resizing, usually by a constant factor such as doubling. Doubling is what keeps the average append cheap: the copy of n items is charged across the n appends that filled the previous block. The index formula does not change after a resize. Only the base address does.",
      },
    ],
    codeExamples: [
      {
        title: "Read by index",
        language: "python",
        code: "nums = [4, 8, 15]\nprint(nums[1])\n",
        expectedOutput: "8",
        steps: [
          "The list holds three integers in order.",
          "Index 1 is the second slot.",
          "The read uses the index formula. It does not scan 4 first.",
        ],
        explanation: "nums[3] would raise IndexError. The formula only works inside the current length.",
      },
    ],
    realWorldExamples: [
      {
        title: "A pixel buffer",
        body: "An image is an array because pixel (x, y) must be addressable without scanning the pixels before it. The index is y times the width plus x.",
      },
    ],
    commonMistakes: [
      {
        title: "Inserting at the front in a loop",
        body: "Each insert shifts the whole list. Doing it n times is quadratic. Append, then reverse, or use a structure built for front inserts.",
      },
      {
        title: "Assuming every append is instant",
        body: "Most are. The resize that copies the block is not. Average cost and worst-case cost are different claims.",
      },
    ],
    bestPractices: [
      "Use an index when you know the position.",
      "Append when the order of arrival is the order you want.",
      "Treat a middle insert as a shift, and say so in the bound.",
    ],
    keyTakeaways: [
      "Indexing is O(1).",
      "A middle insert shifts later items.",
      "Dynamic arrays make most appends cheap.",
    ],
    revision: {
      definition: "An array places items in contiguous slots so index i is a constant-time address calculation.",
      concepts: ["O(1) index", "O(n) insert in the middle", "Amortized append"],
      syntax: "nums = [4, 8, 15]\nprint(nums[1])",
      summary: "Read by index. Avoid shifting the whole array in a loop. Appends are cheap on average because resizes are rare.",
      points: ["Index 0 is the first item", "IndexError is past the length", "Cache locality is a constant-factor win"],
    },
    questions: [
      {
        kind: "conceptual",
        prompt: "Why is reading nums[i] O(1) while inserting at the front is O(n)?",
        answer:
          "The address of index i is base plus i times the item size, so the read does not depend on how many items sit in front. Inserting at the front must move every current item one slot to the right.",
      },
      {
        kind: "interview",
        prompt: "How can append be O(1) on average if a resize copies every item?",
        answer:
          "Resizes are rare and usually double the capacity. The copy of n items is spread across the n appends that filled the previous block, so the average cost per append stays constant. A single append can still be O(n) when it triggers the copy.",
      },
    ],
  },
  "dsa:stacks": {
    depth: "full",
    introduction:
      "A stack is last-in, first-out. Push and pop happen at the same end. The most recently pushed item is the next one popped. A list's append and pop from the end implement that in $O(1)$.",
    theorySections: [
      {
        level: "beginner",
        heading: "LIFO",
        body: `Think of a stack of plates. You add and remove at the top. You do not pull from the bottom.

Use a stack when the latest unfinished task must be finished first: nested brackets, undo, and function calls.

> **Tip:** On a Python list, \`append\` and \`pop()\` with no index are the end operations. \`pop(0)\` is not a stack pop. It shifts the list.`,
      },
      {
        level: "intermediate",
        heading: "Matching brackets",
        body: "Scan the text. Push each opening bracket. On a closing bracket, pop and check that it matches. If you need to pop an empty stack, there is a closer with no opener. If the scan ends with items still on the stack, there is an opener with no closer. The stack remembers the openers that are still unresolved, in the order they must close.",
      },
      {
        level: "advanced",
        heading: "The call stack",
        body: "A function call pushes a frame. A return pops it. Recursion is that mechanism. Each call waits for the deeper call to finish, which is why the order is a stack. The depth is limited. A recursion that grows with n without a bound can overflow even when the algorithm is otherwise correct. An explicit stack in a loop is the same idea with storage you control.",
      },
    ],
    codeExamples: [
      {
        title: "Parentheses",
        language: "python",
        code: 'def balanced(text):\n    stack = []\n    for ch in text:\n        if ch == "(":\n            stack.append(ch)\n        elif ch == ")":\n            if not stack:\n                return False\n            stack.pop()\n    return not stack\n',
        expectedOutput: "True",
        steps: [
          "An opening parenthesis is pushed.",
          "A closing parenthesis pops one opener, or fails if the stack is empty.",
          "The string is balanced only when the stack is empty at the end.",
        ],
        explanation: "balanced('(())') returns True. balanced('(()') returns False because one opener remains. The snippet defines the function. Call it to see the boolean.",
      },
    ],
    realWorldExamples: [
      {
        title: "Undo",
        body: "An editor pushes each edit and pops it when the user undoes. The last edit is the first one reversed. That is a stack, even when the menu never uses the word.",
      },
    ],
    commonMistakes: [
      {
        title: "Popping from the front",
        body: "pop(0) on a list is O(n) and it removes the oldest item. That is a queue operation, and an inefficient one.",
      },
      {
        title: "Ignoring the empty stack",
        body: "pop on an empty list raises IndexError. The bracket checker treats that case as unbalanced instead of crashing.",
      },
    ],
    bestPractices: [
      "Push and pop at the same end.",
      "Decide what an empty pop means before you call pop.",
      "Name the stack after what it remembers, such as openers or undo frames.",
    ],
    keyTakeaways: [
      "A stack is LIFO.",
      "End operations on a dynamic array are O(1).",
      "Stacks match nested structure.",
    ],
    revision: {
      definition: "A stack returns the most recently pushed item first.",
      concepts: ["Push", "Pop", "LIFO", "Call stack"],
      syntax: "stack.append(ch)\nstack.pop()",
      summary: "Use the end of a list. Check for empty before you pop. Nested brackets and function calls are stacks.",
      points: ["pop() without an index", "Empty pop is an error unless you guard it", "Recursion uses the call stack"],
    },
    questions: [
      {
        kind: "conceptual",
        prompt: "Which item does pop return?",
        answer: "The item most recently pushed that has not yet been popped. Older items stay until the newer ones are gone.",
      },
      {
        kind: "interview",
        prompt: "How do you check whether parentheses are balanced with a stack?",
        answer:
          "Push opening brackets. For each closer, pop and match, failing if the stack is empty or the kind differs. Succeed only if the stack is empty after the scan. The stack holds the openers that still need a closer.",
      },
    ],
  },
};
