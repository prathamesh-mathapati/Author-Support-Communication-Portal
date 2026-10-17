'use client';

import React from 'react';
import {
  MenuIcon,
  PlusCircleIcon,
  CurrencyRupeeIcon,
  ActivityIcon,
  ShieldCheckIcon,
} from './Icons.js';

export default function DashboardHeader({
  currentRole,
  activeView,
  onOpenMobileMenu,
  onOpenRaiseTicket,
  onOpenRoyaltyCalc,
}) {
  const getBreadcrumbTitle = () => {
    if (currentRole === 'admin') {
      if (activeView === 'critical') return 'Critical Escalations';
      if (activeView === 'open') return 'Unresolved Tickets';
      return 'Incoming Triage Queue';
    }
    if (activeView === 'books') return 'My Catalog & Books';
    if (activeView === 'tickets') return 'Support Queries & Conversations';
    return 'Dashboard Overview';
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800 px-4 sm:px-6 flex items-center justify-between gap-4">
      {}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="p-2 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 md:hidden rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800"
          title="Open Navigation Menu"
        >
          <MenuIcon className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
            <span>{currentRole === 'author' ? 'Author Workspace' : 'Operations Desk'}</span>
            <span>/</span>
            <span className="text-indigo-600 dark:text-indigo-400 font-bold">{getBreadcrumbTitle()}</span>
          </div>
          <h2 className="text-sm sm:text-base font-black text-zinc-900 dark:text-zinc-100 leading-tight">
            {getBreadcrumbTitle()}
          </h2>
        </div>
      </div>

      {}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/60 rounded-xl text-xs text-zinc-600 dark:text-zinc-300">
          <ActivityIcon className="w-3.5 h-3.5 text-emerald-500" />
          <span className="font-semibold text-[11px]">48h SLA Protected</span>
        </div>

        {}
        {currentRole === 'author' && (
          <button
            id="header-btn-calculator"
            onClick={onOpenRoyaltyCalc}
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-xl text-xs font-bold transition shadow-2xs"
            title="Open 80/20 Net Profit Royalty Simulator"
          >
            <CurrencyRupeeIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Royalty Calc</span>
          </button>
        )}

        {}
        {currentRole === 'author' && (
          <button
            id="header-btn-raise-ticket"
            onClick={onOpenRaiseTicket}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-indigo-600 via-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <PlusCircleIcon className="w-4 h-4" />
            <span>Raise Query</span>
          </button>
        )}

        {}
        {currentRole === 'admin' && (
          <div className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/60 text-amber-800 dark:text-amber-300 px-3 py-1.5 rounded-xl text-xs font-bold">
            <ShieldCheckIcon className="w-4 h-4 text-amber-600" />
            <span className="hidden sm:inline">Operations Desk</span>
          </div>
        )}
      </div>
    </header>
  );
}
