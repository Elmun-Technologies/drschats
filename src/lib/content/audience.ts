/*
  Photos and subtitles for the quiz's first question ("who"). The home page
  audience row and the quiz's first screen both draw these doors, so they read
  one table and cannot drift.
*/
export const AUDIENCE_PHOTOS: Record<string, { src: string; position: string }> = {
  "self-woman": { src: "/images/bank/asian-woman-smiling.webp", position: "center 25%" },
  "self-man": { src: "/images/bank/man-smile-green-tee.webp", position: "50% 15%" },
  child: { src: "/images/bank/schoolgirl-books-yellow.webp", position: "center 30%" },
  expectant: { src: "/images/bank/pregnant-couple-window-light.webp", position: "65% 35%" },
  parent: { src: "/images/bank/mature-couple-street-laugh.webp", position: "55% 25%" },
  recovery: { src: "/images/bank/mature-woman-blanket-mug.webp", position: "60% 30%" },
};

/*
  Where the home page's "who" cards lead: the audience pages built as their own
  worlds (topic-worlds.ts). An option without a page of its own goes to the quiz,
  with the answer filled in.
*/
export const AUDIENCE_PAGES: Record<string, string> = {
  "self-woman": "/goals/women",
  "self-man": "/goals/men",
  child: "/goals/kids",
  expectant: "/care/mom",
  parent: "/goals/seniors",
};

/** Key under `home.audience`. */
export function audienceSubtitleKey(optionId: string): string {
  return AUDIENCE_SUBTITLES[optionId] ?? "subtitleFallback";
}

const AUDIENCE_SUBTITLES: Record<string, string> = {
  "self-woman": "subSelfWoman",
  "self-man": "subSelfMan",
  expectant: "subExpectant",
  child: "subChild",
  parent: "subSenior",
  recovery: "subIllness",
};
