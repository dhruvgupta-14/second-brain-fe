import { Compass, RotateCcw } from 'lucide-react';
import { createBrowserRouter, Link, Navigate, Outlet, RouterProvider, useLocation, useRouteError } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthProvider';
import { LoginPage } from './auth/LoginPage';
import { AppShell } from './components/AppShell';
import { EditorsProvider } from './components/editors/EditorsProvider';
import { Button } from './components/ui/Button';
import { Empty, Spinner } from './components/ui/bits';
import { AreaDetailPage } from './pages/AreaDetailPage';
import { AreasPage } from './pages/AreasPage';
import { BuylistPage } from './pages/BuylistPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { FoodPage } from './pages/FoodPage';
import { GoalDetailPage } from './pages/GoalDetailPage';
import { GoalsPage } from './pages/GoalsPage';
import { HabitsPage } from './pages/HabitsPage';
import { JournalEditorPage } from './pages/JournalEditorPage';
import { JournalPage } from './pages/JournalPage';
import { LibraryPage } from './pages/LibraryPage';
import { SettingsPage } from './pages/SettingsPage';
import { SleepPage } from './pages/SleepPage';
import { TasksPage } from './pages/TasksPage';
import { TermsPage } from './pages/TermsPage';
import { TodayPage } from './pages/TodayPage';
import { WatchlistPage } from './pages/WatchlistPage';
import { VaultPage } from './vault/VaultPage';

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
