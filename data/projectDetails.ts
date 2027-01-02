/** One move of the flow animation: a dot travels along the diagram edge from -> to */
export type FlowHop = [from: string, to: string];

export interface ProjectStep {
  title: string;
  text: string;
  /** Diagram nodes this step lights up */
  lit?: string[];
  /**
   * Phases played in order. Hops inside one phase run at the same time (parallel work);
   * separate phases run one after another (sequential work). A hop may run an edge backwards.
   */
  flow?: FlowHop[][];
}

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface ProjectDetails {
  tagline: string;
  problem: string;
  audience: string[];
  idea: string;
  steps: ProjectStep[];
  features: string[];
  metrics: ProjectMetric[];
  decisions: string[];
  /** Shell command shown in the "Run it locally" block */
  run?: string;
}

export const projectDetails: Record<string, ProjectDetails> = {
  "cv-screening": {
    tagline: "Explainable CV-to-job match scoring that a recruiter can check line by line.",
    problem:
      "Screening CVs by hand is slow and inconsistent, and most AI screening tools return a number with no explanation. A black-box score can hide bias, reward keyword stuffing and is hard to defend to a candidate or a hiring manager.",
    audience: [
      "Recruiters and HR teams shortlisting many applicants for one role",
      "Hiring managers who want an explained first pass before reading CVs",
      "Candidates checking how well their CV fits a specific job",
    ],
    idea:
      "Split the work. A language model only reads the CV and the job description and turns them into structured data. The score itself comes from plain, unit-tested Python rules, so every point traces back to a line in the reasons. Personal details are removed before any text leaves the service, and the result is decision support only: a person makes the call.",
    steps: [
      {
        title: "Document check",
        text: "Text that does not look like a CV, such as a pasted job posting, is rejected before any model call.",
        lit: ["cv", "ck"],
        flow: [[["cv", "ck"]]],
      },
      {
        title: "Anonymization",
        text: "Name, date of birth, gender, photo references, contact details and referees are removed.",
        lit: ["an"],
        flow: [[["ck", "an"]]],
      },
      {
        title: "Structured extraction",
        text: "The LLM turns the CV and the job into skills, dated roles, education and languages, validated with Pydantic.",
        lit: ["ex", "jd"],
        flow: [[["an", "ex"], ["jd", "ex"]]],
      },
      {
        title: "Deterministic scoring",
        text: "Weighted rules: required skills 50, nice-to-have 15, experience 20, education 10, languages 5.",
        lit: ["sc"],
        flow: [[["ex", "sc"]]],
      },
      {
        title: "Explained result",
        text: "A 0–100 score with a per-component breakdown, matched and missing skills, reasons and warnings.",
        lit: ["out"],
        flow: [[["sc", "out"]]],
      },
    ],
    features: [
      "Evidence-weighted skills: a skill used in a job counts more than one only listed in a skills section",
      "Experience computed from role dates, with overlapping roles merged",
      "A warning when the CV copies text from the job posting",
      "PDF upload or pasted text, with scanned PDFs detected",
      "Per-IP rate limits, a daily model-call cap and a disk cache to control cost",
      "Strict security headers; CV text is never written to disk or logged",
    ],
    metrics: [
      { value: "0–100", label: "explainable score" },
      { value: "33 / 34", label: "labeled cases pass" },
      { value: "6 / 6", label: "ranking checks pass" },
      { value: "≤ 2", label: "model calls per match" },
    ],
    decisions: [
      "The LLM only extracts data; Python computes every number, so the score is reproducible and unit-tested.",
      "Evaluation labels were written before any model output existed, and no label was changed to make a case pass.",
      "Skill matching uses whole tokens, so Java never matches JavaScript and Go never matches MongoDB.",
    ],
    run: "uvicorn app.main:app --reload",
  },

  misremember: {
    tagline: "Misremember it. We'll still find it.",
    problem:
      "You remember a scene but not the title. Keyword search needs the exact words you forgot, and a chatbot sounds just as sure when it is wrong and can't show where its answer comes from.",
    audience: [
      "People trying to recall a film, series, book, song, game or actor",
      "Readers and gamers who remember a scene or a feeling, not a name",
      "Anyone who wants to see why an answer fits before trusting it",
    ],
    idea:
      "You pick a category and describe what you remember, in English or Azerbaijani. Misremember searches a real catalog first and uses the language model to judge what was found. Under each result you see your own words next to the catalog sentences that match them, with the shared words marked. If the title isn't in the catalog, the page says so.",
    steps: [
      {
        title: "Read the memory",
        text: "A memory that isn't in English is translated first, because the local models only know English.",
        lit: ["q", "u"],
        flow: [[["q", "u"]]],
      },
      {
        title: "Hybrid search",
        text: "Search by meaning in pgvector and search by words in Postgres run inside the chosen category and are merged with weighted RRF.",
        lit: ["h", "db"],
        flow: [[["u", "h"]], [["h", "db"]], [["db", "h"]]],
      },
      {
        title: "Read closely",
        text: "A cross-encoder reads the memory next to each of the best 30 candidates and keeps 12.",
        lit: ["r"],
        flow: [[["h", "r"]]],
      },
      {
        title: "Ask the model",
        text: "The LLM rates the 12, names a title from its own knowledge and prepares one question that would separate the candidates.",
        lit: ["l"],
        flow: [[["r", "l"]]],
      },
      {
        title: "Show the evidence",
        text: "Each part of the memory is matched with the closest catalog sentence, and the words both share are marked.",
        lit: ["c", "m"],
        flow: [[["l", "c"]], [["c", "m"]]],
      },
    ],
    features: [
      "Six categories: movies, TV series, songs, books, games and actors",
      "Evidence under each match: your words next to the matching catalog sentences",
      "New interface in English and Azerbaijani, with a dark and a light theme and glass menus",
      "Voice input, search history, collections and links to share a result",
      "Embedding and reranking models run with ONNX Runtime on the CPU; the LLM costs about $0.0005 per search",
      "Hosted on Vercel with Neon and Upstash, with limits per user and per day",
    ],
    metrics: [
      { value: "70% → 98.3%", label: "right catalog entry first on 60 held-out queries, version 1 to 2" },
      { value: "10.4 → 2.3 s", label: "median local search on one CPU, PyTorch to ONNX Runtime" },
      { value: "512 MB", label: "of memory is enough, instead of more than 1 GB" },
      { value: "2,723", label: "titles in the catalog" },
    ],
    decisions: [
      "The reason under a result is a quote from the catalog, so it can be checked. Text written by the model is added only when the quote isn't enough.",
      "ONNX Runtime replaced PyTorch with the same weights and the same results. The API and its models take 355 of the 500 MB that Vercel allows.",
      "Changes were chosen on separate query sets; the 60 held-out queries were only used to check. With the same language model the right catalog entry came first in 93.3% instead of 70.0%; the new default model brings it to 98.3%.",
    ],
    run: "cp .env.example .env && docker compose up --build -d",
  },

  parleyway: {
    tagline: "Four AI agents negotiate your trip, and you watch them do it.",
    problem:
      "Planning a trip means balancing interests, a budget and a realistic daily schedule at once. Single-prompt AI planners often ignore the budget or pack a day with places that are too far apart.",
    audience: [
      "Travelers planning a short city trip on a fixed budget",
      "Groups that need a plan that fits everyone's interests and wallets",
      "Anyone curious how multi-agent systems resolve conflicts",
    ],
    idea:
      "Give each concern its own agent. Interest proposes places, Budget and Logistics object when the plan breaks the budget or the schedule, and Planner turns the approved plan into a timed route. The whole negotiation streams live to the user, and the result is drawn on a 3D map of the city.",
    steps: [
      {
        title: "Trip request",
        text: "City, dates (up to 7 days), budget, group size and interests.",
        lit: ["f", "o"],
        flow: [[["f", "o"]]],
      },
      {
        title: "Interest proposes",
        text: "The LLM suggests real places and activities that match the interests.",
        lit: ["i"],
        flow: [[["o", "i"]]],
      },
      {
        title: "Budget and Logistics check",
        text: "Code checks the total cost and whether each day fits a realistic schedule, using OpenStreetMap coordinates.",
        lit: ["b", "l"],
        flow: [[["i", "b"], ["i", "l"]]],
      },
      {
        title: "Negotiation",
        text: "On an objection, Interest proposes alternatives, for at most two rounds.",
        lit: ["i", "b", "l"],
        flow: [[["b", "i"], ["l", "i"]], [["i", "b"], ["i", "l"]]],
      },
      {
        title: "Planner builds the route",
        text: "The approved plan becomes a timed daily schedule, streamed over SSE and shown on the 3D map.",
        lit: ["p", "s"],
        flow: [[["b", "p"], ["l", "p"]], [["p", "s"]]],
      },
    ],
    features: [
      "Live agent chat with proposals, objections and approvals as they happen",
      "3D city map with the route on it, lit by the real sun of that place and hour",
      "Budget simulator with an A/B comparison of the current and a cheaper plan",
      "Drag-and-drop itinerary editing with automatic re-timing",
      "Read-only share links that the owner can turn off",
      "EN / AZ interface; agents reply in the language the trip was started in",
      "Glass panels over the map; drag the bar of the day and the clock, the camera and the daylight move with it",
      "A real Istanbul run on the start page that anyone can replay without an account",
    ],
    metrics: [
      { value: "4", label: "agents" },
      { value: "2", label: "negotiation rounds max" },
      { value: "7", label: "days per trip" },
      { value: "3", label: "Docker services" },
    ],
    decisions: [
      "Cost and distance checks run in code; the LLM only writes proposals and short messages, which keeps token cost low.",
      "The agents use OpenAI gpt-6-luna. If it fails, the system switches to OpenRouter and says so openly in the agent chat.",
      "The budget simulator only trims approved stops and never invents new places.",
      "On Vercel the agents run inside the streaming request and every message goes through Postgres, so any server instance can serve the live stream.",
      "A public demo spends real LLM money, so daily trip caps and rate limits are stored in the database and survive restarts.",
      "Devices without WebGL 2, or too slow for the 3D city, get a flat map with the same features.",
      "GitHub Actions runs the backend and frontend tests and the build on every pull request. No test calls a paid API.",
    ],
    run: "cp .env.example .env && docker compose up --build",
  },

  "study-cost-planner": {
    tagline: "Plan studying abroad with numbers you can trace to a source.",
    problem:
      "Students compare universities by headline tuition, but the real cost includes living, insurance, visa and transport, and scholarships change the picture completely. The information is scattered, and AI tools often make figures up.",
    audience: [
      "Students planning a bachelor's or master's degree abroad",
      "Families budgeting for study costs and scholarships",
      "Advisors who need cited, reproducible estimates",
    ],
    idea:
      "Nine agents run as a deterministic pipeline over a shared planning context. Costs come from cited sources, every calculation is plain Python, and the LLM only handles language: understanding the request, narrating scenarios and writing summaries.",
    steps: [
      {
        title: "Intake",
        text: "A budget form or a chat message is turned into a structured profile.",
        lit: ["i"],
        flow: [],
      },
      {
        title: "Retrieval",
        text: "Candidate universities and programs are found with SQL and pgvector.",
        lit: ["r"],
        flow: [[["i", "r"]]],
      },
      {
        title: "Cost and currency",
        text: "Tuition and living costs come from the database with sources; currencies are normalized with FX risk.",
        lit: ["t", "c"],
        flow: [[["r", "t"]], [["t", "c"]]],
      },
      {
        title: "Scenarios and budget",
        text: "Frugal, moderate and comfortable scenarios are matched against the budget.",
        lit: ["s", "b"],
        flow: [[["c", "s"]], [["s", "b"]]],
      },
      {
        title: "Scholarships and eligibility",
        text: "Applicable awards are gathered, and each gets an explainable eligibility verdict.",
        lit: ["h", "e"],
        flow: [[["b", "h"]], [["h", "e"]]],
      },
      {
        title: "Net value and verification",
        text: "Universities are ranked by cost after aid, and a verifier checks sources and calculations.",
        lit: ["n", "v"],
        flow: [[["e", "n"]], [["n", "v"]]],
      },
    ],
    features: [
      "Total real cost: tuition plus living, insurance, visa, transport and hidden costs",
      "Scholarship discovery with an eligible / likely / unknown / ineligible verdict",
      "Net-cost ranking after the best award you may qualify for",
      "Deadline-aware application plan and a personal tracker",
      "Cost radar, cash-flow Sankey and inflation forecast charts",
      "Downloadable PDF report with sources cited",
    ],
    metrics: [
      { value: "9", label: "planning agents" },
      { value: "93", label: "automated tests" },
      { value: "25", label: "API endpoints" },
      { value: "14", label: "database tables" },
    ],
    decisions: [
      "LLM for language, Python for math, so every number is reproducible and auditable.",
      "The system works end to end without an API key, using deterministic fallbacks.",
      "Each figure is labelled sourced or estimate, so nothing claims more certainty than it has.",
    ],
    run: "docker compose up --build",
  },

  "insurance-prediction": {
    tagline: "Predicting all 7 insurance policy options at once, measured against an honest baseline.",
    problem:
      "In an insurance quote funnel, knowing which options a customer will finally buy helps with pricing and cross-selling. On this data, simply predicting the last quote the customer viewed is already about 92.5% accurate, so a model's headline accuracy can look impressive while adding almost nothing.",
    audience: [
      "Insurance analytics and pricing teams",
      "Recommendation systems that need to know when a customer will change their mind",
      "ML practitioners interested in honest evaluation",
    ],
    idea:
      "Treat the 7 policy options as one multi-output classification problem, engineer features from each customer's quote journey, and judge every model against the last-quote baseline. The real question is whether a model can learn when a customer will move away from their last quote.",
    steps: [
      {
        title: "Exploratory analysis",
        text: "Profiling the quote sequences and finding how dominant the last-quote signal is.",
        lit: ["d", "b"],
        flow: [],
      },
      {
        title: "Journey features",
        text: "Cost statistics, price volatility and how often each option switched between quotes.",
        lit: ["f"],
        flow: [[["d", "f"]]],
      },
      {
        title: "Leakage-free preprocessing",
        text: "Imputation and encoding are fitted on the training split only.",
        lit: ["m"],
        flow: [[["f", "m"]]],
      },
      {
        title: "Multi-output models",
        text: "Random Forest, XGBoost and CatBoost inside MultiOutputClassifier, side by side with the baseline.",
        lit: ["o", "b"],
        flow: [[["m", "o"], ["b", "o"]]],
      },
      {
        title: "Tuning and interpretation",
        text: "RandomizedSearchCV on the hardest target, cross-validation, a confusion matrix and SHAP.",
        lit: ["m", "o"],
        flow: [[["m", "o"]]],
      },
    ],
    features: [
      "Seven targets (A–G) predicted by one model",
      "A baseline comparison for every option, not accuracy in a vacuum",
      "Per-target overfitting check: train–test gap of 1 point or less",
      "Deep dive on the hardest target with SHAP explanations",
      "Inference demo that decodes the full 7-option package",
    ],
    metrics: [
      { value: "92.54%", label: "model, average per option" },
      { value: "92.48%", label: "last-quote baseline" },
      { value: "6 / 7", label: "options beat the baseline" },
      { value: "19,402", label: "test customers" },
    ],
    decisions: [
      "The baseline is reported next to every result, even though it makes the gain look small.",
      "The model's value is concentrated where it matters: the hardest target and customers with unstable histories.",
      "Fitted preprocessing lives in the modeling notebook, so nothing leaks from the test set.",
    ],
    run: "pip install -r requirements.txt",
  },

  "smart-git-cli": {
    tagline: "Conventional Commit messages and release notes, written from your git diff.",
    problem:
      "Good commit messages and changelogs take time, so they are often skipped or vague. That makes history hard to read and releases hard to explain.",
    audience: [
      "Developers who want clean Conventional Commits without the effort",
      "Maintainers who need a changelog for each release",
      "Small teams keeping a readable git history",
    ],
    idea:
      "A small command-line tool reads the staged diff, asks gpt-4o-mini for a Conventional Commit message, shows a preview and commits only after you confirm. A second command turns the commits since the last tag into a changelog.",
    steps: [
      {
        title: "Read the diff",
        text: "Uses the staged diff, or the unstaged diff when nothing is staged.",
        lit: ["d"],
        flow: [],
      },
      {
        title: "Generate the message",
        text: "gpt-4o-mini writes a Conventional Commit message from a short prompt.",
        lit: ["l"],
        flow: [[["d", "l"]]],
      },
      {
        title: "Confirm",
        text: "A preview with a [Y/n] prompt appears before anything is committed.",
        lit: ["p", "c"],
        flow: [[["l", "p"]], [["p", "c"]]],
      },
      {
        title: "Release notes",
        text: "smart-git release collects the commits from the last tag to HEAD into CHANGELOG.md.",
        lit: ["t", "n"],
        flow: [[["t", "l"]], [["l", "n"]]],
      },
    ],
    features: [
      "Works in any git repository after a single install",
      "Interactive confirmation before every commit",
      "Cost-aware: short prompts, a small token limit and a diff cap of about 6,000 characters",
      "Clear errors for a missing API key, a missing repository or an empty diff",
      "API key read from a git-ignored .env file",
    ],
    metrics: [
      { value: "2", label: "commands" },
      { value: "~6k", label: "characters of diff max" },
      { value: "MIT", label: "license" },
    ],
    decisions: [
      "Nothing is committed without an explicit yes from the user.",
      "The diff size is capped, so a huge change can't produce a huge bill.",
    ],
    run: "pip install git+https://github.com/Khayal07/Smart-Git-CLI.git",
  },

  "fixtora": {
    tagline: "A tournament manager in plain Java: fixtures, live standings and a knockout, with a web app on top.",
    problem:
      "Small leagues between friends, schools or clubs are often run on paper or in a spreadsheet. Working out who plays whom, adding up points and breaking ties by hand is slow and easy to get wrong, and a wrong table starts arguments.",
    audience: [
      "Organizers of school, office or friends' football and FIFA leagues",
      "Clubs running a small round-robin league with a playoff",
      "Java learners who want to see core OOP in a complete, working project",
    ],
    idea:
      "Fixtora was my Java course project, so the core uses only core Java: classes, inheritance, interfaces, ArrayList, LinkedList, arrays and custom exceptions, with no frameworks or external libraries. One Tournament class makes every change, and both a console menu and a web app talk to it. The web layer uses the HTTP server built into the JDK and a React front end.",
    steps: [
      {
        title: "Add teams",
        text: "Teams are added by name; a duplicate name is rejected with a custom exception.",
        lit: ["t"],
        flow: [],
      },
      {
        title: "Build the fixtures",
        text: "The circle method pairs every team with every other team once and gives a BYE when the count is odd.",
        lit: ["c"],
        flow: [[["t", "c"]]],
      },
      {
        title: "Play from a queue",
        text: "Upcoming matches wait in a LinkedList used as a queue; each result is checked before it is saved.",
        lit: ["q", "r"],
        flow: [[["c", "q"]], [["q", "r"]]],
      },
      {
        title: "Standings and head-to-head",
        text: "A hand-written bubble sort orders the table by points, goal difference and goals scored; a 2D array keeps every head-to-head score.",
        lit: ["s", "h"],
        flow: [[["r", "s"], ["r", "h"]]],
      },
      {
        title: "Knockout",
        text: "The top 4 play two semi-finals and a final; penalties decide a level match.",
        lit: ["k"],
        flow: [[["s", "k"]]],
      },
      {
        title: "Web app",
        text: "The JDK's HTTP server sends the state as JSON to a React app with animated standings, a heatmap and a bracket.",
        lit: ["w", "u"],
        flow: [[["r", "w"]], [["w", "u"]]],
      },
    ],
    features: [
      "Round-robin fixtures by the circle method, with a BYE when the team count is odd",
      "Standings by points, then goal difference, then goals scored, sorted with a hand-written bubble sort",
      "Head-to-head grid stored in a 2D array and shown as a heatmap",
      "Top-4 knockout where penalties decide a level match",
      "Football (3-1-0) or basketball (2-0, no draws) rules through one ScoringRule interface",
      "Wrong input never crashes it: custom checked exceptions become clear messages in the console and the web app",
    ],
    metrics: [
      { value: "35", label: "Java classes" },
      { value: "0", label: "external Java libraries" },
      { value: "2", label: "ways to play: console and web" },
    ],
    decisions: [
      "Only the Tournament class changes the state; the console and the web server just ask it, so both always agree.",
      "Fixture generation and sorting are written by hand instead of library calls, so every step can be explained.",
      "The React build is committed, so running the project needs only Java, not Node.js.",
    ],
    run: "javac -d bin $(find src -name \"*.java\") && java -cp bin app.Main --web",
  },
};
