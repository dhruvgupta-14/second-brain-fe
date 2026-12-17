export const meals = [
  'Early morning', 'Breakfast', 'Mid-morning snack', 'Lunch',
  'Evening snack', 'Dinner', 'Late-night snack', 'Other',
];

export function suggestedMeal(hour) {
  const index = [7, 10, 12, 16, 19, 22, 24].findIndex((end) => hour < end);
  return meals[index];
}

export const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

export function displayTime(time) {
  const hour = Number(time.slice(0, 2));
  return `${hour % 12 || 12}:${time.slice(3)} ${hour >= 12 ? 'PM' : 'AM'}`;
}

export function weekStats(entries) {
  const byDay = new Map();
  const mealDays = new Map(meals.map((meal) => [meal, new Set()]));
  const foods = new Map();
  for (const entry of entries) {
    if (!byDay.has(entry.date)) byDay.set(entry.date, []);
    byDay.get(entry.date).push(entry);
    mealDays.get(entry.meal).add(entry.date);
    // Count each named food once per entry, ignoring case and repeated spaces.
    const names = entry.food.split(/[,;\n]+/).map((s) => s.trim().replace(/\s+/g, ' ').toLowerCase()).filter(Boolean);
    for (const name of new Set(names)) foods.set(name, (foods.get(name) ?? 0) + 1);
  }
  for (const items of byDay.values()) items.sort((a, b) => a.time.localeCompare(b.time));
  return {
    byDay,
    mealDays: [...mealDays].filter(([, days]) => days.size),
    frequent: [...foods].filter(([, count]) => count > 1).sort((a, b) => b[1] - a[1]).slice(0, 5),
  };
}
