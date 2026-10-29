import {
  PathlyGapItem,
  PathlyPlanResult,
  PathlyScheduleItem,
} from "@/lib/pathly-api";

export interface PathlyDemoScenario {
  id: string;
  title: string;
  description: string;
  candidate: string;
  companyIds: string[];
  companyScores: Record<string, number>;
  weeks: number;
  hoursPerWeek: number;
  readiness: number;
  totalHours: number;
  strengths: string[];
  gaps: Array<PathlyGapItem & { topics: string[] }>;
  summary: string;
  project: string;
  resumeAdvice: string;
  interviewAdvice: string;
}

export const PATHLY_DEMO_SCENARIOS: PathlyDemoScenario[] = [
  {
    id: "early-career-backend",
    title: "Early-career backend engineer",
    description: "Show skill gaps, a realistic study plan, and a starter portfolio project.",
    candidate: "Early-career Backend Engineer",
    companyIds: ["google", "microsoft"],
    companyScores: { google: 51.8, microsoft: 53.0 },
    weeks: 10,
    hoursPerWeek: 8,
    readiness: 52.4,
    totalHours: 54,
    strengths: ["SQL", "Communication", "Frontend"],
    gaps: [
      {
        category_code: "DSA",
        category_name: "Data Structures & Algorithms",
        candidate_level: 4,
        required_level: 8,
        gap: 4,
        weight: 1.3,
        weighted_gap: 5.2,
        hours: 24,
        hours_label: "24 hrs (estimate)",
        topics: ["Arrays, trees, and graph patterns", "Timed problem-solving practice"],
      },
      {
        category_code: "SYSD",
        category_name: "System Design & Architecture",
        candidate_level: 4,
        required_level: 7,
        gap: 3,
        weight: 1.25,
        weighted_gap: 3.75,
        hours: 18,
        hours_label: "18 hrs (estimate)",
        topics: ["API design and service boundaries", "Caching and database trade-offs"],
      },
      {
        category_code: "COD",
        category_name: "Coding & Scripting",
        candidate_level: 5,
        required_level: 7,
        gap: 2,
        weight: 1.25,
        weighted_gap: 2.5,
        hours: 12,
        hours_label: "12 hrs (estimate)",
        topics: ["Clean code and code review", "Concurrency fundamentals"],
      },
    ],
    summary:
      "A strong SQL and communication foundation gives this early-career backend engineer a clear starting point. Prioritize interview problem-solving and system-design fundamentals before expanding the portfolio.",
    project:
      "Build and document a small event-driven task service with a REST API, PostgreSQL, tests, and a simple deployment pipeline.",
    resumeAdvice:
      "Make project impact concrete: describe the API, data model, test coverage, and the engineering decisions made. Keep claims measurable and verifiable.",
    interviewAdvice:
      "Practice explaining problem-solving trade-offs aloud, then work through a basic service design from requirements to data storage and failure handling.",
  },
  {
    id: "cloud-backend-transition",
    title: "Cloud-to-backend transition",
    description: "Demonstrate transferable strengths and a focused cloud/backend roadmap.",
    candidate: "Cloud Operations Engineer",
    companyIds: ["microsoft", "amazon"],
    companyScores: { microsoft: 70.2, amazon: 67.2 },
    weeks: 12,
    hoursPerWeek: 10,
    readiness: 68.7,
    totalHours: 48,
    strengths: ["Cloud Computing", "Operating Systems", "Networking"],
    gaps: [
      {
        category_code: "COD",
        category_name: "Coding & Scripting",
        candidate_level: 5,
        required_level: 8,
        gap: 3,
        weight: 1.25,
        weighted_gap: 3.75,
        hours: 18,
        hours_label: "18 hrs (estimate)",
        topics: ["Build service APIs", "Testing and code organization"],
      },
      {
        category_code: "SYSD",
        category_name: "System Design & Architecture",
        candidate_level: 5,
        required_level: 8,
        gap: 3,
        weight: 1.25,
        weighted_gap: 3.75,
        hours: 18,
        hours_label: "18 hrs (estimate)",
        topics: ["Distributed system fundamentals", "Resilience and observability"],
      },
      {
        category_code: "DSA",
        category_name: "Data Structures & Algorithms",
        candidate_level: 5,
        required_level: 7,
        gap: 2,
        weight: 1.3,
        weighted_gap: 2.6,
        hours: 12,
        hours_label: "12 hrs (estimate)",
        topics: ["Common interview patterns", "Complexity analysis"],
      },
    ],
    summary:
      "Existing infrastructure and operations experience transfers well into backend engineering. The roadmap builds application coding and distributed-systems evidence on top of those strengths.",
    project:
      "Create a cloud-deployed URL shortener with rate limiting, persistent storage, health checks, dashboards, and an automated test pipeline.",
    resumeAdvice:
      "Translate operations work into engineering outcomes: reliability improvements, automation, incident learning, and the scale of systems supported.",
    interviewAdvice:
      "Connect infrastructure experience to service design. Be ready to discuss availability, observability, load management, and the coding choices behind a production service.",
  },
  {
    id: "production-ai-engineer",
    title: "Data scientist moving into production AI",
    description: "Show how a modeling profile can grow into deployable AI systems.",
    candidate: "Applied Data Scientist",
    companyIds: ["google", "amazon"],
    companyScores: { google: 76.0, amazon: 72.4 },
    weeks: 8,
    hoursPerWeek: 12,
    readiness: 74.2,
    totalHours: 54,
    strengths: ["Artificial Intelligence & ML", "SQL", "Data Engineering"],
    gaps: [
      {
        category_code: "CLOUD",
        category_name: "Cloud Computing & DevOps",
        candidate_level: 4,
        required_level: 8,
        gap: 4,
        weight: 1.15,
        weighted_gap: 4.6,
        hours: 24,
        hours_label: "24 hrs (estimate)",
        topics: ["Containerize and deploy a model API", "Monitoring and model versioning"],
      },
      {
        category_code: "SYSD",
        category_name: "System Design & Architecture",
        candidate_level: 5,
        required_level: 8,
        gap: 3,
        weight: 1.25,
        weighted_gap: 3.75,
        hours: 18,
        hours_label: "18 hrs (estimate)",
        topics: ["Design an inference service", "Queues, caching, and scaling"],
      },
      {
        category_code: "SWE",
        category_name: "Software Engineering & Testing",
        candidate_level: 5,
        required_level: 7,
        gap: 2,
        weight: 1.1,
        weighted_gap: 2.2,
        hours: 12,
        hours_label: "12 hrs (estimate)",
        topics: ["Unit and integration testing", "CI/CD for model services"],
      },
    ],
    summary:
      "This candidate already has strong modeling and data foundations. The next step is demonstrating production readiness: reliable serving, monitoring, and thoughtful system design.",
    project:
      "Package a small retrieval-augmented question-answering service with an API, evaluation tests, deployment configuration, and latency monitoring.",
    resumeAdvice:
      "Show the complete lifecycle of each model project: data, evaluation method, deployment, monitoring, and the documented limits of the system.",
    interviewAdvice:
      "Prepare to explain model quality and production trade-offs together, including evaluation, latency, cost, monitoring, and safe failure behavior.",
  },
  {
    id: "senior-interview-sprint",
    title: "Senior engineer interview sprint",
    description: "Show a high-readiness candidate using a short, targeted interview plan.",
    candidate: "Senior Software Engineer",
    companyIds: ["google", "meta"],
    companyScores: { google: 87.4, meta: 84.8 },
    weeks: 6,
    hoursPerWeek: 15,
    readiness: 86.1,
    totalHours: 30,
    strengths: ["Coding & Scripting", "Software Engineering", "Cloud Computing"],
    gaps: [
      {
        category_code: "SYSD",
        category_name: "System Design & Architecture",
        candidate_level: 7,
        required_level: 9,
        gap: 2,
        weight: 1.25,
        weighted_gap: 2.5,
        hours: 12,
        hours_label: "12 hrs (estimate)",
        topics: ["Capacity estimates and bottlenecks", "Resilience and data consistency"],
      },
      {
        category_code: "COMM",
        category_name: "Communication & Collaboration",
        candidate_level: 7,
        required_level: 9,
        gap: 2,
        weight: 0.85,
        weighted_gap: 1.7,
        hours: 12,
        hours_label: "12 hrs (estimate)",
        topics: ["Concise architecture walkthroughs", "Leadership and impact stories"],
      },
      {
        category_code: "DSA",
        category_name: "Data Structures & Algorithms",
        candidate_level: 7,
        required_level: 8,
        gap: 1,
        weight: 1.3,
        weighted_gap: 1.3,
        hours: 6,
        hours_label: "6 hrs (estimate)",
        topics: ["Timed practice on weak patterns", "Review edge cases and complexity"],
      },
    ],
    summary:
      "The candidate is already near target readiness. Use the short runway for focused system-design practice, clear communication, and realistic interview simulations rather than broad study.",
    project:
      "Polish one existing project into a concise architecture case study with a diagram, design trade-offs, reliability choices, and measurable outcomes.",
    resumeAdvice:
      "Lead with scope and impact. Make ownership, technical decisions, and cross-team influence easy to understand in the first few bullets.",
    interviewAdvice:
      "Run timed system-design and behavioral mocks. Practice stating assumptions, structuring the discussion, and summarizing trade-offs before time runs out.",
  },
];

