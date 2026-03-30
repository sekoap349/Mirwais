/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Github, LogOut, User, ExternalLink, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GitHubUser {
  login: string;
  avatar_url: string;
  name: string;
  html_url: string;
  bio: string;
  public_repos: number;
  followers: number;
}

export default function App() {
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = async () => {
    try {
      const response = await fetch('/api/github/user');
      if (response.ok) {
        const data = await response.json();
        setUser(data);
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error('Failed to fetch user:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();

    const handleMessage = (event: MessageEvent) => {
      // Basic origin check
      if (!event.origin.includes('run.app') && !event.origin.includes('localhost')) return;
      
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        setLoading(true);
        fetchUser();
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleConnect = async () => {
    try {
      setError(null);
      const response = await fetch('/api/auth/github/url');
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to get auth URL');
      }
      const { url } = await response.json();

      const width = 600;
      const height = 700;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;

      const authWindow = window.open(
        url,
        'github_oauth',
        `width=${width},height=${height},left=${left},top=${top}`
      );

      if (!authWindow) {
        setError('Popup blocked. Please allow popups for this site.');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0d1117] text-white flex items-center justify-center font-sans">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#c9d1d9] font-sans selection:bg-[#388bfd]/30">
      {/* Header */}
      <header className="border-b border-[#30363d] bg-[#161b22] px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Github className="w-8 h-8 text-white" />
            <h1 className="text-xl font-semibold text-white">GitHub Connector</h1>
          </div>
          {user && (
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-[#f85149] hover:bg-[#f85149]/10 rounded-md transition-colors border border-transparent hover:border-[#f85149]/40"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {!user ? (
            <motion.div
              key="login"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-md mx-auto text-center"
            >
              <div className="mb-8 inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#161b22] border border-[#30363d]">
                <Github className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">Connect your GitHub</h2>
              <p className="text-[#8b949e] mb-8 leading-relaxed">
                Link your GitHub account to access your profile information and repositories directly within this application.
              </p>
              
              {error && (
                <div className="mb-6 p-4 bg-[#f85149]/10 border border-[#f85149]/40 text-[#f85149] rounded-lg text-sm">
                  {error}
                </div>
              )}

              <button
                onClick={handleConnect}
                className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-[#238636] hover:bg-[#2ea043] text-white font-semibold rounded-lg transition-all shadow-lg shadow-[#238636]/20 active:scale-[0.98]"
              >
                <Github className="w-5 h-5" />
                Connect with GitHub
              </button>
              
              <div className="mt-8 pt-8 border-t border-[#30363d] flex items-center justify-center gap-6 text-xs text-[#8b949e] uppercase tracking-widest font-semibold">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  Secure OAuth
                </div>
                <div className="flex items-center gap-1.5">
                  <User className="w-4 h-4" />
                  Profile Access
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="profile"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="grid md:grid-cols-[300px_1fr] gap-8"
            >
              {/* Sidebar / Profile Card */}
              <div className="space-y-6">
                <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6 overflow-hidden relative">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#388bfd] to-[#79c0ff]" />
                  <img
                    src={user.avatar_url}
                    alt={user.login}
                    className="w-full aspect-square rounded-lg border border-[#30363d] mb-4"
                    referrerPolicy="no-referrer"
                  />
                  <h3 className="text-2xl font-bold text-white">{user.name || user.login}</h3>
                  <p className="text-[#8b949e] mb-4">@{user.login}</p>
                  <p className="text-sm leading-relaxed mb-6">{user.bio}</p>
                  
                  <a
                    href={user.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] rounded-lg text-sm font-medium text-white transition-colors"
                  >
                    View on GitHub
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 flex justify-around text-center">
                  <div>
                    <div className="text-xl font-bold text-white">{user.public_repos}</div>
                    <div className="text-[10px] uppercase tracking-wider text-[#8b949e]">Repos</div>
                  </div>
                  <div className="w-px bg-[#30363d]" />
                  <div>
                    <div className="text-xl font-bold text-white">{user.followers}</div>
                    <div className="text-[10px] uppercase tracking-wider text-[#8b949e]">Followers</div>
                  </div>
                </div>
              </div>

              {/* Main Content Area */}
              <div className="space-y-6">
                <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-8">
                  <h4 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                    <User className="w-5 h-5 text-[#388bfd]" />
                    Connection Details
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between py-3 border-b border-[#30363d]">
                      <span className="text-[#8b949e]">Status</span>
                      <span className="flex items-center gap-1.5 text-[#3fb950] text-sm font-medium">
                        <div className="w-2 h-2 rounded-full bg-[#3fb950] animate-pulse" />
                        Connected
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-3 border-b border-[#30363d]">
                      <span className="text-[#8b949e]">Account Type</span>
                      <span className="text-white text-sm">Personal</span>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <span className="text-[#8b949e]">Permissions</span>
                      <span className="text-white text-sm">read:user, repo</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 rounded-xl border border-[#388bfd]/20 bg-[#388bfd]/5">
                  <p className="text-sm text-[#79c0ff] leading-relaxed">
                    You've successfully linked your GitHub account. This application can now fetch your profile data and repository list securely using your OAuth token.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
