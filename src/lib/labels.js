import {
  AtSign,
  FileText,
  Image as ImageIcon,
  Instagram,
  Link2,
  MessageCircle,
  Package,
  Plane,
  StickyNote,
  Tag,
  Wrench,
  Youtube,
} from 'lucide-react';

/** Library categories: label, icon, colours for the badge and placeholder card. */
export const CATEGORIES = {
  youtube: { label: 'YouTube', plural: 'YouTube', icon: Youtube, color: '#e5322d', soft: 'rgb(229 50 45 / 0.12)' },
  x: { label: 'X', plural: 'X posts', icon: AtSign, color: '#4b5563', soft: 'rgb(75 85 99 / 0.14)' },
  instagram: { label: 'Instagram', plural: 'Instagram', icon: Instagram, color: '#d6249f', soft: 'rgb(214 36 159 / 0.12)' },
  reddit: { label: 'Reddit', plural: 'Reddit', icon: MessageCircle, color: '#ff4500', soft: 'rgb(255 69 0 / 0.12)' },
  image: { label: 'Image', plural: 'Images', icon: ImageIcon, color: '#0f9488', soft: 'rgb(15 148 136 / 0.13)' },
  doc: { label: 'Doc', plural: 'Docs & PDFs', icon: FileText, color: '#2f6fd6', soft: 'rgb(47 111 214 / 0.12)' },
  note: { label: 'Note', plural: 'Notes', icon: StickyNote, color: '#c68a06', soft: 'rgb(214 158 18 / 0.16)' },
  link: { label: 'Link', plural: 'Links', icon: Link2, color: '#5b4ae6', soft: 'rgb(91 74 230 / 0.12)' },
};
export const CATEGORY_ORDER = ['youtube', 'x', 'instagram', 'reddit', 'image', 'doc', 'note', 'link'];

export const GOAL_STATUS = {
  NOT_STARTED: 'Not started',
  IN_PROGRESS: 'In progress',
  PAUSED: 'Paused',
  COMPLETED: 'Completed',
  ABANDONED: 'Let go',
};
export const PRIORITY = { HIGH: 'High', MEDIUM: 'Medium', LOW: 'Low' };
export const PRIORITY_COLOR = { HIGH: 'var(--bad)', MEDIUM: 'var(--warn)', LOW: 'var(--muted)' };
export const TASK_STATUS = { TODO: 'To do', IN_PROGRESS: 'Doing', DONE: 'Done', CANCELLED: 'Cancelled' };
export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function habitFrequency(h) {
  if (h.frequencyType === 'WEEKLY') return `${h.targetPerWeek}× a week`;
  if (h.frequencyType === 'SPECIFIC_DAYS') return (h.daysOfWeek ?? []).map((d) => WEEKDAYS[d]).join(' · ');
  return 'Every day';
}

/** YouTube video id from a URL, for the embedded player. */
export function youtubeId(url) {
  try {
    const u = new URL(url);
    if (u.hostname.endsWith('youtu.be')) return u.pathname.slice(1) || null;
    if (u.searchParams.get('v')) return u.searchParams.get('v');
    return u.pathname.match(/^\/(shorts|embed|live)\/([^/?]+)/)?.[2] ?? null;
  } catch {
    return null;
  }
}

export const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

export const fileSize = (bytes) =>
  !bytes ? '' : bytes < 1024 ? `${bytes} B` : bytes < 1_048_576 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1_048_576).toFixed(1)} MB`;

export const GOAL_TYPE = {
  OUTCOME: 'Outcome',
  SKILL: 'Skill',
  HEALTH: 'Health',
  FINANCIAL: 'Money',
  RELATIONSHIP: 'Relationship',
  EXPERIENCE: 'Experience',
  PERSONAL: 'Personal',
  CAREER: 'Career',
  OTHER: 'Other',
};
export const GOAL_HORIZON = { SHORT_TERM: 'Short term', MEDIUM_TERM: 'Medium term', LONG_TERM: 'Long term', SOMEDAY: 'Someday' };
export const STATUS_COLOR = {
  NOT_STARTED: 'var(--muted)',
  IN_PROGRESS: 'var(--accent)',
  PAUSED: 'var(--warn)',
  COMPLETED: 'var(--good)',
  ABANDONED: 'var(--muted)',
};

/** Buylist kinds: label, icon and colour for the card badge. */
export const BUY_KIND = {
  PRODUCT: { label: 'Product', plural: 'Products', icon: Package, color: '#2f6fd6' },
  SERVICE: { label: 'Service', plural: 'Services', icon: Wrench, color: '#0f9488' },
  TRIP: { label: 'Trip', plural: 'Trips', icon: Plane, color: '#d6249f' },
  OTHER: { label: 'Other', plural: 'Other', icon: Tag, color: '#c68a06' },
};
export const BUY_KIND_ORDER = ['PRODUCT', 'SERVICE', 'TRIP', 'OTHER'];
export const BUY_STATUS = { WANT: 'Want', BOUGHT: 'Bought', DROPPED: 'Dropped' };

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
/** 184000 → "₹1,84,000" */
export const money = (n) => (n == null ? '' : rupees.format(n));
