import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, PenSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const baseLinkStyle =
  'rounded-md px-3 py-2 text-sm transition hover:bg-gray-100 hover:text-black';

export default function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success('Signed out');
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="text-lg font-semibold tracking-tight text-black">
          Minimal Blog
        </Link>

        <nav className="flex items-center gap-2 text-gray-700">
          <NavLink to="/" className={baseLinkStyle}>
            Home
          </NavLink>

          {user ? (
            <>
              <NavLink
                to="/user/new"
                className="inline-flex items-center gap-2 rounded-md bg-black px-3 py-2 text-sm text-white transition hover:bg-gray-800"
              >
                <PenSquare className="h-4 w-4" />
                New
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm transition hover:bg-gray-100"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={baseLinkStyle}>
                Login
              </NavLink>
              <NavLink to="/signup" className={baseLinkStyle}>
                Sign up
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
