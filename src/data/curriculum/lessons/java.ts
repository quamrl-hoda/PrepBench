import type { LessonBody } from "@/types/curriculum";

export const javaFoundationLessons: Record<string, LessonBody> = {
  "java:what-java-is": {
    depth: "full",
    introduction:
      "Java is a statically typed language. You name types in the source. The compiler checks them before the program runs. The usual result is bytecode, which a Java Virtual Machine executes. Spring Boot is a framework, not the language.",
    theorySections: [
      {
        level: "beginner",
        heading: "Language and platform",
        body: `A \`.java\` file declares classes. \`javac\` compiles a class to a \`.class\` file of bytecode. \`java\` starts a JVM and runs a class that has a \`main\` method.

The same bytecode can run on different operating systems when a JVM is installed there. That is the practical meaning of "write once, run anywhere" for this course: you still need a JVM on the machine that runs the program.

> **Note:** The JDK is the kit you install to compile and run. The next topics separate the commands.`,
      },
      {
        level: "intermediate",
        heading: "What static typing changes",
        body: `A variable has a declared type. Assigning a \`String\` to an \`int\` variable is a compile error, not a surprise at the line that uses it.

That check does not prove the program is correct. It does catch a class of mistakes before the program starts. Python, which you may have seen already, reports many of those mistakes only when that line runs.`,
      },
      {
        level: "advanced",
        heading: "Frameworks are optional",
        body: "A bank service might use Spring. A class exercise should not. The language is the classes, methods, and types. A framework supplies libraries and a startup convention. If you cannot compile a class with `main`, a framework will not make the language clearer.",
      },
    ],
    codeExamples: [
      {
        title: "The smallest class",
        language: "java",
        code: 'public class Hello {\n    public static void main(String[] args) {\n        System.out.println("Hello");\n    }\n}\n',
        expectedOutput: "Hello",
        steps: [
          "The file is named Hello.java because the public class is Hello.",
          "main is the method the JVM calls to start the program.",
          "System.out.println writes a line to standard output.",
        ],
        explanation: "javac Hello.java writes Hello.class. java Hello runs it. You pass the class name to java, not the file name.",
      },
    ],
    realWorldExamples: [
      {
        title: "A long-lived service",
        body: "Many internal services are Java because the type checker, the build tools, and the existing libraries matter for code that several teams will edit for years. The service is still a set of classes running on a JVM.",
      },
    ],
    commonMistakes: [
      {
        title: "Treating Spring as Java",
        body: "Annotations and dependency injection are framework features. The compiler and the JVM do not require them.",
      },
      {
        title: "Naming the file differently from the public class",
        body: "If the public class is Hello, the file must be Hello.java. A mismatch is a compile error.",
      },
    ],
    bestPractices: [
      "Learn javac and java before a framework.",
      "Read the declared types. They are part of the design.",
      "Keep one public class in a file, matching the file name.",
    ],
    keyTakeaways: [
      "Java is statically typed.",
      "Bytecode runs on a JVM.",
      "Frameworks are optional libraries.",
    ],
    revision: {
      definition: "Java source declares types. javac emits bytecode. A JVM runs it.",
      concepts: ["Static typing", "Bytecode", "main"],
      syntax: "public static void main(String[] args)",
      summary: "Compile with javac, run the class with java, and keep framework names out of the language definition.",
      points: ["File name matches the public class", "java takes a class name", "Spring is not the language"],
    },
    questions: [
      {
        kind: "conceptual",
        prompt: "What does the JVM execute?",
        answer: "Bytecode in .class files, not the .java source. javac produces the bytecode. The java command starts a JVM that loads the class you name.",
      },
      {
        kind: "interview",
        prompt: "Why can the same class file run on Linux and Windows?",
        answer:
          "The class file is bytecode for the JVM, not machine code for one processor. Each operating system supplies its own JVM, which turns that bytecode into local calls. You still install a JVM on both machines.",
      },
    ],
  },
  "java:writing-and-compiling": {
    depth: "full",
    introduction:
      "Compiling and running are two steps. The compiler checks the source and writes bytecode. It does not run your program. You start the program with a second command.",
    theorySections: [
      {
        level: "beginner",
        heading: "Two commands",
        body: `From the folder that contains \`Hello.java\`:

\`\`\`bash
javac Hello.java
java Hello
\`\`\`

The first command writes \`Hello.class\` if the source is valid. The second starts the JVM at \`Hello\`.

> **Warning:** \`java Hello.java\` is a newer shortcut on some JDKs. This course uses the two-step form so you can see the class file.`,
      },
      {
        level: "intermediate",
        heading: "What main must look like",
        body: "`main` is `public static void main(String[] args)`. `public` lets the launcher call it. `static` means no instance exists yet. `void` means it does not return a value to the launcher. `String[] args` receives command-line arguments. A method with a different signature is a different method, and the JVM will not treat it as the entry point.",
      },
      {
        level: "advanced",
        heading: "Where errors show up",
        body: "A missing semicolon or a type mismatch is a compiler error. You get no class file, or you get no new class file, until it is fixed. An exception printed after `java Hello` happened at runtime. Read which command failed before you change the code.",
      },
    ],
    codeExamples: [
      {
        title: "Compile, then run",
        language: "bash",
        code: "javac Hello.java\njava Hello\n",
        expectedOutput: "Hello",
        steps: [
          "javac reads Hello.java and writes Hello.class.",
          "java loads the Hello class and calls main.",
          "The output is whatever main prints.",
        ],
        explanation: "If javac prints an error, do not run java yet. Fix the line it names and compile again.",
      },
    ],
    realWorldExamples: [
      {
        title: "A small internal tool",
        body: "Teams still ship a main class for a one-off import or a migration. The build later wraps that class, but the entry point remains a method with this signature.",
      },
    ],
    commonMistakes: [
      {
        title: "Passing the file name to java",
        body: "java Hello.class is not the usual form. java Hello is. The command wants the class name.",
      },
      {
        title: "Editing the file and running the old class",
        body: "If you skip javac, java runs the previous bytecode. Compile after every source change while you are learning the commands.",
      },
    ],
    bestPractices: [
      "Compile, read errors, then run.",
      "Keep the class and the file name identical.",
      "Use the standard main signature until you know why you would change it.",
    ],
    keyTakeaways: [
      "javac writes bytecode.",
      "java runs a class.",
      "main is the entry point.",
    ],
    revision: {
      definition: "javac checks source and writes a class file. java runs that class.",
      concepts: ["Two-step workflow", "main signature", "Compiler errors versus runtime errors"],
      syntax: "javac Hello.java\njava Hello",
      summary: "Fix compiler errors before you run. Pass the class name to java.",
      points: ["A different main signature is not the entry point", "Recompile after edits", "The class file is the program the JVM runs"],
    },
    questions: [
      {
        kind: "conceptual",
        prompt: "Why is main static?",
        answer: "The JVM needs a method it can call without constructing an object first. static means the method belongs to the class, so the launcher can call Hello.main without new Hello().",
      },
      {
        kind: "interview",
        prompt: "You changed a print statement but the terminal still shows the old text. What do you check?",
        answer: "Check that javac ran after the edit and succeeded. java runs the class file, not the editor buffer. Also check that you are in the directory that contains the class you just compiled.",
      },
    ],
  },
  "java:variables-and-types": {
    depth: "full",
    introduction:
      "A Java variable has a declared type. Primitive types such as `int` and `boolean` hold the value. `String` is a class, so a variable holds a reference. Local variables must be assigned before they are read.",
    theorySections: [
      {
        level: "beginner",
        heading: "Declarations",
        body: `A declaration names the type and the variable:

\`\`\`java
int count = 3;
String name = "Ada";
boolean open = true;
\`\`\`

\`int\` is a whole number. \`boolean\` is \`true\` or \`false\`. \`String\` is text. The quotes make a string. Without quotes, \`Ada\` would be read as a variable name.

> **Note:** Local variables do not get a default value. Reading one before assignment is a compile error.`,
      },
      {
        level: "intermediate",
        heading: "Copying a value versus copying a reference",
        body: "Assigning an `int` copies the number. Changing one variable later does not change the other. Assigning a reference copies the pointer, not the object. Two variables can point at one `StringBuilder`, and a change through either name is visible to both. `String` itself is immutable, so methods such as `toUpperCase` return a new string rather than editing the old one.",
      },
      {
        level: "advanced",
        heading: "Choosing a type",
        body: "Use `int` for counts that fit in range. Use `long` when the count can grow past about two billion. Avoid `double` for money: binary floating point cannot represent every decimal. Store cents as an integer, or use `BigDecimal`, when the value is currency. The type is a decision about the data, not a decoration.",
      },
    ],
    codeExamples: [
      {
        title: "A primitive copy",
        language: "java",
        code: "int count = 3;\nint other = count;\ncount = count + 1;\nSystem.out.println(other);\n",
        expectedOutput: "3",
        steps: [
          "count holds 3.",
          "other receives a copy of that number.",
          "Adding 1 rebinds count only, so other is still 3.",
        ],
        explanation: "If these were two references to one mutable object, a change through count would show up through other. An int does not work that way.",
      },
    ],
    realWorldExamples: [
      {
        title: "A request field",
        body: "A request object uses types so a quantity is an int and an email is a String. A missing or mistyped field fails at compile time or at validation, instead of in the middle of a calculation.",
      },
    ],
    commonMistakes: [
      {
        title: "Comparing strings with ==",
        body: "This topic's values include String. == on objects compares references, not characters. Use equals for text. The operators topic goes further. Remember the rule as soon as you store a name.",
      },
      {
        title: "Using double for money",
        body: "0.1 cannot be stored exactly in binary floating point. Totals drift. Use an integer number of cents or BigDecimal.",
      },
    ],
    bestPractices: [
      "Declare the narrowest type that matches the data.",
      "Initialize locals where you declare them.",
      "Treat String as immutable text and primitives as copied values.",
    ],
    keyTakeaways: [
      "Types are declared.",
      "Primitives are copied.",
      "References can be shared.",
    ],
    revision: {
      definition: "A Java variable has a type. Primitives store values. Class types store references.",
      concepts: ["int, boolean, String", "Assignment copies", "Locals must be initialized"],
      syntax: 'int count = 3;\nString name = "Ada";',
      summary: "The compiler checks assignments against the declared type. int copies the number. String variables share references to immutable text.",
      points: ["No default for local variables", "String methods return new strings", "Do not use double for currency"],
    },
    questions: [
      {
        kind: "conceptual",
        prompt: "After int other = count, you add 1 to count. What happens to other?",
        answer: "other keeps the copied number. Assigning an int copies the value. Later changes to count do not change other.",
      },
      {
        kind: "interview",
        prompt: "Why is double a poor type for a price?",
        answer:
          "Binary floating point cannot represent every decimal fraction. Sums of prices can be off by fractions of a cent. Store an integer number of the smallest unit, or use BigDecimal with an explicit scale.",
      },
    ],
  },
};
