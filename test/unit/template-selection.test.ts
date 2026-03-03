import { describe, expect, it } from "vitest";
import { selectTemplate } from "../../src/template-selection/select-template.js";

const base = {
  name: "x",
  layoutProfileJson: {},
  skeletonJson: {},
  assetId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  isActive: true
};

describe("selectTemplate", () => {
  it("uses explicit template id when valid", () => {
    const templates = [
      {
        ...base,
        id: "finance_fr_a4",
        templateJson: {
          id: "finance_fr_a4",
          meta: {
            country: "FR",
            language: "en",
            industry: "finance",
            roleFamily: ["General"],
            seniority: ["junior"],
            pageSize: "A4"
          }
        }
      },
      {
        ...base,
        id: "tech_us_letter",
        templateJson: {
          id: "tech_us_letter",
          meta: {
            country: "US",
            language: "en",
            industry: "tech",
            roleFamily: ["General"],
            seniority: ["junior"],
            pageSize: "Letter"
          }
        }
      }
    ] as any;

    const selected = selectTemplate(
      {
        inferredIndustry: "finance",
        roleFamily: "General",
        seniority: "junior",
        outputLanguage: "en",
        countryPreference: "FR"
      },
      templates,
      "tech_us_letter"
    );

    expect(selected.id).toBe("tech_us_letter");
  });

  it("deterministically uses score and tie-break", () => {
    const templates = [
      {
        ...base,
        id: "t1",
        templateJson: {
          id: "t1",
          meta: {
            country: "FR",
            language: "en",
            industry: "finance",
            roleFamily: ["General"],
            seniority: ["junior"],
            pageSize: "A4"
          }
        }
      },
      {
        ...base,
        id: "t2",
        templateJson: {
          id: "t2",
          meta: {
            country: "FR",
            language: "en",
            industry: "tech",
            roleFamily: ["General"],
            seniority: ["junior"],
            pageSize: "A4"
          }
        }
      }
    ] as any;

    const input = {
      inferredIndustry: "finance",
      roleFamily: "General",
      seniority: "junior",
      outputLanguage: "en",
      countryPreference: "FR"
    };

    expect(selectTemplate(input, templates).id).toBe("t1");
    expect(selectTemplate(input, templates).id).toBe("t1");
  });

  it("falls back to default template if top score below 40", () => {
    const templates = [
      {
        ...base,
        id: "finance_fr_a4",
        templateJson: {
          id: "finance_fr_a4",
          meta: {
            country: "FR",
            language: "en",
            industry: "finance",
            roleFamily: ["General"],
            seniority: ["junior"],
            pageSize: "A4"
          }
        }
      },
      {
        ...base,
        id: "weak",
        templateJson: {
          id: "weak",
          meta: {
            country: "CN",
            language: "zh",
            industry: "tech",
            roleFamily: ["Engineering"],
            seniority: ["senior"],
            pageSize: "A4"
          }
        }
      }
    ] as any;

    const selected = selectTemplate(
      {
        inferredIndustry: "finance",
        roleFamily: "General",
        seniority: "junior",
        outputLanguage: "fr",
        countryPreference: "US"
      },
      templates
    );

    expect(selected.id).toBe("finance_fr_a4");
  });
});
