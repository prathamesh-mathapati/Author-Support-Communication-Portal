'use client';

import React, { useState } from 'react';
import MyBooks from './MyBooks.js';
import MyTickets from './MyTickets.js';
import SubmitTicketModal from './SubmitTicketModal.js';
import RoyaltyCalculatorModal from './RoyaltyCalculatorModal.js';
import {
  BookOpenIcon,
  TicketIcon,
  PlusCircleIcon,
  CheckCircleIcon,
  CurrencyRupeeIcon,
  MapPinIcon,
  MailIcon,
  TrendingUpIcon,
  ClockIcon,
  ArrowUpRightIcon,
  LayoutDashboardIcon,
} from '../Icons.js';

export default function AuthorDashboard({
  author,
  books = [],
  tickets = [],
  activeView = 'overview',
  onViewChange,
  onRefreshTickets,
  onSubmitTicket,
  onSendAuthorMessage,
  isCalculatorOpen: externalCalcOpen,
  setIsCalculatorOpen: externalSetCalcOpen,
  isSubmitModalOpen: externalSubmitOpen,
  setIsSubmitModalOpen: externalSetSubmitOpen,
}) {
  const [internalSubmitOpen, setInternalSubmitOpen] = useState(false);
  const [internalCalcOpen, setInternalCalcOpen] = useState(false);
  const [preselectedBookId, setPreselectedBookId] = useState(undefined);

  const isSubmitOpen = externalSubmitOpen !== undefined ? externalSubmitOpen : internalSubmitOpen;
  const setSubmitOpen = externalSetSubmitOpen !== undefined ? externalSetSubmitOpen : setInternalSubmitOpen;

  const isCalcOpen = externalCalcOpen !== undefined ? externalCalcOpen : internalCalcOpen;
  const setCalcOpen = externalSetCalcOpen !== undefined ? externalSetCalcOpen : setInternalCalcOpen;

  const totalCopiesSold = books.reduce((acc, b) => acc + (b.totalCopiesSold || 0), 0);
  const totalRoyaltyEarned = books.reduce((acc, b) => acc + (b.totalRoyaltyEarned || 0), 0);
  const totalRoyaltyPaid = books.reduce((acc, b) => acc + (b.royaltyPaid || 0), 0);
  const totalRoyaltyPending = books.reduce((acc, b) => acc + (b.royaltyPending || 0), 0);

  const openTicketCount = tickets.filter(
    (t) => t.status === 'Open' || t.status === 'In Progress'
  ).length;

  const handleOpenTicketForBook = (bookId) => {
    setPreselectedBookId(bookId);
    setSubmitOpen(true);
  };

  const payoutPercent = totalRoyaltyEarned > 0 ? Math.round((totalRoyaltyPaid / totalRoyaltyEarned) * 100) : 100;
  const thresholdProgress = Math.min(100, Math.round((totalRoyaltyPending / 1000) * 100));

  const getInitials = (name) => {
    if (!name) return 'BL';
    const p = name.trim().split(' ');
    return p.length >= 2 ? `${p[0][0]}${p[1][0]}`.toUpperCase() : p[0].slice(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-3">
        <div className="flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-800/80 p-1 rounded-xl">
          <button
            id="tab-btn-overview"
            onClick={() => onViewChange && onViewChange('overview')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeView === 'overview'
                ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-extrabold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            <LayoutDashboardIcon className="w-3.5 h-3.5" />
            <span>Overview</span>
          </button>

          <button
            id="tab-btn-books"
            onClick={() => onViewChange && onViewChange('books')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeView === 'books'
                ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-extrabold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            <BookOpenIcon className="w-3.5 h-3.5" />
            <span>My Books</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-zinc-200/80 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300">
              {books.length}
            </span>
          </button>

          <button
            id="tab-btn-tickets"
            onClick={() => onViewChange && onViewChange('tickets')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeView === 'tickets'
                ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-extrabold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            <TicketIcon className="w-3.5 h-3.5" />
            <span>Support Queries</span>
            {openTicketCount > 0 ? (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500 text-white animate-pulse">
                {openTicketCount}
              </span>
            ) : (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-zinc-200/80 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300">
                {tickets.length}
              </span>
            )}
          </button>
        </div>

        {}
        <div className="flex items-center gap-2">
          <button
            id="btn-open-calc-top"
            onClick={() => setCalcOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg text-xs font-semibold transition"
          >
            <CurrencyRupeeIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Royalty Calc</span>
          </button>
          <button
            id="btn-raise-ticket-top"
            onClick={() => {
              setPreselectedBookId(undefined);
              setSubmitOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition"
          >
            <PlusCircleIcon className="w-3.5 h-3.5" />
            <span>+ New Query</span>
          </button>
        </div>
      </div>

      {}
      {activeView === 'overview' && (
        <div className="space-y-6">
          {}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white font-black text-lg flex items-center justify-center shadow-xs">
                  {getInitials(author?.name)}
                </div>
                <div
                  className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-0.5 rounded-full border-2 border-white dark:border-zinc-900"
                  title="Verified Author"
                >
                  <CheckCircleIcon className="w-2.5 h-2.5" />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-0.5">
                  <h1 className="text-xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
                    Welcome back, {author?.name}
                  </h1>
                  <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200/80 dark:border-emerald-900/60 flex items-center gap-1">
                    <CheckCircleIcon className="w-2.5 h-2.5 text-emerald-500" />
                    Verified
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="font-mono text-[11px] text-zinc-400">ID: {author?.id}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <MapPinIcon className="w-3 h-3 text-zinc-400" />
                    {author?.city || 'India'}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <MailIcon className="w-3 h-3 text-zinc-400" />
                    {author?.email}
                  </span>
                </div>
              </div>
            </div>

            <div className="text-xs text-zinc-500 dark:text-zinc-400 sm:text-right">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">BookLeaf Publishing</span>
              <p className="text-[11px] text-zinc-400">Quarterly 80/20 Net Profit Plan</p>
            </div>
          </div>

          {}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-4 shadow-xs">
              <div className="flex items-center justify-between text-zinc-400 mb-1">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Published Titles</span>
                <BookOpenIcon className="w-4 h-4 text-indigo-500" />
              </div>
              <p className="text-2xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
                {books.length}
              </p>
              <span className="text-[11px] text-zinc-400 mt-1 block">
                {books.filter((b) => b.status === 'Published').length} active on retail
              </span>
            </div>

            {}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-4 shadow-xs">
              <div className="flex items-center justify-between text-zinc-400 mb-1">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Total Copies Sold</span>
                <TrendingUpIcon className="w-4 h-4 text-indigo-500" />
              </div>
              <p className="text-2xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
                {totalCopiesSold.toLocaleString()}
              </p>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 block font-semibold">
                Across Amazon & Flipkart
              </span>
            </div>

            {}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-4 shadow-xs">
              <div className="flex items-center justify-between text-zinc-400 mb-1">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Lifetime Royalty</span>
                <CurrencyRupeeIcon className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
                ₹{totalRoyaltyEarned.toLocaleString()}
              </p>
              <div className="mt-2 space-y-1">
                <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${payoutPercent}%` }}
                  />
                </div>
                <span className="text-[10px] text-zinc-400 block font-medium">
                  ₹{totalRoyaltyPaid.toLocaleString()} disbursed ({payoutPercent}%)
                </span>
              </div>
            </div>

            {}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-4 shadow-xs">
              <div className="flex items-center justify-between text-zinc-400 mb-1">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Pending Payout</span>
                <ClockIcon className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-2xl font-black text-amber-600 dark:text-amber-400 tracking-tight">
                ₹{totalRoyaltyPending.toLocaleString()}
              </p>
              <div className="mt-2 space-y-1">
                <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      totalRoyaltyPending >= 1000 ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${thresholdProgress}%` }}
                  />
                </div>
                <span className="text-[10px] text-amber-600 dark:text-amber-400 block font-semibold truncate">
                  {totalRoyaltyPending >= 1000
                    ? 'Eligible for next payout'
                    : `₹${1000 - totalRoyaltyPending} to reach ₹1,000 threshold`}
                </span>
              </div>
            </div>
          </div>

          {}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpenIcon className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    My Books ({books.length})
                  </h3>
                </div>
                {onViewChange && (
                  <button
                    onClick={() => onViewChange('books')}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    <span>View All</span>
                    <ArrowUpRightIcon className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {books.length > 0 ? (
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {books.map((b) => (
                    <div key={b.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-zinc-900 dark:text-zinc-100 truncate">{b.title}</p>
                        <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-0.5">
                          <span>{b.format}</span>
                          <span>•</span>
                          <span className="font-mono">ISBN: {b.isbn}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0 flex items-center gap-2.5">
                        <div>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400 block">
                            ₹{b.totalRoyaltyEarned?.toLocaleString() || 0}
                          </span>
                          <span className="text-[10px] text-zinc-400">{b.totalCopiesSold || 0} copies</span>
                        </div>
                        <button
                          onClick={() => handleOpenTicketForBook(b.id)}
                          className="px-2.5 py-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-md text-[11px] font-semibold transition"
                          title="Raise query about this title"
                        >
                          Query
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-zinc-400 text-xs">
                  No published titles found.
                </div>
              )}
            </div>

            {}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TicketIcon className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Recent Support Queries ({tickets.length})
                  </h3>
                </div>
                {onViewChange && (
                  <button
                    onClick={() => onViewChange('tickets')}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    <span>View All</span>
                    <ArrowUpRightIcon className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {tickets.length > 0 ? (
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {tickets.slice(0, 4).map((t) => (
                    <div key={t.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                            {t.ticketNumber}
                          </span>
                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                              t.status === 'Resolved'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : t.status === 'In Progress'
                                ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300'
                                : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                            }`}
                          >
                            {t.status}
                          </span>
                        </div>
                        <p className="font-medium text-zinc-900 dark:text-zinc-100 truncate">{t.subject}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[10px] text-zinc-400 block">
                          {new Date(t.createdAt).toLocaleDateString()}
                        </span>
                        {onViewChange && (
                          <button
                            onClick={() => onViewChange('tickets')}
                            className="text-[11px] text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                          >
                            View
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-zinc-400 text-xs">
                  <p>No support queries active.</p>
                  <button
                    onClick={() => {
                      setPreselectedBookId(undefined);
                      setSubmitOpen(true);
                    }}
                    className="mt-2 text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                  >
                    + Raise your first query
                  </button>
                </div>
              )}
            </div>
          </div>

          {}
          <div className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/60 dark:border-zinc-800 rounded-xl p-3.5 text-xs text-zinc-500 dark:text-zinc-400 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>
              <strong className="text-zinc-700 dark:text-zinc-200">BookLeaf 80/20 Royalty Terms:</strong> Author receives 80% net profit. Disbursed quarterly within 45 days. Payout threshold is ₹1,000.
            </span>
            <button
              onClick={() => setCalcOpen(true)}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
            >
              Open Royalty Simulator &rarr;
            </button>
          </div>
        </div>
      )}

      {}
      {activeView === 'books' && (
        <MyBooks books={books} onSelectBookForTicket={handleOpenTicketForBook} />
      )}

      {}
      {activeView === 'tickets' && (
        <MyTickets
          tickets={tickets}
          currentAuthor={author}
          onRefresh={onRefreshTickets}
          onSendMessage={onSendAuthorMessage}
        />
      )}

      {}
      <SubmitTicketModal
        isOpen={isSubmitOpen}
        onClose={() => setSubmitOpen(false)}
        author={author}
        books={books}
        preselectedBookId={preselectedBookId}
        onSubmit={onSubmitTicket}
      />

      {}
      <RoyaltyCalculatorModal
        isOpen={isCalcOpen}
        onClose={() => setCalcOpen(false)}
      />
    </div>
  );
}
