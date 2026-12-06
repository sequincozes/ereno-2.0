import { useContext, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { LogOut as IconLogOut } from 'lucide-react';
import AuthContext from '../../context/authContext';

// The top bar shared by every page: product name, the two places (new run,
// runs) and, on the right, the page's own actions.

const navItem = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-2.5 py-1.5 text-[13.5px] transition-colors duration-150 ${
    isActive ? 'bg-subtle font-medium text-ink' : 'text-muted hover:text-ink'}`;

export const TOP_BAR_HEIGHT = 56;

export default function AppShell({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  const auth = useContext(AuthContext);
  return (
    <div className="min-h-screen bg-page">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-6 border-b border-line bg-surface/95 px-4 backdrop-blur-sm sm:px-5">
        <NavLink to="/new" className="flex items-baseline gap-1.5 whitespace-nowrap">
          <span className="text-[15px] font-semibold tracking-[-0.01em]">ERENO</span>
          <span className="text-[15px] text-faint">2.0</span>
        </NavLink>
        <nav aria-label="Main" className="flex items-center gap-1">
          <NavLink to="/new" className={navItem}>New run</NavLink>
          <NavLink to="/runs" className={navItem}>Runs</NavLink>
        </nav>
        <div className="ml-auto flex min-w-0 items-center gap-1.5">
          {actions}
          {auth?.authEnabled && auth.user && (
            <button type="button" onClick={() => auth.signOut()} title={`Sign out ${auth.user.email ?? auth.user.name ?? ''}`}
              aria-label="Sign out" className="btn btn-ghost btn-icon ml-1">
              <IconLogOut className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
      </header>
      {children}
    </div>
  );
}
