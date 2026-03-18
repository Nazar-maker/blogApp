import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function getFriendlyLoginError(message) {
    const normalized = (message || '').toLowerCase();

    if (normalized.includes('email not confirmed')) {
      return 'Your email is not confirmed yet. Check your inbox and confirm before logging in.';
    }

    if (normalized.includes('invalid login credentials')) {
      return 'Invalid email or password. If you just signed up, confirm your email first.';
    }

    return message || 'Login failed. Please try again.';
  }

  if (!loading && user) {
    return <Navigate to="/user/new" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    setSubmitting(false);

    if (error) {
      toast.error(getFriendlyLoginError(error.message));
      return;
    }

    toast.success('Welcome back!');
    navigate('/user/new');
  }

  return (
    <section className="mx-auto flex w-full max-w-md px-4 py-14 sm:px-6">
      <div className="w-full rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-black">Login</h1>
        <p className="mt-2 text-sm text-gray-600">Sign in to manage your posts.</p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email" className="mb-2 block text-sm text-gray-700">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-black"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm text-gray-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-black"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-black px-4 py-3 text-sm text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-4 text-sm text-gray-600">
          New here?{' '}
          <Link to="/signup" className="underline decoration-gray-400 underline-offset-4 hover:decoration-black">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}
