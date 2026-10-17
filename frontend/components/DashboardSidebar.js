'use client';

import React from 'react';
import {
  BookOpenIcon,
  ShieldCheckIcon,
  UserIcon,
  RefreshCwIcon,
  CheckCircleIcon,
  SunIcon,
  MoonIcon,
  LayoutDashboardIcon,
  TicketIcon,
  CurrencyRupeeIcon,
  AlertCircleIcon,
  LogOutIcon,
  XIcon,
} from './Icons.js';

export default function DashboardSidebar({
  currentRole,
  onRoleChange,
  activeView,
  onViewChange,
  authors,
  selectedAuthor,
  onAuthorChange,
  backendConnected,
  onResetData,
  isDarkMode,
  onToggleDarkMode,
  isOpen,
  onCloseMobile,
  openTicketCount = 0,
  criticalTicketCount = 0,
  totalTicketCount = 0,
  booksCount = 0,
  onOpenRoyaltyCalc,
  onSignOut,
}) {
  const getAuthorInitials = (name) => {
    if (!name) return 'BL';
    const parts = name.trim().split(' ');
    return parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}`.toUpperCase() : parts[0].slice(0, 2).toUpperCase();
  };

  const authorNavItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboardIcon },
    { id: 'books', label: 'My Catalog & Books', icon: BookOpenIcon, badge: booksCount },
    { id: 'tickets', label: 'Support Queries', icon: TicketIcon, badge: openTicketCount, badgeAlert: openTicketCount > 0 },
    { id: 'royalty', label: 'Royalty Simulator', icon: CurrencyRupeeIcon, action: onOpenRoyaltyCalc },
  ];

  const adminNavItems = [
    { id: 'all', label: 'Incoming Triage Queue', icon: LayoutDashboardIcon, badge: totalTicketCount },
    { id: 'critical', label: 'Critical Escalations', icon: AlertCircleIcon, badge: criticalTicketCount, badgeAlert: criticalTicketCount > 0 },
    { id: 'open', label: 'Unresolved Tickets', icon: TicketIcon },
  ];

  return (
    <>
      {}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden"
        />
      )}

      {}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-white dark:bg-zinc-900 border-r border-zinc-200/80 dark:border-zinc-800 flex flex-col transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {}
        <div className="p-5 border-b border-zinc-200/80 dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center text-white shadow-md shadow-indigo-600/25 shrink-0">
                <BookOpenIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-base tracking-tight text-zinc-900 dark:text-zinc-50">
                    BookLeaf
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-900/60">
                    Portal
                  </span>
                </div>
                <span className="text-[10px] text-zinc-400 block font-medium">Publishing Operations Suite</span>
              </div>
            </div>

            {}
            <button
              onClick={onCloseMobile}
              className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 md:hidden rounded-lg"
            >
              <XIcon className="w-5 h-5" />
            </button>
          </div>

          {}
          <div className="mt-4 p-1 bg-zinc-100 dark:bg-zinc-800/80 rounded-2xl flex items-center text-xs font-bold border border-zinc-200/60 dark:border-zinc-700/60">
            <button
              id="sidebar-role-author"
              onClick={() => {
                onRoleChange('author');
                onViewChange('overview');
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl transition-all ${
                currentRole === 'author'
                  ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-sm font-extrabold'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
              }`}
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Author</span>
            </button>
            <button
              id="sidebar-role-admin"
              onClick={() => {
                onRoleChange('admin');
                onViewChange('all');
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl transition-all ${
                currentRole === 'admin'
                  ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-sm font-extrabold'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
              }`}
            >
              <ShieldCheckIcon className="w-3.5 h-3.5" />
              <span>Admin Desk</span>
            </button>
          </div>
        </div>

        {}
        <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-6 text-xs">
          <div>
            <span className="px-3 text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block mb-2">
              {currentRole === 'author' ? 'Author Workspace' : 'Operations Triage'}
            </span>
            <nav className="space-y-1">
              {(currentRole === 'author' ? authorNavItems : adminNavItems).map((item) => {
                const isActive = activeView === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    id={`nav-link-${item.id}`}
                    onClick={() => {
                      if (item.action) {
                        item.action();
                      } else {
                        onViewChange(item.id);
                        if (window.innerWidth < 768) onCloseMobile();
                      }
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold transition-all text-left ${
                      isActive
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 shadow-2xs font-extrabold'
                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-400'}`} />
                      <span>{item.label}</span>
                    </div>

                    {item.badge !== undefined && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                          item.badgeAlert
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {}
          <div className="p-4 bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl space-y-2">
            <div className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 font-bold text-[11px]">
              <ShieldCheckIcon className="w-3.5 h-3.5 text-indigo-500" />
              <span>BookLeaf Operational SLA</span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
              80/20 royalty split. Paid within 45 days. SLA response guarantee under 48 hours.
            </p>
          </div>
        </div>

        {}
        <div className="p-4 border-t border-zinc-200/80 dark:border-zinc-800 space-y-3 bg-zinc-50/50 dark:bg-zinc-900/60">
          {}
          {currentRole === 'author' && selectedAuthor && (
            <div className="p-2.5 bg-white dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700/60 rounded-2xl shadow-2xs">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                  {getAuthorInitials(selectedAuthor.name)}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate block">
                      {selectedAuthor.name}
                    </span>
                    <CheckCircleIcon className="w-3 h-3 text-emerald-500 shrink-0" />
                  </div>
                  <span className="text-[10px] text-zinc-400 truncate block">
                    {selectedAuthor.city || 'Author'} • {selectedAuthor.id}
                  </span>
                </div>
              </div>

              {}
              <div className="mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-700/60 flex items-center justify-between text-[11px]">
                <span className="text-zinc-400 font-medium">Switch Profile:</span>
                <select
                  id="sidebar-author-select"
                  value={selectedAuthor.id}
                  onChange={(e) => {
                    const found = authors.find((a) => a.id === e.target.value);
                    if (found) onAuthorChange(found);
                  }}
                  className="bg-transparent font-bold text-indigo-600 dark:text-indigo-400 outline-none cursor-pointer max-w-[120px] truncate"
                >
                  {authors.map((a) => (
                    <option key={a.id} value={a.id} className="dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100">
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {}
          {currentRole === 'admin' && (
            <div className="p-3 bg-white dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700/60 rounded-2xl flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-black text-xs">
                OPS
              </div>
              <div>
                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 block">Operations Lead</span>
                <span className="text-[10px] text-zinc-400 block">BookLeaf Triage Specialist</span>
              </div>
            </div>
          )}

          {}
          <div className="flex items-center justify-between gap-2 pt-1 text-xs">
            {}
            <span
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold border ${
                backendConnected
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900'
                  : 'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${backendConnected ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'}`} />
              <span>{backendConnected ? 'Online' : 'Demo Mode'}</span>
            </span>

            <div className="flex items-center gap-1">
              <button
                id="sidebar-theme-toggle"
                onClick={onToggleDarkMode}
                className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 rounded-lg transition"
                title={isDarkMode ? 'Switch to Light' : 'Switch to Dark'}
              >
                {isDarkMode ? <SunIcon className="w-4 h-4 text-amber-400" /> : <MoonIcon className="w-4 h-4 text-indigo-600" />}
              </button>


              <button
                onClick={onResetData}
                className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 rounded-lg transition"
                title="Reset Official Sample Data"
              >
                <RefreshCwIcon className="w-4 h-4" />
              </button>

              <button
                onClick={onSignOut}
                className="p-1.5 text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition"
                title="Sign Out"
              >
                <LogOutIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
