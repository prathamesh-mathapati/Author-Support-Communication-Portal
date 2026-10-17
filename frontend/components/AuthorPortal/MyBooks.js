'use client';

import React, { useState } from 'react';
import {
  BookOpenIcon,
  CurrencyRupeeIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  CheckIcon,
  ExternalLinkIcon,
  SparklesIcon,
  ClockIcon,
  ArrowUpRightIcon,
  LayersIcon,
} from '../Icons.js';

export default function MyBooks({ books, onSelectBookForTicket }) {
  const [statusFilter, setStatusFilter] = useState('all');

  if (!books || books.length === 0) {
    return (
      <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-8 shadow-sm">
        <BookOpenIcon className="w-12 h-12 mx-auto text-zinc-300 dark:text-zinc-600 mb-3" />
        <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200">No books found</h3>
        <p className="text-xs text-zinc-500 mt-1">There are no titles linked to this author profile yet.</p>
      </div>
    );
  }

  const filteredBooks = books.filter((b) => {
    if (statusFilter === 'published') return b.status === 'Published';
    if (statusFilter === 'production') return b.status === 'In Production';
    return true;
  });

  const getGenreColor = (genre) => {
    const g = (genre || '').toLowerCase();
    if (g.includes('fiction') || g.includes('literary')) {
      return {
        badge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
        coverGradient: 'from-emerald-600 to-teal-800',
      };
    }
    if (g.includes('memoir') || g.includes('poetry') || g.includes('urdu')) {
      return {
        badge: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
        coverGradient: 'from-amber-600 to-orange-800',
      };
    }
    if (g.includes('business') || g.includes('technology') || g.includes('self-help')) {
      return {
        badge: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
        coverGradient: 'from-indigo-600 to-blue-800',
      };
    }
    if (g.includes('romance') || g.includes('humor')) {
      return {
        badge: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900',
        coverGradient: 'from-rose-600 to-pink-800',
      };
    }
    return {
      badge: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800',
      coverGradient: 'from-violet-600 to-purple-800',
    };
  };

  const productionStages = [
    { key: 'Intake', label: 'Manuscript Intake' },
    { key: 'Typesetting', label: 'Typesetting & Layout' },
    { key: 'Proof', label: 'Author Proofing' },
    { key: 'Distribution', label: 'Print & Distribution' },
  ];

  const getStageIndex = (stage) => {
    const s = (stage || '').toLowerCase();
    if (s.includes('typesetting')) return 1;
    if (s.includes('proof')) return 2;
    if (s.includes('print') || s.includes('distribution')) return 3;
    return 0;
  };

  return (
    <div className="space-y-6">
      {}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-50/90 via-sky-50/70 to-emerald-50/80 dark:from-zinc-900 dark:via-indigo-950/30 dark:to-zinc-900 border border-indigo-100 dark:border-indigo-900/60 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-gradient-to-tr from-indigo-600 to-violet-600 text-white rounded-2xl shadow-md shadow-indigo-600/20 shrink-0">
            <CurrencyRupeeIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100">
                BookLeaf 80/20 Royalty Policy
              </h4>
              <span className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                Quarterly Cycle • 45-day SLA
              </span>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed max-w-3xl">
              Authors receive <strong>80% of net profit</strong> (MRP minus actual printing cost, platform commission, and shipping fees). Disbursed within 45 days after quarter close. Payout threshold is <strong>₹1,000</strong>; balances below roll over automatically to the subsequent cycle.
            </p>
          </div>
        </div>
      </div>

      {}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-3">
        <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-900 p-1 rounded-2xl border border-zinc-200/60 dark:border-zinc-800 text-xs font-bold">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-xl transition ${
              statusFilter === 'all'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            All Titles ({books.length})
          </button>
          <button
            onClick={() => setStatusFilter('published')}
            className={`px-3 py-1.5 rounded-xl transition ${
              statusFilter === 'published'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            Published & Live ({books.filter((b) => b.status === 'Published').length})
          </button>
          <button
            onClick={() => setStatusFilter('production')}
            className={`px-3 py-1.5 rounded-xl transition ${
              statusFilter === 'production'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            In Production ({books.filter((b) => b.status === 'In Production').length})
          </button>
        </div>

        <span className="text-xs text-zinc-400 font-mono hidden sm:inline">
          Showing {filteredBooks.length} of {books.length} catalog items
        </span>
      </div>

      {}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredBooks.map((book) => {
          const isPendingThreshold = book.royaltyPending > 0 && book.royaltyPending < 1000;
          const genreStyle = getGenreColor(book.genre);
          const isProduction = book.status === 'In Production';
          const currentStageIndex = getStageIndex(book.productionStage);

          return (
            <div
              key={book.id}
              className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl p-6 shadow-xs hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-800/80 transition-all card-elevated flex flex-col justify-between"
            >
              <div>
                {}
                <div className="flex items-start gap-4">
                  {}
                  <div className={`w-14 h-20 rounded-xl bg-gradient-to-br ${genreStyle.coverGradient} shadow-md flex flex-col justify-between p-2 shrink-0 border border-white/20 select-none text-white`}>
                    <div className="w-2 h-2 rounded-full bg-white/40" />
                    <div className="text-[9px] font-black uppercase tracking-tighter leading-tight line-clamp-2">
                      {book.title}
                    </div>
                    <div className="text-[7px] font-mono text-white/70">
                      ₹{book.mrp || '---'}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border ${genreStyle.badge}`}>
                        {book.genre}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                          book.status === 'Published'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800 animate-pulse'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${book.status === 'Published' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        {book.status === 'Published' ? 'Live on Stores' : 'In Production'}
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-zinc-900 dark:text-zinc-100 leading-snug truncate">
                      {book.title}
                    </h3>
                    <p className="text-xs text-zinc-400 font-mono mt-0.5">
                      ISBN: <span className="font-semibold text-zinc-600 dark:text-zinc-300">{book.isbn}</span>
                    </p>
                  </div>
                </div>

                {}
                {isProduction && (
                  <div className="mt-4 p-3.5 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                        <ClockIcon className="w-3.5 h-3.5 text-amber-600" />
                        Production Stage: {book.productionStage || 'Typesetting'}
                      </span>
                      <span className="text-[10px] font-mono text-amber-700 dark:text-amber-400">
                        Step {currentStageIndex + 1} of 4
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5 pt-1">
                      {productionStages.map((st, idx) => {
                        const isDone = idx < currentStageIndex;
                        const isCurrent = idx === currentStageIndex;
                        return (
                          <div key={st.key} className="space-y-1">
                            <div
                              className={`h-1.5 rounded-full transition-all ${
                                isDone
                                  ? 'bg-emerald-500'
                                  : isCurrent
                                  ? 'bg-amber-500 animate-pulse'
                                  : 'bg-zinc-200 dark:bg-zinc-700'
                              }`}
                            />
                            <span className={`block text-[9px] leading-tight text-center truncate ${
                              isCurrent ? 'font-bold text-amber-800 dark:text-amber-300' : 'text-zinc-400'
                            }`}>
                              {st.key}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {}
                <div className="grid grid-cols-3 gap-2 py-3.5 my-4 border-y border-zinc-100 dark:border-zinc-800/80 text-center">
                  <div className="bg-zinc-50 dark:bg-zinc-800/50 p-2.5 rounded-2xl">
                    <span className="text-[10px] text-zinc-400 uppercase font-semibold">MRP / Cost</span>
                    <p className="text-xs font-black text-zinc-800 dark:text-zinc-200 mt-0.5">
                      {book.mrp ? `₹${book.mrp}` : 'TBD'}{' '}
                      <span className="text-zinc-400 font-normal">
                        {book.printingCost ? `/ ₹${book.printingCost}` : ''}
                      </span>
                    </p>
                  </div>
                  <div className="bg-zinc-50 dark:bg-zinc-800/50 p-2.5 rounded-2xl">
                    <span className="text-[10px] text-zinc-400 uppercase font-semibold">Copies Sold</span>
                    <p className="text-xs font-black text-zinc-800 dark:text-zinc-200 mt-0.5">
                      {book.totalCopiesSold.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-zinc-50 dark:bg-zinc-800/50 p-2.5 rounded-2xl">
                    <span className="text-[10px] text-zinc-400 uppercase font-semibold">Total Royalty</span>
                    <p className="text-xs font-black text-indigo-600 dark:text-indigo-400 mt-0.5">
                      ₹{book.totalRoyaltyEarned.toLocaleString()}
                    </p>
                  </div>
                </div>

                {}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center text-zinc-600 dark:text-zinc-400">
                    <span>Royalty Disbursed (Paid):</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                      ₹{book.royaltyPaid.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-zinc-600 dark:text-zinc-400">
                    <span>Royalty Pending Payout:</span>
                    <span
                      className={`font-bold ${
                        book.royaltyPending > 0
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-zinc-500'
                      }`}
                    >
                      ₹{book.royaltyPending.toLocaleString()}
                    </span>
                  </div>

                  {}
                  {isPendingThreshold && (
                    <div className="flex items-start gap-2 text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 p-2.5 rounded-xl">
                      <AlertCircleIcon className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                      <span>Pending balance (₹{book.royaltyPending}) is below the ₹1,000 threshold and rolls over to next quarter.</span>
                    </div>
                  )}

                  {}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="text-zinc-400">
                      Print Partner:{' '}
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                        {book.printPartner || 'Allocated upon publication'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-1">
                    <span className="text-[11px] text-zinc-400">Retail Distribution Channels:</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {book.platforms && book.platforms.length > 0 ? (
                        book.platforms.map((p) => (
                          <span
                            key={p}
                            className="px-2.5 py-0.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-lg text-[11px] font-semibold border border-zinc-200/50 dark:border-zinc-700 flex items-center gap-1"
                          >
                            <CheckIcon className="w-3 h-3 text-emerald-500" />
                            {p}
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] text-zinc-400 italic">
                          Distribution channels activated upon publication
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {}
              <div className="mt-5 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex justify-end">
                <button
                  onClick={() => onSelectBookForTicket(book.id)}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-all flex items-center gap-1.5 group px-3 py-1.5 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/50"
                >
                  <span>Raise Query for this Title</span>
                  <ArrowUpRightIcon className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
