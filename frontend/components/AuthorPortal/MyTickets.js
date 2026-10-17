'use client';

import React, { useState } from 'react';
import {
  TicketIcon,
  ClockIcon,
  SendIcon,
  RefreshCwIcon,
  CheckCircleIcon,
  SparklesIcon,
  ShieldCheckIcon,
  UserIcon,
  PaperclipIcon,
  ActivityIcon,
} from '../Icons.js';

export default function MyTickets({
  tickets,
  currentAuthor,
  onRefresh,
  onSendMessage,
}) {
  const [selectedTicketId, setSelectedTicketId] = useState(
    tickets && tickets.length > 0 ? tickets[0].id : null
  );
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [satisfactionRating, setSatisfactionRating] = useState(null);

  const selectedTicket = (tickets && tickets.find((t) => t.id === selectedTicketId)) || (tickets && tickets[0]) || null;

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;

    setIsSending(true);
    try {
      await onSendMessage(selectedTicket.id, replyText.trim());
      setReplyText('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Open':
        return 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'In Progress':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'Resolved':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'Closed':
        return 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700';
      default:
        return 'bg-zinc-100 text-zinc-600';
    }
  };

  const getPriorityDot = (priority) => {
    switch (priority) {
      case 'Critical':
        return 'bg-rose-500 shadow-rose-500/50';
      case 'High':
        return 'bg-amber-500 shadow-amber-500/50';
      case 'Medium':
        return 'bg-blue-500 shadow-blue-500/50';
      default:
        return 'bg-zinc-400';
    }
  };

  if (!tickets || tickets.length === 0) {
    return (
      <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-8 shadow-xs">
        <TicketIcon className="w-12 h-12 mx-auto text-zinc-300 dark:text-zinc-600 mb-3" />
        <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200">No support tickets</h3>
        <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
          You haven’t raised any support queries yet. If you have questions about royalties, ISBNs, or printing, raise a ticket anytime.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {}
      <div className="lg:col-span-5 space-y-3">
        <div className="flex items-center justify-between pb-1">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Submitted Queries ({tickets.length})
            </h3>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </div>
          <button
            onClick={onRefresh}
            className="flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
            title="Poll latest updates"
          >
            <RefreshCwIcon className="w-3.5 h-3.5" />
            <span>Sync</span>
          </button>
        </div>

        <div className="space-y-3 max-h-[700px] overflow-y-auto pr-1">
          {tickets.map((t) => {
            const isSelected = selectedTicket?.id === t.id;
            return (
              <div
                key={t.id}
                onClick={() => setSelectedTicketId(t.id)}
                className={`p-4 rounded-2xl border text-left cursor-pointer transition-all card-elevated ${
                  isSelected
                    ? 'bg-white dark:bg-zinc-900 border-indigo-500 dark:border-indigo-400 shadow-md ring-2 ring-indigo-500/10'
                    : 'bg-white/80 dark:bg-zinc-900/80 border-zinc-200/80 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${getPriorityDot(t.priority)} shadow-xs`} />
                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {t.ticketNumber}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(
                      t.status
                    )}`}
                  >
                    {t.status}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 line-clamp-1">
                  {t.subject}
                </h4>

                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
                  {t.description}
                </p>

                <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-3 pt-2.5 border-t border-zinc-100 dark:border-zinc-800">
                  <span className="truncate max-w-[150px] font-medium text-zinc-600 dark:text-zinc-300">
                    {t.bookTitle || 'Account / General'}
                  </span>
                  <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {}
      <div className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl p-6 shadow-xs flex flex-col min-h-[620px]">
        {selectedTicket ? (
          <>
            {}
            <div className="pb-5 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-lg border border-indigo-200/60 dark:border-indigo-900/40">
                    {selectedTicket.ticketNumber}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(
                      selectedTicket.status
                    )}`}
                  >
                    {selectedTicket.status}
                  </span>
                  <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-0.5 rounded-md flex items-center gap-1">
                    <SparklesIcon className="w-3 h-3 text-indigo-500" />
                    {selectedTicket.category}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-zinc-900 dark:text-zinc-100 mt-1">
                  {selectedTicket.subject}
                </h3>
                <p className="text-xs text-zinc-400">
                  Associated Title: <span className="text-zinc-700 dark:text-zinc-300 font-semibold">{selectedTicket.bookTitle || 'General Account Inquiry'}</span>
                </p>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 text-[11px] text-zinc-400 shrink-0">
                <div className="flex items-center gap-1 text-zinc-500">
                  <ClockIcon className="w-3.5 h-3.5" />
                  <span>{new Date(selectedTicket.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <ActivityIcon className="w-3 h-3" />
                  48h SLA Protected
                </span>
              </div>
            </div>

            {}
            <div className="my-3 px-3.5 py-2 bg-gradient-to-r from-indigo-50/70 to-emerald-50/70 dark:from-indigo-950/30 dark:to-zinc-900 border border-indigo-100 dark:border-indigo-900/40 rounded-xl flex items-center justify-between text-xs">
              <span className="text-zinc-600 dark:text-zinc-400">
                BookLeaf Operations SLA: <strong>First response within 48 hours</strong>
              </span>
              <span className="text-indigo-600 dark:text-indigo-400 font-bold text-[11px]">
                {selectedTicket.assignedTo ? `Assigned to ${selectedTicket.assignedTo}` : 'In Operations Queue'}
              </span>
            </div>

            {}
            <div className="flex-1 py-3 space-y-4 overflow-y-auto max-h-[460px] pr-2">
              {selectedTicket.messages && selectedTicket.messages.map((m) => {
                const isAuthor = m.senderRole === 'author';
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isAuthor ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-1.5 mb-1 text-[11px] text-zinc-400">
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                        {isAuthor ? 'You (Author)' : m.senderName || 'BookLeaf Operations Desk'}
                      </span>
                      <span>•</span>
                      <span>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>

                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-line shadow-xs ${
                        isAuthor
                          ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-tr-none'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 border border-zinc-200/80 dark:border-zinc-700/80 rounded-tl-none'
                      }`}
                    >
                      {m.message}
                    </div>
                  </div>
                );
              })}

              {}
              {selectedTicket.status === 'Resolved' && (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold">
                    <CheckCircleIcon className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>This support inquiry has been resolved by BookLeaf Operations.</span>
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">
                    If your issue persists, you can post a follow-up reply below anytime to reopen this thread.
                  </p>
                  <div className="pt-2 flex items-center gap-2">
                    <span className="text-[11px] text-zinc-500 font-semibold">Was this answer helpful?</span>
                    <button
                      onClick={() => setSatisfactionRating('yes')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                        satisfactionRating === 'yes'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700'
                      }`}
                    >
                      👍 Yes, thanks!
                    </button>
                    <button
                      onClick={() => setSatisfactionRating('no')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                        satisfactionRating === 'no'
                          ? 'bg-rose-600 text-white'
                          : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700'
                      }`}
                    >
                      👎 Still need help
                    </button>
                  </div>
                </div>
              )}
            </div>

            {}
            <form onSubmit={handleSendReply} className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
              <div className="flex gap-2.5">
                <input
                  type="text"
                  placeholder="Type a follow-up message to BookLeaf operations..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="flex-1 px-4 py-3 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
                />
                <button
                  type="submit"
                  disabled={isSending || !replyText.trim()}
                  className="flex items-center gap-1.5 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold disabled:opacity-50 transition shadow-md shadow-indigo-600/20 shrink-0"
                >
                  <SendIcon className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-zinc-400 text-xs">
            Select a ticket from the left queue to view conversation.
          </div>
        )}
      </div>
    </div>
  );
}
