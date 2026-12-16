import {
  career,
  exercise,
  interview,
  interviewRole,
  lesson,
  stages,
  subject,
  type StageDraft,
} from "@/data/roadmaps/build";
import type { CareerRoadmapRecord, RoadmapProject } from "@/types/roadmap";

function project(input: RoadmapProject): RoadmapProject {
  return input;
}

const hr = interview("hr-challenge-star", "Tell a challenge with STAR");

function finish(
  roleSlug: string,
  roleLabel: string,
  questions: ReturnType<typeof interview>[],
): StageDraft {
  return {
    description: `Prepare the published ${roleLabel} questions. Samples in the HR bank are structures, not scripts to memorize.`,
    objectives: [
      "Answer from the published notes without reading them first",
      "Tell one project story in your own facts",
    ],
    skills: ["A short verbal answer", "One example from your own work"],
    topics: ["Role questions", "A behavioral story"],
    estimatedHours: 6,
    prerequisites: ["The earlier stages"],
    resources: [interviewRole(roleSlug, roleLabel), ...questions, hr],
    tasks: ["Write the answer, then compare it with the published notes."],
    checklist: [
      "Attempt the role page questions",
      "Write one STAR story with your own facts",
    ],
  };
}

function ready(items: string[]): StageDraft {
  return {
    description:
      "Check the work you can show. This stage does not promise an offer, a title, or a salary.",
    objectives: [
      "Point at a project you can explain",
      "Name the skill you would revise next",
    ],
    skills: ["A portfolio piece", "A revision list"],
    topics: ["What you can demonstrate", "What is still unpublished on PrepBench"],
    estimatedHours: 4,
    prerequisites: ["A project you marked only after you built it"],
    resources: [],
    tasks: ["Read the checklist out loud and skip any item you cannot show."],
    checklist: items,
  };
}

