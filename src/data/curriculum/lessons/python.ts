import type { LessonBody } from "@/types/curriculum";

export const pythonFoundationLessons: Record<string, LessonBody> = {
  "python:introduction-to-python": {
    depth: "full",
    introduction:
      "Python is a general-purpose programming language. You write instructions in a `.py` file, and the usual interpreter, CPython, carries them out. A library such as Django sits on top of Python. It is not a different language.",
    theorySections: [
      {
        level: "beginner",
        heading: "What this concept is",
        body: `Python was designed so a short program reads close to the steps you would write down.

You use it for three everyday jobs:

- Small scripts that rename files or clean a spreadsheet
- Web services and APIs
- Data work, including notebooks

> **Note:** The language, the interpreter, and a framework are three different things. Naming them separately keeps later lessons clear.`,
      },
      {
        level: "intermediate",
        heading: "Why it matters",
        body: `Teams pick Python when a program should be readable by the next person who opens the file. The same language covers a one-off script and a long-running service, so you do not switch languages when the job grows.

| Piece | What it is |
| --- | --- |
| Python | The language: syntax and the standard library |
| CPython | The usual program that runs \`.py\` files |
| A framework | Extra libraries, such as Django or FastAPI |

A framework does not replace the language. If you can read a function and a loop, you can read code in any of those libraries.`,
      },
      {
        level: "advanced",
        heading: "How a program actually runs",
        body: `CPython reads your source and compiles it to an internal form called bytecode, then a virtual machine executes that bytecode. You do not manage that step yourself when you run \`python3 file.py\`.

Other interpreters exist, including PyPy. This course assumes CPython, which is what python.org and most class machines install.

> **Important:** Python 2 is retired. A version line that starts with \`Python 2\` is the wrong interpreter for every lesson here.`,
      },
    ],
    codeExamples: [
      {
        title: "A program with one job",
        language: "python",
        code: 'print("PrepBench")\n',
        expectedOutput: "PrepBench",
        steps: [
          "print is a function that writes to standard output.",
          "The quotes make PrepBench a string, not a name.",
          "The interpreter writes the text and a newline.",
        ],
        explanation:
          "Save this as hello.py and run it with python3 hello.py. The file is the program. There is no class and no framework.",
      },
    ],
    realWorldExamples: [
      {
        title: "A check beside a spreadsheet",
        body: "A campus placement cell often starts with a Python script that opens a CSV of applicants, skips blank rows, and prints how many records are missing an email. That script is Python. The website they build later can be a framework, still written in Python.",
      },
    ],
    commonMistakes: [
      {
        title: "Calling a framework the language",
        body: "Saying “I know Django, so I know a different Python” mixes a library with the language. The lessons in this subject are about the language first.",
      },
      {
        title: "Installing a product and skipping the interpreter",
        body: "An editor, a notebook site, or an online IDE can hide which Python is running. The next topic shows how to ask the interpreter for its version.",
      },
    ],
    bestPractices: [
      "Say Python for the language, CPython for the usual interpreter, and the library name for a framework.",
      "Start with a file and python3 before you adopt a framework.",
      "Use Python 3 for every example in this subject.",
    ],
    keyTakeaways: [
      "Python is a language, not a single product.",
      "CPython is the usual interpreter.",
      "Frameworks sit on top of the language.",
    ],
    revision: {
      definition: "Python is a general-purpose language. CPython is the usual program that runs it.",
      concepts: ["Language versus interpreter", "Frameworks are libraries", "Python 3 is current"],
      syntax: 'print("PrepBench")',
      summary: "Write a .py file, run it with python3, and keep framework names separate from the language.",
      points: ["print writes a line", "Python 2 is retired", "Django is not a dialect of Python"],
    },
    questions: [
      {
        kind: "conceptual",
        prompt: "What is the difference between Python and CPython?",
        answer:
          "Python is the language. CPython is the usual interpreter: the program that reads a .py file and executes it. Other interpreters exist, but class machines and python.org give you CPython.",
      },
      {
        kind: "interview",
        prompt: "A teammate says the service is written in Django, so it is not Python. How do you answer?",
        answer:
          "Django is a Python web framework. The service is Python code plus that library. The language rules for functions, types, and errors are still Python.",
      },
    ],
  },
  "python:features-of-python": {
    depth: "full",
    introduction:
      "A few choices show up in almost every Python file. Indentation marks blocks. Values carry their types. The standard library already includes files, JSON, dates, and more, so many scripts need no extra install.",
    theorySections: [
      {
        level: "beginner",
        heading: "What you notice on day one",
        body: `Blocks are indented, usually by four spaces. A colon ends a header such as \`if\` or \`def\`, and the indented lines belong to that header.

Names are bound to objects. The object has the type. The name does not declare one.

> **Tip:** Prefer four spaces. Mixing tabs and spaces is a different program, not a style detail, because indentation is syntax.`,
      },
      {
        level: "intermediate",
        heading: "Dynamic typing, in practice",
        body: `A name can refer to a number and later to text:

\`\`\`python
value = 3
value = "3"
\`\`\`

That second line is legal. It is also a common source of bugs, because later code may expect a number. The language will not warn you at the assignment. It fails when you use the value in a way that type does not support, often with \`TypeError\`.

You can add optional type annotations for readers and tools. They do not change this runtime rule.`,
      },
      {
        level: "advanced",
        heading: "The standard library is part of the language experience",
        body: "Batteries included means modules such as `pathlib`, `json`, `datetime`, and `csv` ship with the interpreter. Reaching for a third-party package before checking the standard library adds an install step you may not need. That matters in scripts, classrooms, and locked-down machines.",
      },
    ],
    codeExamples: [
      {
        title: "Indentation is the block",
        language: "python",
        code: 'limit = 10\nif limit > 0:\n    print("room left")\nprint("done")\n',
        expectedOutput: "room left\ndone",
        steps: [
          "limit is bound to the integer 10.",
          "The indented print runs only when the condition is true.",
          "The final print is not indented, so it runs either way.",
        ],
        explanation: "Move the second print to the same indent as the first and it becomes part of the if. The meaning changes with the spaces.",
      },
    ],
    realWorldExamples: [
      {
        title: "A report with no extra install",
        body: "A reporting script can read JSON and write a CSV using only the standard library. The team does not wait for a package approval to answer a one-off question.",
      },
    ],
    commonMistakes: [
      {
        title: "Treating indentation as decoration",
        body: "In Python the indent is the block. A line that looks “inside” the if but is not indented is outside it.",
      },
      {
        title: "Assuming a name keeps a type",
        body: "Rebinding a name to a different kind of value is allowed. Code that later adds numbers will fail if the name now holds text.",
      },
    ],
    bestPractices: [
      "Indent with four spaces.",
      "Keep a name on one kind of value unless you have a reason to rebind it.",
      "Check the standard library before adding a dependency.",
    ],
    keyTakeaways: [
      "Indentation is syntax.",
      "Types live on values, not on the name.",
      "The standard library covers everyday tasks.",
    ],
    revision: {
      definition: "Python uses indentation for blocks and lets a name refer to values of different types over time.",
      concepts: ["Significant indentation", "Dynamic typing", "Standard library"],
      syntax: "if limit > 0:\n    print(\"room left\")",
      summary: "The colon starts a block. The indent is the block. The standard library is already installed with the interpreter.",
      points: ["Four spaces", "TypeError happens at use, not at rebinding", "pathlib and json need no pip install"],
    },
    questions: [
      {
        kind: "conceptual",
        prompt: "Why can a mis-indented line change what a Python program does?",
        answer: "Indentation defines which lines belong to a header such as if or def. A line that returns to the outer indent is no longer inside that block.",
      },
      {
        kind: "interview",
        prompt: "Does a type annotation stop Python from binding a string to a name that previously held an int?",
        answer:
          "No. Annotations are for readers and external tools. At runtime the name is rebound and the object carries the type. A later operation may raise TypeError.",
      },
    ],
  },
  "python:installing-python": {
    depth: "full",
    introduction:
      "Install a current Python 3, then confirm the command you type is the interpreter you expect. A machine can have more than one Python. The name on your PATH decides which one runs.",
    theorySections: [
      {
        level: "beginner",
        heading: "Check the interpreter",
        body: `After installing from [python.org](https://www.python.org/downloads/) or your system package manager, run:

\`\`\`bash
python3 --version
\`\`\`

The line should start with \`Python 3\`. If the command is missing, the install did not put \`python3\` on your PATH, or you are typing a name that this system does not use.

> **Warning:** Some systems still ship an older Python for their own tools. Do not replace that system Python. Install a separate interpreter and call it by the versioned command.`,
      },
      {
        level: "intermediate",
        heading: "Why a virtual environment exists",
        body: "A virtual environment is a folder that holds an interpreter and the packages for one project. Installing a package there does not change the packages another project sees. You create one per project, activate it, and install only what that project imports.",
      },
      {
        level: "advanced",
        heading: "Editors can point at a different Python",
        body: "An IDE may run a selected interpreter while the terminal runs another. If a script works in the editor and fails in the terminal, compare `python3 --version` in the terminal with the interpreter path shown in the editor. They need to be the same major version for the course exercises.",
      },
    ],
    codeExamples: [
      {
        title: "Confirm the version",
        language: "bash",
        code: "python3 --version\n",
        expectedOutput: "Python 3.12.3",
        steps: [
          "python3 selects the Python 3 interpreter on your PATH.",
          "--version prints the version and exits.",
          "Your patch number can differ. The major version should be 3.",
        ],
        explanation: "A line that starts with Python 2 means the command is the wrong interpreter. On Windows the installed launcher may be the py command instead.",
      },
    ],
    realWorldExamples: [
      {
        title: "Shared classroom machines",
        body: "Students on a lab computer avoid breaking a global install by creating a virtual environment inside the project folder. Each assignment then has its own packages.",
      },
    ],
    commonMistakes: [
      {
        title: "Trusting the logo instead of the command",
        body: "A successful installer window does not prove that the terminal runs that interpreter. Always ask with python3 --version.",
      },
      {
        title: "Installing packages into the system interpreter",
        body: "A global install can clash with the operating system or with another course. Use a virtual environment for project packages.",
      },
    ],
    bestPractices: [
      "Verify the version in the same terminal you will use to run files.",
      "Keep the system Python untouched.",
      "Create one virtual environment per project.",
    ],
    keyTakeaways: [
      "python3 --version tells you what will run.",
      "A machine can hold more than one interpreter.",
      "Virtual environments isolate packages.",
    ],
    revision: {
      definition: "The command name selects the interpreter. A virtual environment isolates one project's packages.",
      concepts: ["PATH", "python3 versus python", "Virtual environments"],
      syntax: "python3 --version",
      summary: "Install Python 3, confirm the version from the terminal, and keep project packages in a virtual environment.",
      points: ["The version line must start with Python 3", "Do not replace the OS Python", "The editor and the terminal can disagree"],
    },
    questions: [
      {
        kind: "conceptual",
        prompt: "You installed Python, but python3 --version says the command is not found. What does that mean?",
        answer:
          "The terminal cannot see an executable named python3 on PATH. The installer may have used a different command, or the PATH was not updated. The files can exist on disk and still be invisible to that terminal.",
      },
      {
        kind: "interview",
        prompt: "Why do projects use virtual environments instead of installing every package globally?",
        answer:
          "Two projects can need different versions of the same library. A virtual environment gives each project its own package set so an install in one does not change the other, and it avoids modifying the interpreter the operating system may rely on.",
      },
    ],
  },
  "python:python-syntax": {
    depth: "full",
    introduction:
      "A Python file is a sequence of statements. A statement usually sits on its own line. Comments start with `#` and are for people. A colon introduces a block, and the following indented lines belong to it.",
    theorySections: [
      {
        level: "beginner",
        heading: "Statements, comments, and names",
        body: `This line binds a name:

\`\`\`python
score = 1
\`\`\`

This line is a comment. The interpreter ignores it:

\`\`\`python
# score starts at one
\`\`\`

Names use lowercase words separated by underscores: \`room_count\`, not \`roomCount\`, in ordinary Python style. The language accepts both. The style keeps files consistent.`,
      },
      {
        level: "intermediate",
        heading: "How a block works",
        body: `Headers that open a block end with a colon: \`if\`, \`elif\`, \`else\`, \`for\`, \`while\`, \`def\`, and \`class\`. The block continues while the indent stays deeper than the header. The block ends when the indent returns.

Blank lines do not end a block. Indentation does.

> **Warning:** A tab can look like four spaces and still be a different character. Pick spaces and stay with them.`,
      },
      {
        level: "advanced",
        heading: "One statement, and the cases that look like more",
        body: "You can put two statements on one line with a semicolon. Do not. It hides the shape of the program. A backslash or an unclosed bracket can continue a statement onto the next line. Prefer breaking inside parentheses, where the continuation is obvious.",
      },
    ],
    codeExamples: [
      {
        title: "A block and a comment",
        language: "python",
        code: 'limit = 10  # seats still open\nif limit > 0:\n    print("room left")\n',
        expectedOutput: "room left",
        steps: [
          "The comment after the assignment is ignored.",
          "The if header ends with a colon.",
          "print is indented, so it belongs to the if.",
        ],
        explanation: "If limit were 0, the program would print nothing. The comment would still not run.",
      },
    ],
    realWorldExamples: [
      {
        title: "Review comments",
        body: "Reviewers look at indentation first. A mis-indented line is a behavior change. A comment that restates the next line adds noise. A comment that says why a limit exists is useful.",
      },
    ],
    commonMistakes: [
      {
        title: "Forgetting the colon",
        body: "if limit > 0 without a colon is a syntax error. The block never starts.",
      },
      {
        title: "Commenting out the wrong line",
        body: "A # comments out the rest of that line only. The next line still runs.",
      },
    ],
    bestPractices: [
      "One statement per line.",
      "Four spaces per indent level.",
      "Write comments for reasons, not for what the next line already says.",
    ],
    keyTakeaways: [
      "Colons introduce blocks.",
      "Indentation is the block.",
      "Comments do not execute.",
    ],
    revision: {
      definition: "Statements run in order. A colon plus an indent groups the following lines into a block.",
      concepts: ["Statements", "Comments", "Blocks"],
      syntax: "if limit > 0:\n    print(\"room left\")",
      summary: "End a header with a colon, indent the block, and use # for comments.",
      points: ["# ignores the rest of the line", "Blank lines do not end a block", "snake_case is the usual style"],
    },
    questions: [
      {
        kind: "conceptual",
        prompt: "What ends a block in Python?",
        answer: "The block ends when a following line returns to the indentation of the header, or when the file ends. A blank line does not end it.",
      },
      {
        kind: "interview",
        prompt: "Why do style guides reject a semicolon between two statements?",
        answer: "The language allows it, but two statements on one line are easy to miss in review. One statement per line matches the way blocks and diffs are read.",
      },
    ],
  },
  "python:first-python-program": {
    depth: "full",
    introduction:
      "A first program reads a line, makes a decision, and prints a result. Save a file, run it with `python3 file.py`, and watch standard output. `input` returns text. `print` writes a line.",
    theorySections: [
      {
        level: "beginner",
        heading: "From file to output",
        body: `Create \`hello.py\` with a print, then run:

\`\`\`bash
python3 hello.py
\`\`\`

The terminal shows whatever print wrote. If you see a syntax error, the interpreter stopped before running the file. Read the line number it prints.

> **Note:** \`input\` always returns a string, even when the person types digits.`,
      },
      {
        level: "intermediate",
        heading: "Text and numbers",
        body: `Convert with \`int\` only when you need a number. If the text is not an integer, \`int\` raises \`ValueError\`. Later lessons handle that on purpose. For this program, type a whole number when the prompt asks for one.

An f-string inserts values into text: \`f"Hello, {name}"\`. The braces are placeholders. They are not printed.`,
      },
      {
        level: "advanced",
        heading: "What the program is not doing",
        body: "This program does not open a window, start a server, or keep running after the last line. It starts, reads, prints, and exits. That is the right shape for a first program. Long-running programs are a later topic, and they are still made of the same statements.",
      },
    ],
    codeExamples: [
      {
        title: "Hello with a name",
        language: "python",
        code: 'name = input("Name: ")\nprint(f"Hello, {name}")\n',
        expectedOutput: "Name: Ada\nHello, Ada",
        steps: [
          "input prints the prompt and waits for a line.",
          "The line is bound to name as text, without the newline.",
          "The f-string inserts name and print writes the greeting.",
        ],
        explanation: "If you press Enter immediately, name is an empty string and the program prints Hello, followed by nothing. That is valid text.",
      },
    ],
    realWorldExamples: [
      {
        title: "A status check",
        body: "Operations teams still ship small Python programs that ask for a hostname or a ticket id and print one status line. The pattern is the same: read text, decide, print.",
      },
    ],
    commonMistakes: [
      {
        title: "Doing arithmetic on the result of input",
        body: "input returns text. name + 1 is a TypeError. Convert with int first when the value is a count.",
      },
      {
        title: "Running the editor instead of the file",
        body: "Saving the file does not run it. The python3 command runs it.",
      },
    ],
    bestPractices: [
      "Keep the first program in one file.",
      "Print the result you care about so you can see it.",
      "Convert text to a number at the boundary, once.",
    ],
    keyTakeaways: [
      "python3 file.py runs a file.",
      "input returns text.",
      "An f-string inserts values into the printed line.",
    ],
    revision: {
      definition: "A first program reads text with input, optionally converts it, and writes a line with print.",
      concepts: ["Running a file", "input returns str", "f-strings"],
      syntax: 'name = input("Name: ")\nprint(f"Hello, {name}")',
      summary: "Run the file with python3. Treat input as text until you convert it.",
      points: ["Empty input is an empty string", "int raises ValueError on bad text", "The program ends after the last line"],
    },
    questions: [
      {
        kind: "conceptual",
        prompt: "A student types 10 at an input prompt and then writes count + 1. Why can that fail?",
        answer: "input returns the characters 1 and 0 as a string. Adding 1 to a string raises TypeError. int(count) builds a number first.",
      },
      {
        kind: "interview",
        prompt: "Where should a script convert form text into a number, and why only once?",
        answer:
          "Convert at the boundary, where the text enters the program. Later code then works with a number. Converting in several places hides which value is still text and duplicates the error handling.",
      },
    ],
  },
};
