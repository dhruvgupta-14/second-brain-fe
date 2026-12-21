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
  // Compare the calendar fields so a short or long DST day cannot change the prompt.
  const year = now.getFullYear();
  const dayOfYear = (Date.UTC(year, now.getMonth(), now.getDate()) - Date.UTC(year, 0, 0)) / 86_400_000;
  return JOURNAL_PROMPTS[dayOfYear % JOURNAL_PROMPTS.length];
}