const CHECKLISTS: Record<string, Array<{ category_code: string; text: string }>> = {
  Skills: [
    { category_code: "DSA", text: "Complete focused practice in the top interview patterns." },
    { category_code: "SYSD", text: "Present one end-to-end system design and defend the trade-offs." },
    { category_code: "COD", text: "Ship a small, tested feature and request a code review." },
  ],
  Projects: [
    { category_code: "SWE", text: "Publish a portfolio project with setup steps and tests." },
    { category_code: "CLOUD", text: "Document deployment, monitoring, and recovery choices." },
  ],
  Resume: [
    { category_code: "COMM", text: "Tailor the summary and strongest impact bullets to the target role." },
    { category_code: "SWE", text: "Verify every technical and quantitative resume claim." },
  ],
  "Mock interviews": [
    { category_code: "DSA", text: "Complete one timed coding mock and review the recording." },
    { category_code: "SYSD", text: "Complete one system-design mock with peer feedback." },
  ],
  Applications: [
    { category_code: "COMM", text: "Identify target roles and prepare a concise referral message." },
    { category_code: "APTI", text: "Track applications, recruiter follow-ups, and interview dates." },
  ],
};

function makeSchedule(scenario: PathlyDemoScenario): PathlyScheduleItem[] {
  return Array.from({ length: scenario.weeks }, (_, index) => {
    const gap = scenario.gaps[index % scenario.gaps.length];
    return {
      week_number: index + 1,
      focus_category: gap.category_code,
      category_name: gap.category_name,
      allocated_hours: scenario.hoursPerWeek,
      topics: gap.topics,
      milestone: `Week ${index + 1}: complete a ${gap.category_code} practice milestone and capture the outcome.`,
    };
  });
}

