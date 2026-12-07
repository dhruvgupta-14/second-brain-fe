/** Areas can store an emoji in `icon`; otherwise guess a friendly one from the name. */
const GUESSES = [
  [/mental|emotion|mind/i, '🧠'],
  [/physical|health|fitness|body/i, '💪'],
  [/career|education|work|study/i, '💼'],
  [/money|wealth|finance/i, '💰'],
  [/family/i, '🏡'],
  [/relationship|friend/i, '🤝'],
  [/growth|learn/i, '🌱'],
  [/spirit|meaning/i, '🕊️'],
  [/fun|experience|travel/i, '🎉'],
  [/lifestyle|home/i, '🛋️'],
  [/contribution|impact/i, '🌍'],
  [/character|identity/i, '🧭'],
];

export const AREA_EMOJIS = ['🧠', '💪', '💼', '💰', '🏡', '🤝', '🌱', '🕊️', '🎉', '🛋️', '🌍', '🧭', '📚', '🎨', '🎵', '🏃', '🍎', '✈️', '❤️', '⭐', '🔥', '🧘', '💡', '✨'];

export const areaIcon = (area) => area?.icon || GUESSES.find(([re]) => re.test(area?.name ?? ''))?.[1] || '✨';
