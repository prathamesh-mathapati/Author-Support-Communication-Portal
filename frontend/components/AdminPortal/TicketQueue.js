'use client';

import React, { useState, useMemo } from 'react';
import {
  SearchIcon,
  FilterIcon,
  SparklesIcon,
  ClockIcon,
  ChevronRightIcon,
  AlertCircleIcon,
  XIcon,
} from '../Icons.js';
import { TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES } from '../../lib/constants.js';

export default function TicketQueue({ tickets, onSelectTicket, initialQuickFilter = 'all' }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('oldest');
  const [urgencyQuickFilter, setUrgencyQuickFilter] = useState(initialQuickFilter || 'all');

  React.useEffect(() => {
    if (initialQuickFilter) {
      setUrgencyQuickFilter(initialQuickFilter);
    }
  }, [initialQuickFilter]);

  const filteredTickets = useMemo(() => {
    return (tickets || [])
      .filter((t) => {
        
        if (urgencyQuickFilter === 'critical' && t.priority !== 'Critical') return false;
        if (urgencyQuickFilter === 'open' && t.status !== 'Open') return false;

        if (statusFilter !== 'all' && t.status !== statusFilter) return false;
        
        if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
        
        if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
        
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchNumber = (t.ticketNumber || '').toLowerCase().includes(q);
          const matchAuthor = (t.authorName || '').toLowerCase().includes(q) || (t.authorEmail || '').toLowerCase().includes(q);
          const matchSubject = (t.subject || '').toLowerCase().includes(q);
          const matchBook = (t.bookTitle || '').toLowerCase().includes(q);
          if (!matchNumber && !matchAuthor && !matchSubject && !matchBook) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'oldest') {
          const aOpen = a.status === 'Open' || a.status === 'In Progress';
          const bOpen = b.status === 'Open' || b.status === 'In Progress';
          if (aOpen && !bOpen) return -1;
          if (!aOpen && bOpen) return 1;
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        } else {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
      });
  }, [tickets, statusFilter, categoryFilter, priorityFilter, searchQuery, sortBy, urgencyQuickFilter]);

  const oldestUnresolvedId = useMemo(() => {
    const unresolved = (tickets || [])
      .filter((t) => t.status === 'Open' || t.status === 'In Progress')
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    return unresolved.length > 0 ? unresolved[0].id : null;
  }, [tickets]);

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'Critical':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900';
      case 'High':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900';
      case 'Medium':
        return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900';
      case 'Low':
        return 'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700';
      default:
        return 'bg-zinc-100 text-zinc-600';
    }
  };

  const getPriorityStripe = (priority) => {
    switch (priority) {
      case 'Critical':
        return 'bg-rose-500';
      case 'High':
        return 'bg-amber-500';
      case 'Medium':
        return 'bg-indigo-500';
      default:
        return 'bg-zinc-300 dark:bg-zinc-700';
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Open':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20';
      case 'In Progress':
        return 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20';
      case 'Resolved':
        return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20';
      case 'Closed':
        return 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border border-zinc-500/20';
      default:
        return 'bg-zinc-100 text-zinc-600';
    }
  };

  return (
    <div className="space-y-4">
      {}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl p-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-zinc-400 font-bold px-2 uppercase text-[10px] tracking-wider">Quick Views:</span>
          <button
            onClick={() => setUrgencyQuickFilter('all')}
            className={`px-3 py-1.5 rounded-xl font-bold transition ${
              urgencyQuickFilter === 'all'
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            All Tickets ({tickets.length})
          </button>
          <button
            onClick={() => setUrgencyQuickFilter('critical')}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              urgencyQuickFilter === 'critical'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40'
            }`}
          >
            <span>Critical Escalations</span>
            <span className="text-[10px] bg-rose-200/60 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200 px-1.5 py-0.2 rounded-full font-mono">
              {tickets.filter(t => t.priority === 'Critical').length}
            </span>
          </button>
          <button
            onClick={() => setUrgencyQuickFilter('open')}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              urgencyQuickFilter === 'open'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40'
            }`}
          >
            <span>Unresolved Open</span>
            <span className="text-[10px] bg-amber-200/60 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 px-1.5 py-0.2 rounded-full font-mono">
              {tickets.filter(t => t.status === 'Open').length}
            </span>
          </button>
        </div>

        <span className="text-xs font-mono text-zinc-400 px-2 hidden sm:inline">
          {filteredTickets.length} matched
        </span>
      </div>

      {}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl p-4 shadow-xs space-y-3">
        {}
        <div className="relative">
          <SearchIcon className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by ticket #, author name, email, book, or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              <XIcon className="w-4 h-4" />
            </button>
          )}
        </div>

        {}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
          {}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-700 dark:text-zinc-300 font-medium outline-none"
          >
            <option value="all">All Statuses</option>
            {TICKET_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-700 dark:text-zinc-300 font-medium outline-none"
          >
            <option value="all">All Categories</option>
            {TICKET_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-700 dark:text-zinc-300 font-medium outline-none"
          >
            <option value="all">All Priorities</option>
            {TICKET_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          {}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-700 dark:text-zinc-300 font-medium outline-none"
          >
            <option value="oldest">Oldest Unresolved First</option>
            <option value="newest">Newest First</option>
          </select>
        </div>
      </div>

      {}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-xs">
        <div className="p-4 bg-zinc-50/80 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center text-xs">
          <span className="font-extrabold text-zinc-700 dark:text-zinc-300">
            Queue Records ({filteredTickets.length})
          </span>
          <span className="text-[11px] text-zinc-400">
            Click any row to open AI response editor & override classification
          </span>
        </div>

        {filteredTickets.length === 0 ? (
          <div className="text-center py-16 p-6">
            <FilterIcon className="w-10 h-10 mx-auto text-zinc-300 dark:text-zinc-600 mb-2" />
            <h4 className="text-sm font-bold text-zinc-700 dark:text-zinc-300">No tickets match criteria</h4>
            <p className="text-xs text-zinc-400 mt-1">Try resetting or broadening your filters.</p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800">
            {filteredTickets.map((ticket) => {
              const isOldest = ticket.id === oldestUnresolvedId;
              const isCritical = ticket.priority === 'Critical';

              return (
                <div
                  key={ticket.id || ticket._id || ticket.ticketNumber}
                  id={`ticket-row-${ticket.id || ticket.ticketNumber}`}
                  onClick={() => onSelectTicket(ticket)}
                  className="relative p-4 sm:p-5 hover:bg-indigo-50/40 dark:hover:bg-zinc-800/60 cursor-pointer transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group pl-6"
                >
                  {}
                  <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${getPriorityStripe(ticket.priority)}`} />

                  {}
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-black text-indigo-600 dark:text-indigo-400">
                        {ticket.ticketNumber}
                      </span>

                      {}
                      {isOldest && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500 text-white animate-pulse">
                          Oldest Unresolved
                        </span>
                      )}

                      {isCritical && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300">
                          Critical Escalation
                        </span>
                      )}

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusStyle(
                          ticket.status
                        )}`}
                      >
                        {ticket.status}
                      </span>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getPriorityStyle(
                          ticket.priority
                        )}`}
                      >
                        {ticket.priority}
                      </span>

                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center gap-1">
                        <SparklesIcon className="w-3 h-3 text-indigo-500" />
                        {ticket.category}
                      </span>
                    </div>

                    <h4 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100 leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {ticket.subject}
                    </h4>

                    <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1 leading-relaxed">
                      {ticket.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-400 pt-1">
                      <span>Author: <strong className="text-zinc-700 dark:text-zinc-300 font-semibold">{ticket.authorName}</strong></span>
                      <span>•</span>
                      <span>Title: <strong className="text-zinc-700 dark:text-zinc-300 font-semibold">{ticket.bookTitle || 'General'}</strong></span>
                      <span>•</span>
                      <span>Assigned: <strong className="text-indigo-600 dark:text-indigo-400 font-semibold">{ticket.assignedTo || 'Unassigned'}</strong></span>
                    </div>
                  </div>

                  {}
                  <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-2 shrink-0 text-right">
                    <span className="text-[11px] text-zinc-400 flex items-center gap-1 font-medium">
                      <ClockIcon className="w-3.5 h-3.5" />
                      {new Date(ticket.createdAt).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                      })}{' '}
                      at {new Date(ticket.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>

                    <button
                      type="button"
                      id={`btn-review-${ticket.id}`}
                      className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-bold transition group-hover:translate-x-0.5"
                    >
                      <span>Review & Reply</span>
                      <ChevronRightIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
