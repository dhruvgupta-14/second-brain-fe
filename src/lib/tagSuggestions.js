const topics = {
  fitness: /\b(workouts?|gym|fitness|strength|yoga|running)\b/i,
  coding: /\b(code|coding|javascript|programming|developer|react|python|typescript|sql)\b/i,
  recipes: /\b(recipe[s]?|cooking|ingredients|bake|breakfast|dinner)\b/i,
  travel: /\b(travel|itinerary|flight|tourism|trip|hotels?)\b/i,
  finance: /\b(money|saving[s]?|finance|stocks?|investing|tax|budget)\b/i,
  learning: /\b(tutorial|study|course|lecture|learn)\b/i,
  books: /\b(books?|reading|novel|author)\b/i,
};

export function suggestTags({ title, content, description, tags }) {
  const text = [title, description, content].join(' ');
  const used = new Set(tags.map((t) => t.toLowerCase()));
  return Object.keys(topics).filter((k) => !used.has(k) && topics[k].test(text)).slice(0, Math.max(0, Math.min(4, 50 - used.size)));
}
