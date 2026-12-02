import type { EthosItem } from "./types";
import { CITIES, CITY_COUNT, continentCount } from "../cities";

export const ETHOS_ITEMS: EthosItem[] = [
  {
    id: "global-perspective",
    title: "Global Perspective",
    description:
      "The diversity of the world population drives innovation and change only if we can overcome language barriers and accept cultural differences.",
    evidence: `Having lived in ${CITY_COUNT} cities and ${continentCount(CITIES)} continents, I am fortunate enough to have had a multinational education and a multicultural, multidiciplinary work experience. The combination of these factors allows me to draw in different perspectives and experiences to drive innovation, and facilitate meaningful change.`,
  },
  {
    id: "continuous-learning",
    title: "Continuous Learning",
    description:
      "Innovation is accelerated by standing on the shoulders of giants. At any opportunity, there is a chance to learn. With the unique aggregate of personal knowledge and experiences, there is a chance to create something new and impactful.",
    evidence:
      "Being curious, opportunistic and proactive. Having experiences with multiple industries and roles (Ranging from non-profits to tech startups to big tech), I understand the importance of keeping an open mind and trying to take any opportunity as a chance to learn.",
  },
  {
    id: "impactful-purpose",
    title: "Impactful Purpose",
    description:
      "Do good and provide value. You only have so much time on this earth so why not make it a little better?",
    evidence:
      "From using my programming skills to help local services in highschool to working at non-profit organizations, I have been nurtured to have a sense of responsibility to help others. Given this level of nurturing of doing good, any logical person in my position would feel the need to do good for the world.",
  },
];

/** DOM id of one ethos row, shared by the section and its deep links. */
export function ethosAnchorId(id: string): string {
  return `ethos-${id}`;
}
