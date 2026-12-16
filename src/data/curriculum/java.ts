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
        ? [{ title: code.title, language: "java", code: code.code, explanation: code.explanation }]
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
    title: "The Java Platform",
    slug: "java-platform",
    description: "How Java source becomes bytecode and runs on a JVM.",
    learningObjectives: ["Separate the language from the JDK", "Compile and run a class", "Read a main method"],
    topics: [
      topic("what-java-is", "What Java Is", 14, "beginner", "Java is a statically typed language whose usual runtime is the Java Virtual Machine.", ["Describe static typing", "Name the JVM", "Separate Java from a framework such as Spring"], "Java source names types. The compiler checks those types before the program runs. The result is bytecode, which a JVM executes. Spring Boot is a framework, not the language.", "Language and platform", "A `.java` file declares classes. `javac` compiles them to `.class` files. `java` starts a JVM and runs a class that has a main method. The same bytecode can run on different operating systems when a JVM exists there.", null, "A bank service", "Many internal services are Java because the type checker and the long-term tooling matter more than a short script.", ["Java is statically typed", "Bytecode runs on a JVM", "Frameworks are optional"]),
      topic("jdk-jre-and-jvm", "JDK, JRE, and the JVM", 16, "beginner", "The JDK builds programs. The JVM runs them. Modern installs bundle the tools you need.", ["Install a JDK", "Tell javac from java", "See a version string"], "The JDK includes the compiler and the runtime. The older split that shipped a JRE without a compiler is less common for developers now. You still need to know which `java` is first on your PATH.", "Check the install", "`java -version` and `javac -version` should agree on the major version. An IDE can point at a different JDK than the terminal, which is a frequent source of \"it works in the editor\" bugs.", { title: "Version", code: "java -version\njavac -version", explanation: "Both commands should report the JDK you intend to use." }, "CI images", "A build image pins a JDK major version so local and CI compiles match.", ["The JDK includes the compiler", "The JVM runs bytecode", "PATH decides which java you get"]),
      topic("writing-and-compiling", "Writing and Compiling a Program", 18, "beginner", "A class with main is the smallest program you can compile and run.", ["Declare a class", "Write main", "Compile then run"], "The file name must match the public class name. `main` is `public static void main(String[] args)`. The compiler does not run the program. You do that in a second step.", "Two commands", "`javac Hello.java` writes `Hello.class`. `java Hello` runs it. You pass the class name, not the file name, to `java`.", { title: "Hello", code: "public class Hello {\n    public static void main(String[] args) {\n        System.out.println(\"Hello\");\n    }\n}", explanation: "javac produces bytecode. java starts the JVM at main." }, "A CLI tool", "Internal tools still ship as a main class before they grow into a service.", ["File name matches the public class", "Compile and run are separate", "main is the entry point"]),
    ],
  },
  {
    title: "Language Basics",
    slug: "language-basics",
    description: "Types, operators, and the statements that choose and repeat.",
    learningObjectives: ["Declare a typed variable", "Write a condition", "Loop over a known range"],
    topics: [
      topic("variables-and-types", "Variables and Types", 16, "beginner", "A Java variable has a declared type. Primitives and references behave differently.", ["Declare int and String", "See that String is a reference type", "Initialize before reading"], "Primitive types such as `int`, `double`, and `boolean` hold the value. `String` is a class, so a variable holds a reference. Local variables must be assigned before they are read. The compiler enforces that.", "Primitives and references", "Assigning an int copies the number. Assigning a reference copies the pointer, not the object. Two variables can point at one StringBuilder, and a mutation is visible through both.", { title: "Declarations", code: "int count = 3;\nString name = \"Ada\";\nboolean open = true;", explanation: "Each name has a type the compiler checks at every later assignment." }, "DTOs", "A request object uses types so a missing field fails at compile time or validation time, not as a surprise in the middle of a calculation.", ["Types are declared", "Primitives are copied", "References can be shared"]),
      topic("operators", "Operators", 14, "beginner", "Arithmetic, comparison, and logical operators are checked against the declared types.", ["Add numbers", "Compare with == for primitives", "Use && and ||"], "`==` on primitives compares values. `==` on objects compares references. String contents are compared with `equals`. `&&` and `||` stop early, like Python's and/or, but the operands must be booleans.", "Strings", "`name == \"Ada\"` can fail even when the text matches if the strings are different objects. `name.equals(\"Ada\")` compares the characters. Guard against null before calling equals, or use `\"Ada\".equals(name)`.", { title: "Equality", code: "String name = new String(\"Ada\");\nSystem.out.println(name.equals(\"Ada\"));", explanation: "equals compares contents. == would compare references and can be false here." }, "Money", "Currency math should not use double. Integer cents or BigDecimal avoid binary floating-point surprises.", ["== on objects is identity", "equals compares contents", "&& requires booleans"]),
      topic("control-flow", "Control Flow", 16, "beginner", "if, switch, for, and while are statements. A missing break in an old switch falls through.", ["Write if/else", "Use a for loop", "Prefer a switch on a finite set"], "if conditions are boolean, not truthy numbers. A for loop has init, test, and update. Enhanced for (`for (Item item : items)`) walks a collection when you do not need the index.", "switch", "Classic switch falls through until break. Newer switch expressions return a value and do not fall through. Use the form your codebase already uses, and do not mix them by accident.", { title: "Enhanced for", code: "int[] nums = {1, 2, 3};\nint sum = 0;\nfor (int n : nums) {\n    sum += n;\n}", explanation: "The loop binds n to each element. There is no index unless you write a counted for." }, "Order status", "A finite set of statuses is a switch or an enum, not a chain of string comparisons copied in three services.", ["Conditions are boolean", "Enhanced for walks items", "Know whether switch falls through"]),
    ],
  },
  {
    title: "Methods and Classes",
    slug: "methods-and-classes",
    description: "Methods, classes, and constructors are how Java programs group behavior.",
    learningObjectives: ["Write a method", "Construct an object", "Keep fields private"],
    topics: [
      topic("methods", "Methods", 16, "beginner", "A method has a return type, a name, and parameters. Overloading reuses a name with different parameters.", ["Declare a return type", "Pass arguments", "Overload a name carefully"], "Every method declares what it returns, or `void`. The compiler checks the return. Overloading is two methods with the same name and different parameter lists. It is not overriding.", "Static versus instance", "A static method belongs to the class and cannot use instance fields. `main` is static because no instance exists yet. Most behavior belongs on instances.", { title: "A method", code: "static int doubleIt(int n) {\n    return n * 2;\n}", explanation: "The return type is int. Forgetting return is a compile error, not a silent None." }, "Pricing", "A method `quote(Cart cart)` returns money. Callers do not reach into the cart's arithmetic themselves.", ["Return types are declared", "void returns nothing", "Overloading is not overriding"]),
      topic("classes-and-objects", "Classes and Objects", 18, "intermediate", "A class declares fields and methods. new creates an instance.", ["Define a class", "Create an instance with new", "Call an instance method"], "Fields hold state. Methods use that state through the instance. `new` allocates the object and runs a constructor. There is no equivalent of a free function that secretly sees the fields.", "Encapsulation starts here", "Make fields private and expose methods. Callers then depend on behavior, not on the layout of the data. You can change the layout later.", { title: "An instance", code: "class Counter {\n    private int value;\n    void add(int amount) { value += amount; }\n    int value() { return value; }\n}", explanation: "value is private. Callers use add and value." }, "An account", "An Account object owns its balance. Other code calls deposit. It does not assign the field.", ["new creates an instance", "Fields should be private", "Methods are the public behavior"]),
      topic("constructors", "Constructors", 14, "intermediate", "A constructor establishes the object's invariants before anyone uses it.", ["Write a constructor", "Assign fields once", "Reject an invalid argument"], "If you do not write a constructor, Java supplies a public no-arg one only when you have written none. A constructor can check arguments and throw. After it returns, the object should be usable.", "Final fields", "A field marked final is assigned once, usually in the constructor. That is a good fit for an id that must not change.", { title: "Required name", code: "class User {\n    private final String name;\n    User(String name) {\n        if (name == null || name.isBlank()) {\n            throw new IllegalArgumentException(\"name\");\n        }\n        this.name = name;\n    }\n}", explanation: "The object cannot exist without a usable name." }, "IDs", "An entity constructed without an id is a bug. The constructor demands it.", ["Constructors set invariants", "final is assigned once", "Throw on invalid input"]),
    ],
  },
  {
    title: "Object-Oriented Design",
    slug: "object-oriented-design",
    description: "Encapsulation, polymorphism, and interfaces as Java actually uses them.",
    learningObjectives: ["Hide representation", "Override a method", "Program to an interface"],
    topics: [
      topic("encapsulation", "Encapsulation", 14, "intermediate", "Callers use methods. They do not depend on fields.", ["Keep fields private", "Expose a narrow API", "Validate in one place"], "Encapsulation is not \"add getters for everything\". It is hiding the representation so the class can keep its rules. A setter that lets any int into a quantity field has not encapsulated anything.", "Rules live with the data", "If a balance cannot go negative, the class is the place that enforces it. A public field makes every caller responsible, and one of them will forget.", null, "A library type", "java.time.LocalDate does not let you set the month to 13. The type holds the rule.", ["Private fields", "Methods enforce rules", "Getters are not the goal"]),
      topic("inheritance-and-polymorphism", "Inheritance and Polymorphism", 18, "intermediate", "A subclass can stand in for its parent when it honors the parent's contract.", ["Extend a class", "Override a method", "Use a parent type for the reference"], "A variable of type Animal can refer to a Dog. Calls use the object's method, not the variable's, when the method is overridden. That is polymorphism. A subclass that breaks the parent's promises makes this unsafe.", "When not to extend", "Extending a class just to reuse a method couples you to its fields and constructors. A private helper or an interface is often the better reuse.", { title: "Override", code: "class Animal {\n    String speak() { return \"...\"; }\n}\nclass Dog extends Animal {\n    @Override String speak() { return \"woof\"; }\n}", explanation: "@Override asks the compiler to check that you really replaced a parent method." }, "Payment types", "A checkout method accepts a Payment and calls charge. Card and wallet implement it differently.", ["The object's method runs", "@Override catches typos", "Do not extend only to copy a helper"]),
      topic("interfaces-and-abstract-classes", "Interfaces and Abstract Classes", 16, "intermediate", "An interface names behavior. A class can implement several. Java has single class inheritance.", ["Declare an interface", "Implement it", "Choose an interface over an abstract class for a capability"], "A class extends one parent and can implement many interfaces. Interfaces are how Java expresses \"this type can be compared\" or \"this type can be closed\" without forcing a family tree.", "Abstract classes", "An abstract class is useful when subclasses share real fields and a partial implementation. If you only share a method signature, an interface is enough.", { title: "Interface", code: "interface Greeter {\n    String hello();\n}\nclass Ada implements Greeter {\n    public String hello() { return \"hello\"; }\n}", explanation: "implements promises every method in the interface." }, "Repositories", "A service depends on a UserRepository interface. Tests pass an in-memory implementation.", ["One parent class, many interfaces", "Interfaces name capabilities", "Abstract classes share implementation"]),
    ],
  },
  {
    title: "Collections and Strings",
    slug: "collections-and-strings",
    description: "Strings are immutable. Lists, sets, and maps cover most in-memory data.",
    learningObjectives: ["Treat strings as immutable", "Pick a List or a Set", "Look up values in a Map"],
    topics: [
      topic("strings", "Strings and StringBuilder", 16, "intermediate", "String is immutable. Repeated concatenation in a loop belongs on a StringBuilder.", ["Create a string", "Compare with equals", "Build a long string efficiently"], "Methods such as `substring` and `toUpperCase` return new strings. The original does not change. In a loop, `text += piece` copies more and more. `StringBuilder` appends without that cost.", "Null and blank", "`isBlank` checks whitespace. Calling a method on a null reference throws NullPointerException. Check or design so the value cannot be null.", { title: "Builder", code: "StringBuilder sb = new StringBuilder();\nsb.append(\"a\").append(\"b\");\nString text = sb.toString();", explanation: "append mutates the builder. toString returns the finished immutable string." }, "Logs", "A log line assembled from several fields uses a builder or a formatter, not repeated +=.", ["Strings do not change", "equals compares text", "StringBuilder for repeated appends"]),
      topic("lists-and-sets", "Lists and Sets", 16, "intermediate", "List keeps order and duplicates. Set keeps unique elements.", ["Create an ArrayList", "Create a HashSet", "Know that order in a HashSet is not part of the contract"], "`List` and `Set` are interfaces. `ArrayList` is the usual list. `HashSet` is the usual set. Code should often declare the interface type so the implementation can change.", "Equality", "A HashSet uses `equals` and `hashCode`. If you put your own objects in a set, those two methods must agree. The IDE can generate them, but you must include the fields that define identity.", { title: "Unique names", code: "Set<String> names = new HashSet<>();\nnames.add(\"Ada\");\nnames.add(\"Ada\");", explanation: "The set contains Ada once." }, "Selected ids", "The ids a user picked are a Set when duplicates should not create a second row.", ["Program to the interface", "List allows duplicates", "Set uses equals and hashCode"]),
      topic("maps", "Maps", 16, "intermediate", "A Map stores a value under a key.", ["Put and get", "Handle a missing key", "Iterate entries"], "`get` returns null when the key is absent, which collides with a stored null. `getOrDefault` or `containsKey` makes the intention obvious. Keys need a stable `equals` and `hashCode`.", "Counts", "`merge` and `compute` update a value in one step. A manual get-then-put is easy to get wrong when the key is missing.", { title: "Default", code: "Map<String, Integer> counts = new HashMap<>();\ncounts.merge(\"java\", 1, Integer::sum);", explanation: "merge inserts 1 when the key is new and adds when it already exists." }, "A cache", "A process-local cache is a Map from id to value, with a policy for what happens when it grows. It is not a database.", ["get may return null", "Keys must hash consistently", "merge updates in one step"]),
    ],
  },
  {
    title: "Exceptions",
    slug: "exceptions",
    description: "Checked and unchecked exceptions, and cleanup with try-with-resources.",
    learningObjectives: ["Tell checked from unchecked", "Declare or handle a checked exception", "Close a resource automatically"],
    topics: [
      topic("checked-and-unchecked", "Checked and Unchecked Exceptions", 16, "intermediate", "Checked exceptions must be declared or caught. Unchecked exceptions are for programming errors and many runtime failures.", ["Catch a checked exception", "Let a NullPointerException propagate", "Add a useful message"], "`Exception` has checked subclasses such as `IOException`. The compiler forces you to handle or declare them. `RuntimeException` subclasses, including `IllegalArgumentException`, are unchecked. Do not catch `Exception` at the bottom of every method.", "Boundaries", "Catch at a boundary where you can do something: retry, translate to an HTTP status, or show a message. Lower layers should not swallow an error and return null.", { title: "Declare", code: "void load() throws java.io.IOException {\n    throw new java.io.IOException(\"unread\");\n}", explanation: "throws tells callers they must deal with the checked exception." }, "HTTP edges", "A controller catches a domain exception and chooses a status code. The repository does not catch it just to log and continue.", ["Checked exceptions are part of the signature", "Unchecked exceptions need not be declared", "Catch where you can respond"]),
      topic("try-with-resources", "try-with-resources", 14, "intermediate", "A resource declared in try is closed when the block ends.", ["Open a stream in try", "Rely on AutoCloseable", "Keep the close path automatic"], "Classes that implement `AutoCloseable` can be opened in parentheses after try. `close` runs even if the body throws. This replaces a finally block that is easy to write incorrectly.", "Suppressed exceptions", "If the body throws and close also throws, the body exception is the one you see. The close exception is attached as suppressed. Log both when you diagnose a failure.", { title: "Read bytes", code: "try (var in = new java.io.FileInputStream(\"data.bin\")) {\n    int b = in.read();\n}", explanation: "in.close() runs when the block leaves, including on an exception." }, "Database sessions", "A connection or statement is opened in try-with-resources so a failed query still returns it to the pool.", ["try owns the resource", "close is automatic", "The original exception stays primary"]),
    ],
  },
  {
    title: "Core Library Habits",
    slug: "core-library",
    description: "Packages, arrays, and enums are the everyday tools around the language.",
    learningObjectives: ["Organize classes in packages", "Use an array when the size is fixed", "Model a fixed set with an enum"],
    topics: [
      topic("packages", "Packages and Imports", 12, "intermediate", "A package is a namespace and a folder. Import makes a name usable without the package prefix.", ["Declare a package", "Import a class", "Avoid a wildcard import in new code"], "The first line of a file is often `package app.users;`. The folder must match. `import` does not copy code. It lets you write the simple name. The compiler still checks the full name.", "Visibility", "A class with no modifier is visible only in its package. `public` is visible everywhere. That is a real boundary, not a comment.", { title: "Import", code: "import java.util.List;", explanation: "List then means java.util.List in this file." }, "A module layout", "users, billing, and http live in different packages so a change in billing does not invite http code to touch its internals.", ["Folders match packages", "import is an alias", "Package-private is a boundary"]),
      topic("arrays", "Arrays", 14, "intermediate", "An array has a fixed length. Collections are the usual choice when the size changes.", ["Allocate an array", "Read length", "Know when a List is a better fit"], "`new int[3]` is three zeros. The length does not grow. `ArrayIndexOutOfBoundsException` is thrown for a bad index. Use an array for a fixed buffer. Use a List for a growing sequence.", "Arrays and generics", "Arrays are covariant and reified. Generic lists are not. That is why you cannot freely mix the two mental models. Prefer `List<String>` in APIs.", { title: "Fixed buffer", code: "int[] nums = new int[3];\nnums[0] = 4;\nSystem.out.println(nums.length);", explanation: "length is 3 even though only index 0 was assigned." }, "Pixels", "An image buffer is an array because the size is known and random access matters.", ["Length is fixed", "Indexes start at 0", "Prefer List in most APIs"]),
      topic("enums", "Enums", 14, "intermediate", "An enum is a closed set of named constants with type safety strings do not give you.", ["Declare an enum", "Switch on it", "Attach a field when a constant needs data"], "`enum Status { DRAFT, PUBLISHED }` cannot be assigned an arbitrary string. A switch can be exhaustive. Strings such as `\"pubished\"` with a typo compile and fail later.", "Behavior", "An enum constant can have fields and methods. A status can know whether it is public without a chain of ifs elsewhere.", { title: "Status", code: "enum Status { DRAFT, PUBLISHED }\nStatus status = Status.DRAFT;", explanation: "Only the named constants are valid values." }, "Order state", "An order is draft, paid, or shipped. An enum keeps a fourth mystery string out of the database mapping.", ["Enums are closed", "Typos fail at compile time", "Constants can carry behavior"]),
    ],
  },
];

export const javaSyllabus = flattenSyllabus("java", modules);
