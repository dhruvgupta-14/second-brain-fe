import {
  Bell, BookOpen, BookOpenText, CalendarDays, Compass, Film, History, Hourglass, KeyRound, Library, ListChecks, Scale, Timer,
  Moon, Repeat, Settings, ShoppingCart, Sun, Target, Utensils, Wallet,
} from 'lucide-react';

import { Droplets } from 'lucide-react';
import { ScaleIcon } from 'lucide-react';
import { Dumbbell } from 'lucide-react';
import { Smile } from 'lucide-react';
import { Pill } from 'lucide-react';
import { Smartphone } from 'lucide-react';
import { Banknote } from 'lucide-react';
import { ChartNoAxesCombined } from 'lucide-react';
import { CalendarClock } from 'lucide-react';
import { ArrowRightLeft } from 'lucide-react';
import { PiggyBank } from 'lucide-react';
import { Landmark } from 'lucide-react';
import { ReceiptText } from 'lucide-react';
import { BookMarked } from 'lucide-react';
import { GraduationCap } from 'lucide-react';
import { Layers } from 'lucide-react';
import { Quote } from 'lucide-react';
import { Lightbulb } from 'lucide-react';
import { Users } from 'lucide-react';
import { Plane } from 'lucide-react';
import { ChartSpline } from 'lucide-react';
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
      { to: '/water', label: 'Water', icon: Droplets, keywords: 'Hydration in ml' },
      { to: '/weight', label: 'Weight', icon: ScaleIcon, keywords: 'Measurements in kg and cm' },
      { to: '/workouts', label: 'Workouts', icon: Dumbbell, keywords: 'Exercises and sets' },
      { to: '/mood', label: 'Mood', icon: Smile, keywords: 'Energy, stress and activities' },
      { to: '/medicines', label: 'Medicines', icon: Pill, keywords: 'Doses and schedules' },
      { to: '/screen', label: 'Screen time', icon: Smartphone, keywords: 'App usage and limits' },
    ],
  },
  {
    name: 'Finance', color: 'text-warn',
    items: [
      { to: '/expenses', label: 'Expenses', icon: Wallet, keywords: 'budget spending money' },
      { to: '/income', label: 'Income', icon: Banknote, keywords: 'Salary and earnings' },
      { to: '/finance', label: 'Finance', icon: ChartNoAxesCombined, keywords: 'Balance and cash flow' },
      { to: '/subscriptions', label: 'Subscriptions', icon: CalendarClock, keywords: 'Renewals and plans' },
      { to: '/loans', label: 'Lent & borrowed', icon: ArrowRightLeft, keywords: 'Track repayments' },
      { to: '/savings', label: 'Savings', icon: PiggyBank, keywords: 'Targets and contributions' },
      { to: '/wealth', label: 'Net worth', icon: Landmark, keywords: 'Assets and liabilities' },
      { to: '/bills', label: 'Recurring bills', icon: ReceiptText, keywords: 'Scheduled expenses' },
      { to: '/buylist', label: 'Buylist', icon: ShoppingCart, keywords: 'shopping wishlist' },
    ],
  },
  {
    name: 'Knowledge', color: 'text-sky-700 dark:text-sky-300',
    items: [library, { to: '/terms', label: 'Terms', icon: BookOpenText, keywords: 'definitions vocabulary' },
      { to: '/books', label: 'Books', icon: BookMarked, keywords: 'Reading and highlights' },
      { to: '/learning', label: 'Learning', icon: GraduationCap, keywords: 'Courses and study time' },
      { to: '/flashcards', label: 'Flashcards', icon: Layers, keywords: 'Review terms' },
      { to: '/quotes', label: 'Quotes', icon: Quote, keywords: 'Favourite passages and authors' },
      { to: '/ideas', label: 'Ideas', icon: Lightbulb, keywords: 'Projects and possibilities' },
      { to: '/people', label: 'People', icon: Users, keywords: 'Contacts and follow-ups' },
      { to: '/travel', label: 'Travel', icon: Plane, keywords: 'Trips and itineraries' },
    ],
  },
  {
    name: 'Personal', color: 'text-rose-700 dark:text-rose-300',
    items: [
      { to: '/journal', label: 'Journal', icon: BookOpen, keywords: 'diary' },
      { to: '/watchlist', label: 'Watchlist', icon: Film, keywords: 'movies series shows standup' },
      { to: '/reports', label: 'Life Report', icon: ChartSpline, keywords: 'Monthly and yearly analytics' },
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