function makeMermaid(scenario: PathlyDemoScenario): PathlyPlanResult["plan_json"]["mermaid"] {
  const schedule = makeSchedule(scenario);
  const roadmapNodes = schedule
    .map((week) => `  W${week.week_number}[Week ${week.week_number}: ${week.focus_category}]`)
    .join("\n");
  const roadmapLinks = schedule
    .slice(1)
    .map((week) => `  W${week.week_number - 1} --> W${week.week_number}`)
    .join("\n");
  const gapNodes = scenario.gaps
    .map((gap, index) => `  G${index + 1}[${gap.category_code}: ${gap.gap} point gap]`)
    .join("\n");
  const companyNodes = scenario.companyIds
    .map((company, index) => `  C${index + 1}[${company}: ${scenario.companyScores[company]}% readiness]`)
    .join("\n");
  const companyLinks = scenario.companyIds
    .map((_, index) => `  Candidate --> C${index + 1}`)
    .join("\n");
  const tasks = schedule
    .map((week) => {
      const startDate = new Date(Date.UTC(2026, 10, 2 + (week.week_number - 1) * 7))
        .toISOString()
        .slice(0, 10);
      return `  Week ${week.week_number} :w${week.week_number}, ${startDate}, 7d`;
    })
    .join("\n");

  return {
    roadmap_flowchart: `flowchart TD\n  Start[Start: ${scenario.candidate}]\n${roadmapNodes}\n${roadmapLinks}\n  Finish[Interview ready]\n  Start --> W1\n  W${scenario.weeks} --> Finish`,
    gap_flow: `flowchart LR\n  Current[Current profile] --> Priority[Prioritized gaps]\n${gapNodes}\n  Priority --> G1\n${scenario.gaps.slice(1).map((_, index) => `  G${index + 1} --> G${index + 2}`).join("\n")}\n  G${scenario.gaps.length} --> Practice[Targeted practice]`,
    gantt: `gantt\n  title Pathly ${scenario.weeks}-Week Demo Roadmap\n  dateFormat YYYY-MM-DD\n  axisFormat %b %d\n${tasks}`,
    company_comparison: `flowchart TD\n  Candidate[${scenario.candidate}]\n${companyNodes}\n${companyLinks}`,
  };
}

