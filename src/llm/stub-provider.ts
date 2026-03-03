import type { GenerateBlocksInput, LLMProvider } from "./types.js";

export class StubLLMProvider implements LLMProvider {
  async generateBlocks(input: GenerateBlocksInput): Promise<unknown> {
    const name =
      (input.analysisPayload.personalInfo as { name?: string } | undefined)?.name ??
      "Candidate Name";

    return {
      header: {
        name,
        city: "Paris, France",
        email: "candidate@example.com",
        phone: "+33 6 00 00 00 00",
        links: ["linkedin.com/in/candidate"]
      },
      education: [
        {
          organization: "HEC Paris",
          title: "MSc Finance",
          city: "Paris",
          dates: "09/2022 - 06/2024",
          bullets: [
            "Focused on corporate finance, valuation, and capital markets.",
            "Completed quantitative coursework and applied case analysis.",
            "Graduated with strong academic standing and practical projects."
          ]
        }
      ],
      experience: [
        {
          organization: "Example Bank",
          title: "Analyst Intern",
          city: "Paris",
          dates: "01/2024 - 06/2024",
          bullets: [
            "Built weekly KPI reports for deal pipeline and portfolio tracking.",
            "Prepared management-ready slides and due diligence summaries.",
            "Supported valuation models and quality checks across transactions."
          ]
        }
      ],
      skills: {
        groups: [
          {
            name: "Tools",
            items: ["Excel", "PowerPoint", "SQL", "Python"]
          },
          {
            name: "Finance",
            items: ["Valuation", "Financial Modeling", "Market Research"]
          }
        ]
      },
      languages: ["English (Fluent)", "French (Professional)"]
    };
  }
}
