import {
  BookOpen, BookOpenText, Compass, Film, KeyRound, Library, ListChecks,
  Moon, Repeat, Settings, ShoppingCart, Sun, Target, Utensils, Wallet,
} from 'lucide-react';

import { CalendarDays } from 'lucide-react';
import { History } from 'lucide-react';
import { Timer } from 'lucide-react';
import { Bell } from 'lucide-react';
import { Hourglass } from 'lucide-react';
import { Scale } from 'lucide-react';
export const today = { to: '/', label: 'Today', icon: Sun, keywords: 'home dashboard' };
export const tasks = { to: '/tasks', label: 'Tasks', icon: ListChecks, keywords: 'todo to-do done' };
export const library = { to: '/library', label: 'Library', icon: Library, keywords: 'links notes files reels instagram saved' };
export const passwords = { to: '/vault', label: 'Passwords', icon: KeyRound, keywords: 'vault security', reloadDocument: true };
export const settings = { to: '/settings', label: 'Settings', icon: Settings, keywords: 'preferences theme backup' };

export const groups = [
  {
    name: 'Productivity', color: 'text-accent-ink',
    items: [tasks, { to: '/habits', label: 'Habits', icon: Repeat, keywords: 'routines' }, { to: '/goals', label: 'Goals', icon: Target },
      { to: '/calendar', label: 'Calendar', icon: CalendarDays, keywords: 'schedule events deadlines' },
      { to: '/timeline', label: 'Timeline', icon: History, keywords: 'activity day' },
      { to: '/focus', label: 'Focus', icon: Timer, keywords: 'pomodoro work break' },
      { to: '/reminders', label: 'Reminders', icon: Bell, keywords: 'notifications snooze alarm' },
      { to: '/countdowns', label: 'Countdowns', icon: Hourglass, keywords: 'events exams birthdays anniversaries trips' },
      { to: '/decisions', label: 'Decision journal', icon: Scale, keywords: 'choice alternatives reasoning review outcomes' },
    ],
  },
  {
    name: 'Health', color: 'text-good',
    items: [
      { to: '/sleep', label: 'Sleep', icon: Moon, keywords: 'nap rest' },
      { to: '/food', label: 'Food', icon: Utensils, keywords: 'meals snacks calories' },
    ],
  },
  {
    name: 'Finance', color: 'text-warn',
    items: [
      { to: '/expenses', label: 'Expenses', icon: Wallet, keywords: 'budget spending money' },
      { to: '/buylist', label: 'Buylist', icon: ShoppingCart, keywords: 'shopping wishlist' },
    ],
  },
  {
    name: 'Knowledge', color: 'text-sky-700 dark:text-sky-300',
    items: [library, { to: '/terms', label: 'Terms', icon: BookOpenText, keywords: 'definitions vocabulary' }],
  },
  {
    name: 'Personal', color: 'text-rose-700 dark:text-rose-300',
    items: [
      { to: '/journal', label: 'Journal', icon: BookOpen, keywords: 'diary' },
      { to: '/watchlist', label: 'Watchlist', icon: Film, keywords: 'movies series shows standup' },
      { to: '/areas', label: 'Life areas', icon: Compass },
    ],
  },
];

export const sections = groups.flatMap((group) => group.items);
export const primaryTabs = [today, library, tasks];

// Only allow known section paths into preferences, never IDs, queries or search text.
export function sectionFor(pathname) {
  return sections.find(({ to }) => pathname === to || pathname.startsWith(to + '/'));
}

export function readSections(value) {
  const paths = new Set(value.split(','));
  return [...paths].map((path) => sections.find(({ to }) => to === path)).filter(Boolean);
}

export function searchSections(query) {
  const words = query.toLowerCase().trim().split(/\s+/);
  const directory = [...groups, { name: 'App', items: [today, passwords, settings] }];
  return directory.flatMap(({ items, name }) => items.filter(({ label, keywords }) => {
    const text = [label, name, keywords].join(' ').toLowerCase();
    return words.every((word) => text.includes(word));
  }));
}
