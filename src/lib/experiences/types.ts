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
