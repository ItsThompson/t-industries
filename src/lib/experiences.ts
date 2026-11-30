import { ACCENTS } from "./accents";

export interface Experience {
  id: string;
  company: string;
  role: string;
  startMonthIso: string;
  endMonthIso: string;
  description: string;
  accent: string;
  highlight: boolean;
  highlightSummary?: string;
}

export type HighlightedExperience = Experience & { highlightSummary: string };

export const experiences: Experience[] = [
  {
    id: "amazon",
    accent: ACCENTS.amazon,
    company: "Amazon (Veeqo)",
    role: "Front-End Engineer",
    startMonthIso: "2025-09",
    endMonthIso: "2026-09",
    highlight: true,
    highlightSummary:
      "Cut frontend build times by 82% and page latency by 75%. Delivered 5 React settings pages to 50,000+ sellers with zero rollbacks.",
    description:
      "Reduced frontend build times by ~82% and page latency by ~75% by designing the monolith-to-microservices migration architecture, shipping 5 React settings pages to 50,000+ sellers with zero rollbacks. Owned features end-to-end from Figma to post-launch analytics, achieving 76% user retention on Custom Bookmarks and building an AI-powered changelog pipeline eliminating manual work for support/sales teams.",
  },
  {
    id: "criisp",
    accent: ACCENTS.criisp,
    company: "University of Bath CRIISP",
    role: "Research Assistant",
    startMonthIso: "2024-08",
    endMonthIso: "2025-09",
    highlight: true,
    highlightSummary:
      "Cut SEM creation time by 30% by improving academic paper retrieval UX and optimizing Firebase queries.",
    description:
      "Reduced SEM creation time by 30% by improving retrieval of academic paper summaries from Firebase, building software that helps scientists visually model the factors influencing pain perception.",
  },
  {
    id: "msd",
    accent: ACCENTS.msd,
    company: "MSD",
    role: "MLOps Intern, GenAI",
    startMonthIso: "2024-06",
    endMonthIso: "2024-07",
    highlight: true,
    highlightSummary:
      "Cut document processing time by 48% with a RAG pipeline capable of processing 10,000 documents concurrently.",
    description:
      "Reduced document processing time by 48% by deploying a scalable RAG pipeline using AWS Step Functions and Lambda, capable of concurrently processing 10,000 documents through an optimized ingestion, embedding, and storage architecture.",
  },
  {
    id: "coding-for-all",
    accent: ACCENTS.primary,
    company: "Coding For All",
    role: "Co-Founder",
    startMonthIso: "2021-09",
    endMonthIso: "2023-12",
    highlight: false,
    description:
      "Founded a programming education initiative, designing 2 curriculums teaching programmatic thinking and web development to ~20 students over 3 terms, and mentoring 3 student teachers into leadership roles.",
  },
  {
    id: "coding-for-good",
    accent: ACCENTS.primary,
    company: "Coding For Good",
    role: "Project Manager & Engineer",
    startMonthIso: "2021-12",
    endMonthIso: "2023-02",
    highlight: false,
    description:
      "Led a team of 6 engineers to deliver a MERN app that algorithmically curated music for dementia patients, achieving 85% user satisfaction. Improved project completion rate by 25% across 5 concurrent projects involving 40 students.",
  },
];

export function highlights(): HighlightedExperience[] {
  return experiences.reduce<HighlightedExperience[]>(
    (highlighted, experience) => {
      if (!experience.highlight) {
        return highlighted;
      }

      if (!experience.highlightSummary) {
        throw new Error(
          `highlighted experience "${experience.id}" has no highlightSummary to render`,
        );
      }

      highlighted.push({
        ...experience,
        highlightSummary: experience.highlightSummary,
      });

      return highlighted;
    },
    [],
  );
}

export function experienceAnchorId(id: string): string {
  return `experience-${id}`;
}
