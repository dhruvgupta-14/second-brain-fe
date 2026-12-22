import { lazy, Suspense } from 'react';
import { useLocalCalendar } from './lib/useLocalCalendar';
import { Compass, RotateCcw } from 'lucide-react';
import { createBrowserRouter, Link, Navigate, Outlet, RouterProvider, useLocation, useRouteError } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthProvider';
import { LoginPage } from './auth/LoginPage';
import { AppShell } from './components/AppShell';
import { EditorsProvider } from './components/editors/EditorsProvider';
import { Button } from './components/ui/Button';
import { Empty, Spinner } from './components/ui/bits';

function lazyPage(load, name) {
  const Component = lazy(async () => ({ default: (await load())[name] }));
  return function Page() {
    useLocalCalendar();
    return (
      <Suspense fallback={<div role="status" aria-label="Loading page" className="grid min-h-52 place-items-center"><Spinner /></div>}>
        <Component />
      </Suspense>
    );
  };
}

const AreaDetailPage = lazyPage(() => import('./pages/AreaDetailPage'), 'AreaDetailPage');
const AreasPage = lazyPage(() => import('./pages/AreasPage'), 'AreasPage');
const BuylistPage = lazyPage(() => import('./pages/BuylistPage'), 'BuylistPage');
const ExpensesPage = lazyPage(() => import('./pages/ExpensesPage'), 'ExpensesPage');
const FoodPage = lazyPage(() => import('./pages/FoodPage'), 'FoodPage');
const GoalDetailPage = lazyPage(() => import('./pages/GoalDetailPage'), 'GoalDetailPage');
const GoalsPage = lazyPage(() => import('./pages/GoalsPage'), 'GoalsPage');
const HabitsPage = lazyPage(() => import('./pages/HabitsPage'), 'HabitsPage');
const JournalEditorPage = lazyPage(() => import('./pages/JournalEditorPage'), 'JournalEditorPage');
const JournalPage = lazyPage(() => import('./pages/JournalPage'), 'JournalPage');
const LibraryPage = lazyPage(() => import('./pages/LibraryPage'), 'LibraryPage');
const SettingsPage = lazyPage(() => import('./pages/SettingsPage'), 'SettingsPage');
const SleepPage = lazyPage(() => import('./pages/SleepPage'), 'SleepPage');
const TasksPage = lazyPage(() => import('./pages/TasksPage'), 'TasksPage');
const TermsPage = lazyPage(() => import('./pages/TermsPage'), 'TermsPage');
const CalendarPage = lazyPage(() => import('./pages/CalendarPage'), 'CalendarPage');
const TimelinePage = lazyPage(() => import('./pages/TimelinePage'), 'TimelinePage');
const FocusPage = lazyPage(() => import('./pages/FocusPage'), 'FocusPage');
const RemindersPage = lazyPage(() => import('./pages/RemindersPage'), 'RemindersPage');
const CountdownsPage = lazyPage(() => import('./pages/CountdownsPage'), 'CountdownsPage');
const DecisionsPage = lazyPage(() => import('./pages/DecisionsPage'), 'DecisionsPage');
const WaterPage = lazyPage(() => import('./pages/WaterPage'), 'WaterPage');
const WeightPage = lazyPage(() => import('./pages/WeightPage'), 'WeightPage');
const WorkoutsPage = lazyPage(() => import('./pages/WorkoutsPage'), 'WorkoutsPage');
const MoodPage = lazyPage(() => import('./pages/MoodPage'), 'MoodPage');
const MedicinesPage = lazyPage(() => import('./pages/MedicinesPage'), 'MedicinesPage');
const ScreenTimePage = lazyPage(() => import('./pages/ScreenTimePage'), 'ScreenTimePage');
const IncomePage = lazyPage(() => import('./pages/IncomePage'), 'IncomePage');
const FinancePage = lazyPage(() => import('./pages/FinancePage'), 'FinancePage');
const SubscriptionsPage = lazyPage(() => import('./pages/SubscriptionsPage'), 'SubscriptionsPage');
const LoansPage = lazyPage(() => import('./pages/LoansPage'), 'LoansPage');
const SavingsPage = lazyPage(() => import('./pages/SavingsPage'), 'SavingsPage');
const WealthPage = lazyPage(() => import('./pages/WealthPage'), 'WealthPage');
const BillsPage = lazyPage(() => import('./pages/BillsPage'), 'BillsPage');
const BooksPage = lazyPage(() => import('./pages/BooksPage'), 'BooksPage');
const LearningPage = lazyPage(() => import('./pages/LearningPage'), 'LearningPage');
const FlashcardsPage = lazyPage(() => import('./pages/FlashcardsPage'), 'FlashcardsPage');
const QuotesPage = lazyPage(() => import('./pages/QuotesPage'), 'QuotesPage');
const IdeasPage = lazyPage(() => import('./pages/IdeasPage'), 'IdeasPage');
const PeoplePage = lazyPage(() => import('./pages/PeoplePage'), 'PeoplePage');
const TravelPage = lazyPage(() => import('./pages/TravelPage'), 'TravelPage');
const ReportsPage = lazyPage(() => import('./pages/ReportsPage'), 'ReportsPage');
const TodayPage = lazyPage(() => import('./pages/TodayPage'), 'TodayPage');
const WatchlistPage = lazyPage(() => import('./pages/WatchlistPage'), 'WatchlistPage');
const VaultPage = lazyPage(() => import('./vault/VaultPage'), 'VaultPage');

