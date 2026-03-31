import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function LoginPage() {
  const { login, loginAsGuest } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/language');
    } catch {
      setError('Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in-up">
        {/* Logo */}
        <div className="text-center mb-8">
          
            <img src='/tecvoc.png' className="mb-12 sm:mb-16 md:mb-[100px]" />
          
        </div>

        {/* Login Card */}
        <div className="bg-dark-800 rounded-2xl shadow-xl border border-dark-600 p-5 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1.5">User</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={`w-full px-4 py-2.5 border rounded-xl bg-dark-900 text-white placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500 transition-colors ${error ? 'border-danger-500' : 'border-dark-600'}`}
                placeholder="User"
                autoFocus
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full px-4 py-2.5 border rounded-xl bg-dark-900 text-white placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500 transition-colors ${error ? 'border-danger-500' : 'border-dark-600'}`}
                placeholder="Password"
                required
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 px-4 py-3 bg-danger-50 border border-red-900 rounded-xl">
                <svg className="w-5 h-5 text-danger-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm text-danger-500">{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-accent-500 text-white rounded-xl font-medium hover:bg-accent-600 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:ring-offset-2 focus:ring-offset-dark-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Loading...
                </span>
              ) : (
                'Login'
              )}
            </button>

            <div className="relative flex items-center my-2">
              <div className="flex-grow border-t border-dark-600"></div>
              <span className="mx-3 text-dark-400 text-sm">oder</span>
              <div className="flex-grow border-t border-dark-600"></div>
            </div>

            <button
              type="button"
              onClick={() => { loginAsGuest(); navigate('/language'); }}
              className="w-full py-3 border border-dark-500 text-dark-200 rounded-xl font-medium hover:bg-dark-700 hover:border-dark-400 focus:outline-none focus:ring-2 focus:ring-dark-400 focus:ring-offset-2 focus:ring-offset-dark-800 transition-colors"
            >
              Als Gast fortfahren
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