function makeMarkdown(
  scenario: PathlyDemoScenario,
  schedule: PathlyScheduleItem[],
  mermaid: PathlyPlanResult["plan_json"]["mermaid"],
): string {
  const gapRows = scenario.gaps
    .map(
      (gap) =>
        `| ${gap.category_code} | ${gap.category_name} | ${gap.gap} | ${gap.weight.toFixed(2)}x | ${gap.weighted_gap.toFixed(2)} | ${gap.hours}h |`,
    )
    .join("\n");
  const scheduleRows = schedule
    .map(
      (week) =>
        `| ${week.week_number} | ${week.focus_category} | ${week.category_name} | ${week.topics.join(", ")} | ${week.allocated_hours}h | ${week.milestone} |`,
    )
    .join("\n");
  const tasks = Object.entries(CHECKLISTS)
    .map(
      ([group, items]) =>
        `### ${group}\n${items
          .map((item) => `- [ ] [${item.category_code}] ${item.text}`)
          .join("\n")}`,
    )
    .join("\n\n");

  return `# Pathly Career Planning & Preparation Roadmap

> **Demo scenario:** ${scenario.title}. This is a fixed frontend preview, not a live candidate assessment.

## 1. Executive Summary
${scenario.summary}

**Candidate:** ${scenario.candidate}  
**Target companies:** ${scenario.companyIds.join(", ")}  
**Timeline:** ${scenario.weeks} weeks at ${scenario.hoursPerWeek} hours/week

## 2. Readiness Assessment & Benchmarks
The demo profile has **${scenario.readiness}%** illustrative readiness. Strengths include **${scenario.strengths.join(", ")}**.

\`\`\`mermaid
${mermaid.company_comparison}
\`\`\`

## 3. Skill Gap Analysis
| RADIX Code | Category | Gap | Weight | Weighted Score | Est. Hours |
|---|---|---:|---:|---:|---:|
${gapRows}

\`\`\`mermaid
${mermaid.gap_flow}
\`\`\`

## 4. Strategic Study Plan
The estimated study requirement is **${scenario.totalHours} hours**, within the available **${scenario.weeks * scenario.hoursPerWeek} hours**.

| Week | Focus | Domain | Topics | Hours | Milestone |
|---:|---|---|---|---:|---|
${scheduleRows}

\`\`\`mermaid
${mermaid.gantt}
\`\`\`

${tasks}

## 5. Recommended Portfolio Project
${scenario.project}

## 6. Resume Revisions
${scenario.resumeAdvice}

## 7. Interview Preparation
${scenario.interviewAdvice}

## 8. Career Outlook
Use the first phase to close the highest-priority gap, the middle phase to demonstrate the skill in a portfolio or mock, and the final phase to polish interview stories and apply to target roles.

\`\`\`mermaid
${mermaid.roadmap_flowchart}
\`\`\`
`;
}

export function createPathlyDemoPlan(scenario: PathlyDemoScenario): PathlyPlanResult {
  const schedule = makeSchedule(scenario);
  const mermaid = makeMermaid(scenario);
  const gaps: PathlyGapItem[] = scenario.gaps.map(
    ({ topics: _topics, ...gap }) => gap,
  );
  const checklists = Object.fromEntries(
    Object.entries(CHECKLISTS).map(([group, items]) => [
      group,
      items.map((item) => ({ ...item, done: false })),
    ]),
  );

  return {
    plan_json: {
      stats: {
        readiness: scenario.readiness,
        top_3_gaps: gaps.map((gap) => gap.category_code),
        total_hours: scenario.totalHours,
        available_hours: scenario.weeks * scenario.hoursPerWeek,
        hours_variance: scenario.weeks * scenario.hoursPerWeek - scenario.totalHours,
        strengths: scenario.strengths,
      },
      gaps,
      schedule,
      checklists,
      mermaid,
    },
    markdown: makeMarkdown(scenario, schedule, mermaid),
  };
}