/** Signed in → the app. Signed out → the lock screen (the URL is kept, so shared links still land). */
function Gate({ vault = false }) {
  const { status, error, retry } = useAuth();
  if (status === 'loading')
    return (
      <div className="grid min-h-dvh place-items-center">
        <div className="flex flex-col items-center gap-4">
          <img src="/icon.svg" alt="" className="h-16 w-16 animate-pulse" />
          <Spinner />
        </div>
      </div>
    );
  if (status === 'error')
    return (
      <div className="grid min-h-dvh place-items-center px-6">
        <Empty icon={RotateCcw} title="Can’t reach your second brain" action={<Button onClick={() => retry()}>Try again</Button>}>
          {error?.message} The free server may be waking up — this can take up to a minute.
        </Empty>
      </div>
    );
  if (status === 'out') return <LoginPage vault={vault} />;
  if (vault) return <VaultPage />;
  return (
    <EditorsProvider>
      <AppShell />
    </EditorsProvider>
  );
}

function Root() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}

function NotFound() {
  const { pathname } = useLocation();
  return (
    <Empty icon={Compass} title="Nothing here" action={<Link to="/"><Button>Go to Today</Button></Link>}>
      There’s no page at {pathname}.
    </Empty>
  );
}

function CrashScreen() {
  const error = useRouteError();
  return (
    <div className="grid min-h-dvh place-items-center px-6">
      <Empty icon={RotateCcw} title="Something broke" action={<Button onClick={() => window.location.reload()}>Reload</Button>}>
        {error?.message ?? 'An unexpected error happened.'}
      </Empty>
    </div>
  );
}

const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <CrashScreen />,
    children: [
      { path: 'vault', element: <Gate vault /> },
      {
        element: <Gate />,
        children: [
          { index: true, element: <TodayPage /> },
          { path: 'library', element: <LibraryPage /> },
          // The phone's share sheet sends links here (see the manifest's share_target).
          { path: 'share', element: <ShareRedirect /> },
          { path: 'calendar', element: <CalendarPage /> },
          { path: 'timeline', element: <TimelinePage /> },
          { path: 'focus', element: <FocusPage /> },
          { path: 'reminders', element: <RemindersPage /> },
          { path: 'countdowns', element: <CountdownsPage /> },
          { path: 'decisions', element: <DecisionsPage /> },
          { path: 'water', element: <WaterPage /> },
          { path: 'weight', element: <WeightPage /> },
          { path: 'workouts', element: <WorkoutsPage /> },
          { path: 'mood', element: <MoodPage /> },
          { path: 'medicines', element: <MedicinesPage /> },
          { path: 'screen', element: <ScreenTimePage /> },
          { path: 'income', element: <IncomePage /> },
          { path: 'finance', element: <FinancePage /> },
          { path: 'subscriptions', element: <SubscriptionsPage /> },
          { path: 'loans', element: <LoansPage /> },
          { path: 'savings', element: <SavingsPage /> },
          { path: 'wealth', element: <WealthPage /> },
          { path: 'bills', element: <BillsPage /> },
          { path: 'books', element: <BooksPage /> },
          { path: 'learning', element: <LearningPage /> },
          { path: 'flashcards', element: <FlashcardsPage /> },
          { path: 'quotes', element: <QuotesPage /> },
          { path: 'ideas', element: <IdeasPage /> },
          { path: 'people', element: <PeoplePage /> },
          { path: 'travel', element: <TravelPage /> },
          { path: 'reports', element: <ReportsPage /> },
          { path: 'tasks', element: <TasksPage /> },
          { path: 'habits', element: <HabitsPage /> },
          { path: 'goals', element: <GoalsPage /> },
          { path: 'goals/:id', element: <GoalDetailPage /> },
          { path: 'journal', element: <JournalPage /> },
          { path: 'journal/new', element: <JournalEditorPage /> },
          { path: 'journal/:id', element: <JournalEditorPage /> },
          { path: 'buylist', element: <BuylistPage /> },
          { path: 'terms', element: <TermsPage /> },
          { path: 'sleep', element: <SleepPage /> },
          { path: 'watchlist', element: <WatchlistPage /> },
          { path: 'expenses', element: <ExpensesPage /> },
          { path: 'food', element: <FoodPage /> },
          { path: 'areas', element: <AreasPage /> },
          { path: 'areas/:id', element: <AreaDetailPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
]);

function ShareRedirect() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  params.set('add', 'link');
  return <Navigate to={`/library?${params}`} replace />;
}

export function App() {
  return <RouterProvider router={router} />;
}
