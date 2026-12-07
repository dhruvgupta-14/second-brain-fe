export const JOURNAL_PROMPTS = [
  'What went well today?',
  'What was hard, and why?',
  'What am I worried about?',
  'What did I learn?',
  'What am I avoiding?',
  'What should I change?',
  'What am I grateful for?',
  'Am I spending my time on things that matter?',
  'What would make tomorrow great?',
  'Who made my day better?',
];

/** A stable prompt for each calendar day, so the suggestion doesn't change on every visit. */
export function promptOfTheDay(now = new Date()) {
  const start = new Date(now.getFullYear(), 0, 0).getTime();
  const dayOfYear = Math.floor((now.getTime() - start) / 86_400_000);
  return JOURNAL_PROMPTS[dayOfYear % JOURNAL_PROMPTS.length];
}
