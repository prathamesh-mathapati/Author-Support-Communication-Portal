'use client';

import React, { useState } from 'react';
import TicketQueue from './TicketQueue.js';
import TicketDetailModal from './TicketDetailModal.js';
import { SparklesIcon, ShieldCheckIcon, ActivityIcon, ClockIcon, AlertCircleIcon, CheckCircleIcon } from '../Icons.js';

export default function AdminDashboard({
  tickets,
  authors,
  books,
  activeView = 'all',
  onUpdateTicket,
  onSendAdminReply,
  onAddInternalNote,
}) {
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const totalCount = tickets ? tickets.length : 0;
  const openCount = (tickets || []).filter((t) => t.status === 'Open').length;
  const inProgressCount = (tickets || []).filter((t) => t.status === 'In Progress').length;
  const criticalCount = (tickets || []).filter(
    (t) => t.priority === 'Critical' && (t.status === 'Open' || t.status === 'In Progress')
  ).length;
  const resolvedCount = (tickets || []).filter((t) => t.status === 'Resolved').length;

  const handleSelectTicket = (ticket) => {
    setSelectedTicket(ticket);
    setIsDetailModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {}
      <div className="relative overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-sm card-elevated">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-72 h-72 rounded-full bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold px-3 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60 flex items-center gap-1.5">
                <ShieldCheckIcon className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>BookLeaf Operations Desk</span>
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-900/60 flex items-center gap-1">
                <SparklesIcon className="w-3 h-3 text-indigo-500" />
                AI Auto-Triage & Draft Active
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight pt-1">
              Author Support Triage Queue
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Real-time query routing, AI priority scoring, SLA tracking, and 80/20 royalty verification.
            </p>
          </div>

          {}
          <div className="flex items-center gap-3">
            <div className="p-3.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl flex items-center gap-3 text-xs shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-black">
                98%
              </div>
              <div>
                <span className="font-bold text-zinc-800 dark:text-zinc-200 block">48h SLA Adherence</span>
                <span className="text-[10px] text-zinc-400">Avg response: 14.2 hours</span>
              </div>
            </div>
          </div>
        </div>

        {}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 mt-7 pt-6 border-t border-zinc-100 dark:border-zinc-800">
          <div className="p-4 bg-zinc-50/80 dark:bg-zinc-800/40 rounded-2xl border border-zinc-100 dark:border-zinc-800/80">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Total Queue</span>
            <p className="text-2xl font-black text-zinc-900 dark:text-zinc-100 mt-1">
              {totalCount}
            </p>
            <span className="text-[11px] text-zinc-400 mt-0.5 block">Recorded tickets</span>
          </div>

          <div className="p-4 bg-zinc-50/80 dark:bg-zinc-800/40 rounded-2xl border border-zinc-100 dark:border-zinc-800/80">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Active (Open / In Prog)</span>
            <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
              {openCount + inProgressCount}
            </p>
            <span className="text-[11px] text-amber-600/80 mt-0.5 block">Requires action</span>
          </div>

          <div className="p-4 bg-zinc-50/80 dark:bg-zinc-800/40 rounded-2xl border border-zinc-100 dark:border-zinc-800/80">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Critical Escalations</span>
            <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">
              {criticalCount}
            </p>
            <span className="text-[11px] text-rose-600/80 mt-0.5 block">Urgent priority</span>
          </div>

          <div className="p-4 bg-zinc-50/80 dark:bg-zinc-800/40 rounded-2xl border border-zinc-100 dark:border-zinc-800/80">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Resolved</span>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
              {resolvedCount}
            </p>
            <span className="text-[11px] text-emerald-600/80 mt-0.5 block">Query closed</span>
          </div>
        </div>
      </div>

      {}
      <TicketQueue
        tickets={tickets}
        onSelectTicket={handleSelectTicket}
        initialQuickFilter={activeView}
      />

      {}
      <TicketDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        ticket={selectedTicket}
        authors={authors}
        books={books}
        onUpdateTicket={async (id, updates) => {
          await onUpdateTicket(id, updates);
          if (selectedTicket && selectedTicket.id === id) {
            setSelectedTicket({ ...selectedTicket, ...updates });
          }
        }}
        onSendAdminReply={async (id, reply, isAi) => {
          await onSendAdminReply(id, reply, isAi);
        }}
        onAddInternalNote={async (id, note) => {
          await onAddInternalNote(id, note);
          if (selectedTicket && selectedTicket.id === id) {
            const newNote = {
              id: `n-${Date.now()}`,
              adminId: 'admin-current',
              adminName: 'Operations Lead',
              note,
              timestamp: new Date().toISOString(),
            };
            setSelectedTicket({
              ...selectedTicket,
              internalNotes: [...(selectedTicket.internalNotes || []), newNote],
            });
          }
        }}
      />
    </div>
  );
}
