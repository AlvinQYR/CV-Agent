import type { Blocks } from "../../src/schemas/types.js";

export const minimalBlocks: Blocks = {
  header: {
    name: "Alice Doe",
    city: "Paris",
    email: "alice@example.com",
    phone: "+33 6 00 00 00 00",
    links: ["linkedin.com/in/alice"]
  },
  education: [
    {
      organization: "School",
      title: "Degree",
      city: "Paris",
      dates: "2020-2022",
      bullets: ["A", "B", "C"]
    }
  ],
  experience: [
    {
      organization: "Company",
      title: "Analyst",
      city: "Paris",
      dates: "2022-2024",
      bullets: ["Did work", "Did more work", "Delivered value"]
    }
  ],
  skills: {
    groups: [
      { name: "Tools", items: ["Excel", "SQL"] },
      { name: "Languages", items: ["English", "French"] }
    ]
  },
  languages: ["English", "French"]
};

export const worstCaseBlocks: Blocks = {
  ...minimalBlocks,
  summary:
    "Experienced professional with extensive exposure to multiple complex projects and broad responsibilities.",
  experience: new Array(8).fill(null).map((_, index) => ({
    organization: `Company ${index}`,
    title: "Role",
    city: "Paris",
    dates: "2020-2024",
    bullets: new Array(8)
      .fill(null)
      .map((__, b) => `Responsible for successfully delivering significantly impactful initiative number ${b} in detail.`)
  })),
  projects: new Array(4).fill(null).map((_, index) => ({
    organization: `Project ${index}`,
    title: "Lead",
    city: "Paris",
    dates: "2021",
    bullets: ["Big project", "Large project", "Complex project", "Cross-functional project"]
  })),
  leadership: new Array(4).fill(null).map((_, index) => ({
    organization: `Org ${index}`,
    title: "Chair",
    city: "Paris",
    dates: "2022",
    bullets: ["Managed team", "Coordinated roadmap", "Improved process", "Reported outcomes"]
  })),
  customSections: [
    {
      title: "Awards",
      items: ["Award 1", "Award 2", "Award 3"]
    }
  ],
  interests: ["Running", "Chess", "Travel"]
};
