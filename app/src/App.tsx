import { useContext, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AuthContext from './context/authContext';
import { RunDraftProvider } from './context/runDraftContext';
import Login from './pages/Login/login';
import EditorPage from './pages/Editor/EditorPage';
import RunsPage from './pages/Runs/RunsPage';
import RunDetailPage from './pages/Runs/RunDetailPage';

function RequireAuth({ children }: { children: ReactNode }) {
  const ctx = useContext(AuthContext);
  if (!ctx?.authEnabled) return <>{children}</>;
  if (ctx.loading) return <p className="p-8 text-muted">Loading…</p>;
  return ctx.user ? <>{children}</> : <Navigate to="/" replace />;
}

const guard = (el: ReactNode) => <RequireAuth>{el}</RequireAuth>;

function App() {
  return (
    <BrowserRouter>
      <RunDraftProvider>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/new" element={guard(<EditorPage />)} />
          <Route path="/runs" element={guard(<RunsPage />)} />
          <Route path="/runs/:id" element={guard(<RunDetailPage />)} />
          {/* Paths of the wizard steps and of the first UI open the matching editor section */}
          {([
            ['/ied', 'ieds'], ['/iedconfig', 'ieds'], ['/goose', 'goose'], ['/gooseFlow', 'goose'], ['/benign', 'benign'],
            ['/attacks', 'attacks'], ['/attackConfig', 'attacks'], ['/generate', 'output'], ['/downloadDataset', 'output'],
          ] as const).map(([from, section]) => (
            <Route key={from} path={from} element={<Navigate to={`/new#${section}`} replace />} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </RunDraftProvider>
    </BrowserRouter>
  );
}

export default App;