export const careerRoadmaps: CareerRoadmapRecord[] = [
  career({
    title: "AI Engineer",
    slug: "ai-engineer",
    description:
      "Learn to call a model, check it against a source, and put a limit on what it may do.",
    category: "AI and machine learning",
    categorySlug: "ai-ml",
    overview:
      "An AI engineer on this path ships a small feature that uses a model and can say when the model is guessing. PrepBench does not have a scored model-calling exercise yet, so the projects stay as briefs you build yourself.",
    responsibilities: [
      "Call a model from a program",
      "Compare an answer with a source",
      "Refuse a task the model cannot ground",
    ],
    targetAudience: "A student who can already write a short Python function.",
    prerequisites: [
      "Python functions and lists",
      "Willingness to read a wrong model answer",
    ],
    tools: [
      "Python",
      "An HTTP API you are allowed to call",
      "A text file you can use as a source",
    ],
    difficulty: "intermediate",
    beginnerFriendly: false,
    skills: ["Python", "Model limits", "Checking an answer"],
    featured: true,
    addedOrder: 12,
    projects: [
      project({
        slug: "document-assistant",
        name: "Document assistant",
        level: "beginner",
        description: "A page that answers only from a note the user pasted.",
        problem:
          "People paste a note and want questions answered from that note, not from the model's memory.",
        objectives: [
          "Keep the source next to the answer",
          "Say when the note does not contain the fact",
        ],
        technologies: ["Python"],
        prerequisites: ["Python functions"],
        features: ["Paste a note", "Ask one question", "Quote the sentence you used"],
        outcome:
          "A small program you can demo with a note that does not contain the answer.",
        steps: [
          "Read the note into a string",
          "Refuse when the question's words are absent",
          "Only then consider a model call",
        ],
        extensions: ["Show the sentence you quoted"],
      }),
      project({
        slug: "semantic-search",
        name: "Semantic search notes",
        level: "intermediate",
        description:
          "Find a paragraph that matches a question. A vector database lesson is not published, so start with keyword overlap.",
        problem:
          "A pile of notes is useless if you cannot find the paragraph that answers a question.",
        objectives: ["Rank notes by overlap", "Show the paragraph, not only a score"],
        technologies: ["Python"],
        prerequisites: ["Lists and dictionaries"],
        features: ["Load several notes", "Score overlap", "Return the best paragraph"],
        outcome: "A search that fails visibly when nothing overlaps.",
        steps: [
          "Split notes into paragraphs",
          "Score shared words",
          "Return the best paragraph and the score",
        ],
        extensions: ["Read the RAG subject overview before you claim embeddings"],
      }),
      project({
        slug: "rag-chat",
        name: "RAG chatbot brief",
        level: "advanced",
        description:
          "A chat box that must attach a source. PrepBench has a RAG subject overview, not a built pipeline.",
        problem: "A chat answer with no source is hard to check.",
        objectives: [
          "Attach a source to each answer",
          "Stop when retrieval finds nothing",
        ],
        technologies: ["Python", "A model API if you have one"],
        prerequisites: ["The semantic search brief"],
        features: ["Retrieve a paragraph", "Answer only from it", "Show the source"],
        outcome: "A demo where an empty retrieval does not invent a fact.",
        steps: [
          "Reuse the search brief",
          "Pass only the retrieved text to the model",
          "Print the source beside the answer",
        ],
        extensions: [
          "Read the published hallucination question before you add a second tool",
        ],
      }),
    ],
    portfolio: [
      "One demo that quotes a source",
      "One case where you refused to answer",
    ],
    readiness: [
      "You can explain a wrong answer without blaming the user",
      "You can point at the Python you wrote",
    ],
    nextSteps: [
      "The generative AI engineer path if you want the product boundary",
      "The machine learning path if you want training and splits",
    ],
    stages: stages([
      {
        description:
          "Write the Python you will use to hold notes and answers. Do not start with a model.",
        objectives: ["Write a function", "Store a list of notes"],
        skills: ["Functions", "Lists"],
        topics: ["Functions", "Lists"],
        estimatedHours: 8,
        prerequisites: [],
        resources: [
          lesson("python", "defining-functions", "Defining functions"),
          lesson("python", "lists", "Lists"),
          exercise("python-sum-of-two", "Sum of two numbers"),
        ],
        tasks: ["Solve the sum exercise before you sketch the assistant."],
        checklist: ["Finish the functions lesson", "Solve one Python exercise"],
      },
      {
        description:
          "Learn what a generative model is likely to get wrong, using the published questions.",
        objectives: [
          "Explain a hallucination",
          "Name next-token prediction in one sentence",
        ],
        skills: ["Model limits"],
        topics: ["Hallucination", "Next-token prediction"],
        estimatedHours: 8,
        prerequisites: ["Foundations"],
        resources: [
          subject("generative-ai", "Generative AI subject"),
          interview("genai-hallucination", "Hallucination"),
          interview("genai-next-token", "Next-token prediction"),
        ],
        tasks: ["Answer the hallucination question in your own words."],
        checklist: [
          "Read the generative AI subject",
          "Answer the hallucination question",
        ],
      },
      {
        description:
          "Treat evaluation as a habit. The machine learning subject is an overview. The published questions are the check.",
        objectives: ["Define overfitting", "Spot a leaked feature"],
        skills: ["Evaluation"],
        topics: ["Overfitting", "Leakage"],
        estimatedHours: 8,
        prerequisites: ["Core skills"],
        resources: [
          subject("machine-learning", "Machine learning subject"),
          interview("ml-overfitting", "Overfitting"),
          interview("ml-leakage", "Leakage"),
        ],
        tasks: [
          "No machine learning quiz is published. Use the two interview questions.",
        ],
        checklist: ["Answer both machine learning questions"],
      },
      {
        description:
          "Read the RAG overview. A full retrieval stack is not a published lesson.",
        objectives: [
          "Say what retrieval adds",
          "Refuse to claim a pipeline you have not built",
        ],
        skills: ["Grounding"],
        topics: ["Retrieval", "Sources"],
        estimatedHours: 6,
        prerequisites: ["Intermediate skills"],
        resources: [subject("rag", "RAG subject"), subject("llms", "LLMs subject")],
        tasks: ["Write three sentences on why a source has to be shown."],
        checklist: ["Read the RAG subject overview"],
      },
      {
        description:
          "Build one of the briefs. Mark it complete only after the program runs on your machine.",
        objectives: [
          "Ship the document assistant or the search notes",
          "Show a failure case",
        ],
        skills: ["A small program"],
        topics: ["Document assistant", "Search notes"],
        estimatedHours: 16,
        prerequisites: ["Advanced skills"],
        resources: [],
        projectSlugs: ["document-assistant", "semantic-search", "rag-chat"],
        tasks: ["Pick the beginner brief before the RAG brief."],
        checklist: ["Build and mark one project"],
      },
      finish("ai-engineer", "AI engineer interview", [
        interview("genai-hallucination", "Hallucination"),
        interview("py-list-vs-tuple", "List or tuple"),
      ]),
      ready([
        "Show a demo that quotes a source",
        "Name one skill with no published exercise yet",
      ]),
    ]),
  }),
  career({
    title: "Generative AI Engineer",
    slug: "generative-ai-engineer",
    description:
      "Put a generative model behind a boundary: a prompt, a check, and a refusal.",
    category: "AI and machine learning",
    categorySlug: "ai-ml",
    overview:
      "This path stays with the published generative AI questions and the Python you need to wrap them. It does not invent a product launch or a salary.",
    responsibilities: [
      "Write a task a model can do",
      "Check the answer",
      "Stop when the source is missing",
    ],
    targetAudience:
      "A student who wants the product side of generative models more than model training.",
    prerequisites: ["Python at the level of a function and a list"],
    tools: ["Python", "The published generative AI notes"],
    difficulty: "intermediate",
    beginnerFriendly: false,
    skills: ["Python", "Generative AI", "Refusal"],
    featured: true,
    addedOrder: 11,
    projects: [
      project({
        slug: "prompt-checklist",
        name: "Prompt checklist",
        level: "beginner",
        description: "A written checklist you run before you trust an answer.",
        problem: "A fluent answer can still be ungrounded.",
        objectives: ["List the checks", "Apply them to one bad answer"],
        technologies: ["Notes"],
        prerequisites: ["The hallucination question"],
        features: ["A source check", "A refusal line"],
        outcome: "A checklist you can show in an interview.",
        steps: [
          "Read the hallucination note",
          "Write five checks",
          "Run them on a made-up answer",
        ],
        extensions: ["Add the next-token explanation in one sentence"],
      }),
      project({
        slug: "source-bound-answer",
        name: "Source-bound answer",
        level: "intermediate",
        description:
          "A Python function that returns an answer only when the source contains the claim.",
        problem: "The function should not add facts that are not in the text.",
        objectives: ["Detect a missing fact", "Return the source span"],
        technologies: ["Python"],
        prerequisites: ["Lists and strings"],
        features: ["Input text and question", "A quoted span or a refusal"],
        outcome: "A function with one passing and one refusing example.",
        steps: [
          "Normalize case",
          "Search for the claim",
          "Return the span or a refusal",
        ],
        extensions: ["Keep a log of refusals"],
      }),
      project({
        slug: "two-step-review",
        name: "Two-step review",
        level: "advanced",
        description:
          "Draft an answer, then a second pass that deletes sentences without a source.",
        problem: "The first draft is not the product.",
        objectives: ["Separate draft from check", "Delete unsupported sentences"],
        technologies: ["Python"],
        prerequisites: ["The source-bound function"],
        features: ["A draft", "A checker", "A final text"],
        outcome: "A short program that shows both drafts.",
        steps: [
          "Write the draft by hand for one question",
          "Run the checker",
          "Keep only supported sentences",
        ],
        extensions: ["Read the LLMs subject before you add a real model call"],
      }),
    ],
    portfolio: ["The checklist", "The function with a refusal"],
    readiness: [
      "You can explain hallucination without a slogan",
      "You did not memorize the sample HR answer",
    ],
    nextSteps: [
      "AI engineer path for a wider feature",
      "RAG subject if you want retrieval",
    ],
    stages: stages([
      {
        description: "Python strings and functions, because the checks are code.",
        objectives: ["Write a function that returns text", "Slice a sentence"],
        skills: ["Functions"],
        topics: ["Functions", "Strings as sequences"],
        estimatedHours: 6,
        prerequisites: [],
        resources: [
          lesson("python", "defining-functions", "Defining functions"),
          lesson("python", "lists", "Lists"),
          exercise("python-count-vowels", "Count vowels"),
        ],
        tasks: ["The vowel exercise is string practice, not a model."],
        checklist: ["Finish the functions lesson", "Solve the vowel exercise"],
      },
      {
        description:
          "Study the two published generative AI questions until you can say them without the page.",
        objectives: ["Define hallucination", "Explain next-token prediction simply"],
        skills: ["Generative AI"],
        topics: ["Hallucination", "Next token"],
        estimatedHours: 6,
        prerequisites: ["Foundations"],
        resources: [
          subject("generative-ai", "Generative AI subject"),
          interview("genai-hallucination", "Hallucination"),
          interview("genai-next-token", "Next-token prediction"),
        ],
        tasks: ["No generative AI quiz is published."],
        checklist: ["Answer both generative AI questions"],
      },
      {
        description:
          "Read the LLM subject as an overview of tokens and context. Do not add tools that are not on the page.",
        objectives: ["Name a context limit", "Keep a prompt specific"],
        skills: ["Prompt limits"],
        topics: ["Tokens", "Context"],
        estimatedHours: 5,
        prerequisites: ["Core skills"],
        resources: [subject("llms", "LLMs subject")],
        tasks: ["Write a task in one sentence that a model could actually do."],
        checklist: ["Read the LLMs subject"],
      },
      {
        description:
          "Retrieval is the advanced step. The subject exists. A coded pipeline does not.",
        objectives: [
          "Say why retrieval quality matters",
          "Avoid stuffing a whole corpus into a prompt",
        ],
        skills: ["Grounding"],
        topics: ["RAG"],
        estimatedHours: 5,
        prerequisites: ["Intermediate skills"],
        resources: [subject("rag", "RAG subject")],
        tasks: ["Stop if you cannot point at a retrieved passage."],
        checklist: ["Read the RAG subject"],
      },
      {
        description:
          "Build the checklist and the source-bound function before the two-step review.",
        objectives: ["Finish the beginner and intermediate briefs"],
        skills: ["A check you can run"],
        topics: ["Checklist", "Refusal"],
        estimatedHours: 12,
        prerequisites: ["Advanced skills"],
        resources: [],
        projectSlugs: ["prompt-checklist", "source-bound-answer", "two-step-review"],
        tasks: ["Mark a project only after you can run the example."],
        checklist: ["Mark the source-bound function complete"],
      },
      finish("generative-ai-engineer", "Generative AI interview", [
        interview("genai-hallucination", "Hallucination"),
        interview("genai-next-token", "Next-token prediction"),
      ]),
      ready([
        "Show the refusal example",
        "List the RAG work that is still only a subject overview",
      ]),
    ]),
  }),
  career({
    title: "Machine Learning Engineer",
    slug: "machine-learning-engineer",
    description: "Train nothing until you can split data and name a leak.",
    category: "AI and machine learning",
    categorySlug: "ai-ml",
    overview:
      "The published material is the machine learning subject overview plus two interview questions and the Python underneath. There is no scikit-learn quiz yet.",
    responsibilities: [
      "Split data before you fit",
      "Compare with a baseline",
      "Keep preprocessing from seeing the test set",
    ],
    targetAudience: "A student who wants model training more than chat products.",
    prerequisites: ["Python lists and functions"],
    tools: ["Python"],
    difficulty: "intermediate",
    beginnerFriendly: false,
    skills: ["Python", "Splits", "Metrics"],
    featured: false,
    addedOrder: 10,
    projects: [
      project({
        slug: "split-on-paper",
        name: "Split on paper",
        level: "beginner",
        description:
          "Draw a train and test split for a tiny table and say what must not cross it.",
        problem: "A feature that uses the label leaks the answer.",
        objectives: ["Mark the split", "Name one illegal feature"],
        technologies: ["Paper or a text file"],
        prerequisites: ["The leakage question"],
        features: ["A ten-row table", "A written ban list"],
        outcome: "A page you can talk through.",
        steps: ["Write ten rows", "Choose the split", "Cross out one leaked column"],
        extensions: ["Add a validation slice"],
      }),
      project({
        slug: "baseline-counter",
        name: "Baseline counter",
        level: "intermediate",
        description: "A Python count of the majority class, before any model.",
        problem: "Accuracy means nothing until you know the obvious guess.",
        objectives: ["Compute the majority rate", "Compare a later model with it"],
        technologies: ["Python"],
        prerequisites: ["Dictionaries or lists"],
        features: ["Count labels", "Print the majority rate"],
        outcome: "A number you can say in an interview.",
        steps: ["Load labels", "Count them", "Print the largest share"],
        extensions: [
          "Read the overfitting question and say what a perfect train score would mean",
        ],
      }),
      project({
        slug: "leak-review",
        name: "Leak review",
        level: "advanced",
        description:
          "Review three feature ideas and reject the one that uses the future.",
        problem: "The clever feature is sometimes the leak.",
        objectives: ["Write the reject reason", "Keep two legal features"],
        technologies: ["Notes"],
        prerequisites: ["The leakage question"],
        features: ["Three proposals", "One rejection"],
        outcome: "A written review.",
        steps: [
          "Draft three features",
          "Ask when each value is known",
          "Reject the future one",
        ],
        extensions: ["No published scikit-learn lesson is required for this review"],
      }),
    ],
    portfolio: ["The baseline number", "The leak review"],
    readiness: [
      "You can draw the split",
      "You do not claim a library you have not used",
    ],
    nextSteps: [
      "Data scientist path for the question and the metric",
      "AI engineer path if the work is a product feature",
    ],
    stages: stages([
      {
        description: "Python data structures you will use to hold rows.",
        objectives: ["Use a list and a dict", "Write a function that returns a number"],
        skills: ["Python collections"],
        topics: ["Lists", "Dictionaries", "Functions"],
        estimatedHours: 8,
        prerequisites: [],
        resources: [
          lesson("python", "lists", "Lists"),
          lesson("python", "dictionaries", "Dictionaries"),
          lesson("python", "defining-functions", "Defining functions"),
          exercise("python-sum-to-n", "Sum from 1 to n"),
        ],
        tasks: ["Solve the sum exercise."],
        checklist: ["Read lists and dictionaries", "Solve the sum exercise"],
      },
      {
        description:
          "The subject overview plus the overfitting question. That is the published core.",
        objectives: ["Define overfitting", "Name a baseline"],
        skills: ["Evaluation"],
        topics: ["Overfitting", "Baselines"],
        estimatedHours: 6,
        prerequisites: ["Foundations"],
        resources: [
          subject("machine-learning", "Machine learning subject"),
          interview("ml-overfitting", "Overfitting"),
        ],
        tasks: [
          "There is no machine learning MCQ quiz. The interview question is the check.",
        ],
        checklist: ["Read the subject", "Answer the overfitting question"],
      },
      {
        description:
          "Leakage is the intermediate skill. A pipeline library lesson is not published.",
        objectives: ["Define leakage", "Give one example"],
        skills: ["Leakage"],
        topics: ["Train and test", "Illegal features"],
        estimatedHours: 6,
        prerequisites: ["Core skills"],
        resources: [
          interview("ml-leakage", "Leakage"),
          subject("scikit-learn", "Scikit-learn subject overview"),
        ],
        tasks: ["The scikit-learn page is a catalog overview, not a lab."],
        checklist: ["Answer the leakage question"],
      },
      {
        description:
          "Statistics language for a metric. The statistics subject is an overview.",
        objectives: ["Separate a sample from a claim"],
        skills: ["A careful summary"],
        topics: ["Samples", "Claims"],
        estimatedHours: 4,
        prerequisites: ["Intermediate skills"],
        resources: [subject("statistics", "Statistics subject")],
        tasks: ["Do not invent a confidence interval you cannot compute."],
        checklist: ["Read the statistics overview"],
      },
      {
        description:
          "Do the paper split and the baseline counter. The leak review comes after.",
        objectives: ["Finish two briefs"],
        skills: ["A written evaluation"],
        topics: ["Splits", "Baselines"],
        estimatedHours: 12,
        prerequisites: ["Advanced skills"],
        resources: [],
        projectSlugs: ["split-on-paper", "baseline-counter", "leak-review"],
        tasks: ["Mark a project only if the artifact exists."],
        checklist: ["Mark the baseline counter complete"],
      },
      finish("machine-learning-engineer", "Machine learning interview", [
        interview("ml-overfitting", "Overfitting"),
        interview("ml-leakage", "Leakage"),
      ]),
      ready([
        "Show the baseline number",
        "Say which library lesson is still only an overview",
      ]),
    ]),
  }),
];
