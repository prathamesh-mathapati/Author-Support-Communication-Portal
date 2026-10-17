'use client';

import React, { useState } from 'react';
import {
  BookOpenIcon,
  ShieldCheckIcon,
  UserIcon,
  CheckCircleIcon,
  AlertCircleIcon,
} from './Icons.js';

export default function LoginPage({ authors = [], onLogin }) {
  const [role, setRole] = useState('author');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const fallbackAuthors = [
    { name: 'Priya Sharma', email: 'priya.sharma@email.com', city: 'Mumbai' },
    { name: 'Rohit Kapoor', email: 'rohit.kapoor@email.com', city: 'Delhi' },
    { name: 'Ananya Reddy', email: 'ananya.reddy@email.com', city: 'Hyderabad' },
    { name: 'Vikram Joshi', email: 'vikram.joshi@email.com', city: 'Pune' },
    { name: 'Meera Nair', email: 'meera.nair@email.com', city: 'Kochi' },
    { name: 'Arjun Malhotra', email: 'arjun.malhotra@email.com', city: 'Chandigarh' },
    { name: 'Sneha Kulkarni', email: 'sneha.kulkarni@email.com', city: 'Bangalore' },
    { name: 'Farhan Sheikh', email: 'farhan.sheikh@email.com', city: 'Lucknow' },
    { name: 'Kavita Deshmukh', email: 'kavita.deshmukh@email.com', city: 'Nagpur' },
    { name: 'Diya Chatterjee', email: 'diya.chatterjee@email.com', city: 'Kolkata' },
  ];

  const authorList = authors && authors.length > 0 ? authors : fallbackAuthors;

  const handleLogin = (e) => {
    if (e) e.preventDefault();
    setError(null);

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError('Please enter your email address.');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      if (role === 'admin' || cleanEmail.includes('admin')) {
        if (cleanEmail === 'admin@bookleaf.com' || cleanEmail.includes('admin')) {
          onLogin({
            role: 'admin',
            user: {
              id: 'admin-ops',
              name: 'Operations Lead',
              email: cleanEmail,
              role: 'admin',
            },
          });
        } else {
          setError('Admin access requires an @bookleaf.com address (e.g. admin@bookleaf.com).');
          setIsLoading(false);
          return;
        }
      } else {
        const foundAuthor = authorList.find(
          (a) => a.email && a.email.toLowerCase() === cleanEmail
        );

        if (foundAuthor) {
          onLogin({
            role: 'author',
            author: foundAuthor,
            user: {
              id: foundAuthor.id || foundAuthor.authorId || foundAuthor.author_id || 'auth-001',
              name: foundAuthor.name,
              email: foundAuthor.email,
              role: 'author',
            },
          });
        } else if (authorList.length > 0) {
          onLogin({
            role: 'author',
            author: authorList[0],
            user: {
              id: authorList[0].id || authorList[0].authorId || 'auth-001',
              name: cleanEmail.split('@')[0],
              email: cleanEmail,
              role: 'author',
            },
          });
        }
      }
      setIsLoading(false);
    }, 250);
  };

  const handleQuickLogin = (demoRole, targetEmail, defaultPass = 'author123') => {
    setRole(demoRole);
    setEmail(targetEmail);
    setPassword(defaultPass);
    setError(null);

    if (demoRole === 'admin') {
      onLogin({
        role: 'admin',
        user: {
          id: 'admin-ops',
          name: 'Operations Lead',
          email: 'admin@bookleaf.com',
          role: 'admin',
        },
      });
    } else {
      const match = authorList.find(
        (a) => a.email && a.email.toLowerCase() === targetEmail.toLowerCase()
      ) || authorList[0];

      if (match) {
        onLogin({
          role: 'author',
          author: match,
          user: {
            id: match.id || match.authorId || match.author_id || 'auth-demo',
            name: match.name,
            email: match.email,
            role: 'author',
          },
        });
      }
    }
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4 py-8 font-sans selection:bg-indigo-500 selection:text-white">
      <div className="w-full max-w-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-3xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center text-white shadow-xl shadow-indigo-600/25">
            <BookOpenIcon className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
              BookLeaf Publishing
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              Author Support & Communication Portal
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
          <div className="p-1 bg-zinc-100 dark:bg-zinc-800/80 rounded-2xl flex items-center text-xs font-bold border border-zinc-200/60 dark:border-zinc-700/60">
            <button
              type="button"
              onClick={() => {
                setRole('author');
                setError(null);
                setEmail(authorList[0]?.email || 'priya.sharma@email.com');
                setPassword('author123');
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl transition-all ${
                role === 'author'
                  ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-extrabold'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
              }`}
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Author Portal</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('admin');
                setError(null);
                setEmail('admin@bookleaf.com');
                setPassword('admin123');
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl transition-all ${
                role === 'admin'
                  ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-extrabold'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
              }`}
            >
              <ShieldCheckIcon className="w-3.5 h-3.5" />
              <span>Operations Desk</span>
            </button>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-xl flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300 animate-in fade-in">
              <AlertCircleIcon className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                {role === 'author' ? 'Author Email Address' : 'Admin Staff Email'}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={role === 'author' ? 'e.g. priya.sharma@email.com' : 'admin@bookleaf.com'}
                className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-medium text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:ring-2 focus:ring-indigo-500 outline-none transition"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  Password
                </label>
                <span className="text-[10px] text-zinc-400">Default: author123 / admin123</span>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-medium text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:ring-2 focus:ring-indigo-500 outline-none transition"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-extrabold shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In to {role === 'author' ? 'Author Dashboard' : 'Operations Desk'}</span>
                  <CheckCircleIcon className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Test Accounts & Credentials Directory */}
          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                Test Accounts & Passwords (1-Click Login)
              </span>
              <span className="text-[10px] text-zinc-400">Click any card to login</span>
            </div>

            {/* Admin Desk Account */}
            <div className="p-3 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-900/60 rounded-2xl flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <ShieldCheckIcon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span className="font-extrabold text-xs text-indigo-950 dark:text-indigo-200">
                    Operations Desk (Admin)
                  </span>
                </div>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-0.5">
                  Email: <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300">admin@bookleaf.com</span> &bull; Password: <span className="font-mono font-bold">admin123</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleQuickLogin('admin', 'admin@bookleaf.com', 'admin123')}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shrink-0 transition shadow-xs"
              >
                Log In as Admin
              </button>
            </div>

            {/* 10 Seeded Authors List */}
            <div className="space-y-1.5">
              <span className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wide">
                All 10 Seeded Authors (Password: author123)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1 border border-zinc-200/70 dark:border-zinc-800 rounded-2xl bg-zinc-50/50 dark:bg-zinc-800/20">
                {authorList.map((auth, idx) => (
                  <button
                    key={auth.email || idx}
                    type="button"
                    onClick={() => handleQuickLogin('author', auth.email, 'author123')}
                    className="p-2 text-left bg-white dark:bg-zinc-800 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40 border border-zinc-200/80 dark:border-zinc-700/60 rounded-xl transition group shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-[11px] text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                        {auth.name}
                      </span>
                      {auth.city && (
                        <span className="text-[9px] text-zinc-400 font-mono shrink-0">
                          {auth.city}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 block truncate mt-0.5">
                      {auth.email}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-zinc-400 dark:text-zinc-500">
          BookLeaf Publishing Platform — Operational Support Suite
        </p>
      </div>
    </div>
  );
}
