import { useContext, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../../config/firebase';
import AuthContext from '../../context/authContext';

export default function Login() {
  const ctx = useContext(AuthContext);
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  // Without Firebase (local mode) or once signed in, go straight to the editor.
  if (!ctx?.authEnabled || ctx.user) return <Navigate to="/new" replace />;

  const handleGoogleLogin = async () => {
    if (!auth) return;
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      navigate('/new');
    } catch (e) {
      console.error(e);
      setError('Sign-in failed. Close any blocked pop-up and try again.');
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-subtle px-4">
      <div className="card w-full max-w-sm p-7">
        <p className="flex items-baseline gap-1.5">
          <span className="text-[22px] font-semibold tracking-[-0.015em]">ERENO</span>
          <span className="text-[22px] text-faint">2.0</span>
        </p>
        <p className="mt-1 text-[13px] text-muted">Synthetic IEC 61850 GOOSE and SV datasets with labelled attacks.</p>
        <p className="mt-6 text-[14px] text-ink-2">Sign in to configure runs, follow them and keep presets.</p>
        <button type="button" onClick={handleGoogleLogin} className="btn btn-primary mt-4 h-10 w-full">
          Sign in with Google
        </button>
        {error && <p role="alert" className="mt-3 text-[13px] font-medium text-attack">{error}</p>}
      </div>
    </main>
  );
}
