'use client';

import React, { useState } from 'react';
import {
  XIcon,
  SparklesIcon,
  SendIcon,
  ShieldCheckIcon,
  AlertCircleIcon,
  RefreshCwIcon,
  ClockIcon,
  CheckCircleIcon,
  UserIcon,
} from '../Icons.js';
import { generateBookLeafDraftResponse, BOOKLEAF_KNOWLEDGE_BASE, getKnowledgeBaseSummary } from '../../lib/knowledgeBase.js';
import { TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES } from '../../lib/constants.js';

export default function TicketDetailModal({
  isOpen,
  onClose,
  ticket,
  authors,
  books,
  onUpdateTicket,
  onSendAdminReply,
  onAddInternalNote,
}) {
  if (!isOpen || !ticket) return null;

  const [activeTab, setActiveTab] = useState('response');
  const [replyText, setReplyText] = useState(ticket.aiDraftResponse || '');
  const [internalNoteText, setInternalNoteText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isUpdatingMeta, setIsUpdatingMeta] = useState(false);
  const [isNoteAdding, setIsNoteAdding] = useState(false);

  const author = authors.find((a) => a.id === ticket.authorId);
  const book = books.find((b) => b.id === ticket.bookId);

  const handleCategoryChange = async (newCat) => {
    setIsUpdatingMeta(true);
    try {
      await onUpdateTicket(ticket.id, {
        category: newCat,
        categoryOverridden: newCat !== ticket.aiClassifiedCategory,
      });
    } finally {
      setIsUpdatingMeta(false);
    }
  };

  const handlePriorityChange = async (newPri) => {
    setIsUpdatingMeta(true);
    try {
      await onUpdateTicket(ticket.id, {
        priority: newPri,
        priorityOverridden: newPri !== ticket.aiPriority,
      });
    } finally {
      setIsUpdatingMeta(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    setIsUpdatingMeta(true);
    try {
      await onUpdateTicket(ticket.id, { status: newStatus });
    } finally {
      setIsUpdatingMeta(false);
    }
  };

  const handleAssigneeChange = async (assignedTo) => {
    setIsUpdatingMeta(true);
    try {
      await onUpdateTicket(ticket.id, { assignedTo });
    } finally {
      setIsUpdatingMeta(false);
    }
  };

  const handleRegenerateDraft = () => {
    const freshDraft = generateBookLeafDraftResponse(
      ticket.authorName,
      ticket.bookTitle,
      ticket.category,
      ticket.description
    );
    setReplyText(freshDraft.response);
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    setIsSending(true);
    try {
      await onSendAdminReply(ticket.id, replyText.trim(), true);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  const handleSaveInternalNote = async (e) => {
    e.preventDefault();
    if (!internalNoteText.trim()) return;

    setIsNoteAdding(true);
    try {
      await onAddInternalNote(ticket.id, internalNoteText.trim());
      setInternalNoteText('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsNoteAdding(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {}
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/80 dark:bg-zinc-800/60">
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-black text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/70 px-3 py-1 rounded-xl border border-indigo-200/60 dark:border-indigo-900/40">
              {ticket.ticketNumber}
            </span>
            <div>
              <h2 className="text-base font-extrabold text-zinc-900 dark:text-zinc-100 line-clamp-1">
                {ticket.subject}
              </h2>
              <p className="text-xs text-zinc-400">
                Author: <span className="font-semibold text-zinc-700 dark:text-zinc-300">{ticket.authorName}</span> ({ticket.authorEmail})
              </p>
            </div>
          </div>

          <button
            id="btn-close-ticket-detail"
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm">
          {}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {}
            <div className="p-4 rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-gradient-to-br from-indigo-50/70 to-white dark:from-indigo-950/30 dark:to-zinc-900 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SparklesIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span className="text-xs font-black text-indigo-900 dark:text-indigo-200 uppercase tracking-wider">
                    AI Auto-Classification
                  </span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                  {ticket.categoryOverridden ? 'Admin Overridden' : 'AI Verified'}
                </span>
              </div>

              <div>
                <span className="text-xs text-zinc-500 block mb-1">Current Category (Overrideable):</span>
                <select
                  value={ticket.category}
                  disabled={isUpdatingMeta}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-bold text-zinc-800 dark:text-zinc-100 focus:ring-2 focus:ring-indigo-500 shadow-xs outline-none"
                >
                  {TICKET_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat} {cat === ticket.aiClassifiedCategory ? '(AI Pick)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <p className="text-[11px] text-zinc-500">
                Original AI Pick: <span className="font-semibold text-zinc-700 dark:text-zinc-300">{ticket.aiClassifiedCategory}</span>
              </p>
            </div>

            {}
            <div className="p-4 rounded-2xl border border-amber-200/80 dark:border-amber-900/60 bg-gradient-to-br from-amber-50/70 to-white dark:from-amber-950/30 dark:to-zinc-900 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertCircleIcon className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span className="text-xs font-black text-amber-900 dark:text-amber-200 uppercase tracking-wider">
                    AI Priority Scoring
                  </span>
                </div>
                <span
                  className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                    ticket.priority === 'Critical'
                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                      : ticket.priority === 'High'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                  }`}
                >
                  {ticket.priority} Priority
                </span>
              </div>

              <div>
                <span className="text-xs text-zinc-500 block mb-1">Priority Level (Overrideable):</span>
                <select
                  value={ticket.priority}
                  disabled={isUpdatingMeta}
                  onChange={(e) => handlePriorityChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-bold text-zinc-800 dark:text-zinc-100 focus:ring-2 focus:ring-indigo-500 shadow-xs outline-none"
                >
                  {TICKET_PRIORITIES.map((pri) => (
                    <option key={pri} value={pri}>
                      {pri} {pri === ticket.aiPriority ? '(AI Score)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {ticket.priorityReason && (
                <p className="text-[11px] text-zinc-500 leading-snug">
                  <span className="font-semibold text-zinc-600 dark:text-zinc-400">AI Scoring Reason:</span>{' '}
                  {ticket.priorityReason}
                </p>
              )}
            </div>
          </div>

          {}
          <div className="p-4 bg-zinc-50/80 dark:bg-zinc-800/40 rounded-2xl border border-zinc-200/80 dark:border-zinc-800">
            <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-wider mb-2.5">
              Author & Publishing Context
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-zinc-400 text-[10px] block">Author Name</span>
                <p className="font-bold text-zinc-800 dark:text-zinc-200">{ticket.authorName}</p>
                <p className="text-[11px] text-zinc-400">{author?.phone || 'No phone recorded'}</p>
              </div>
              <div>
                <span className="text-zinc-400 text-[10px] block">Bank Account</span>
                <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {author?.bankAccountLinked ? (
                    <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircleIcon className="w-3.5 h-3.5" />
                      Linked & Verified
                    </span>
                  ) : (
                    <span className="text-rose-500">Not Linked</span>
                  )}
                </p>
              </div>
              <div>
                <span className="text-zinc-400 text-[10px] block">Book Title</span>
                <p className="font-bold text-zinc-800 dark:text-zinc-200 truncate">
                  {ticket.bookTitle || 'General Account Inquiry'}
                </p>
                {book && <p className="text-[10px] font-mono text-zinc-400">ISBN: {book.isbn}</p>}
              </div>
              <div>
                <span className="text-zinc-400 text-[10px] block">Lifetime Royalty</span>
                <p className="font-bold text-indigo-600 dark:text-indigo-400">
                  ₹{book?.totalRoyaltyEarned ? book.totalRoyaltyEarned.toLocaleString() : '0'}
                </p>
                <p className="text-[10px] text-amber-500">
                  Pending: ₹{book?.royaltyPending ? book.royaltyPending.toLocaleString() : '0'}
                </p>
              </div>
            </div>
          </div>

          {}
          <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-y border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-zinc-600 dark:text-zinc-300">Ticket Status:</span>
              <select
                value={ticket.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="px-3.5 py-2 bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-bold text-zinc-800 dark:text-zinc-200 focus:outline-none"
              >
                {TICKET_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-zinc-600 dark:text-zinc-300">Assign Operations Specialist:</span>
              <select
                value={ticket.assignedTo || 'Unassigned'}
                onChange={(e) => handleAssigneeChange(e.target.value)}
                className="px-3.5 py-2 bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-medium text-zinc-800 dark:text-zinc-200 focus:outline-none"
              >
                <option value="Unassigned">Unassigned</option>
                <option value="Vikash (Ops Lead)">Vikash (Ops Lead)</option>
                <option value="Sanjay (Finance)">Sanjay (Finance)</option>
                <option value="Neha (Quality QA)">Neha (Quality QA)</option>
                <option value="Distribution Team">Distribution Team</option>
              </select>
            </div>
          </div>

          {}
          <div className="space-y-4">
            <div className="flex border-b border-zinc-200 dark:border-zinc-800 gap-6">
              <button
                onClick={() => setActiveTab('response')}
                className={`pb-3 text-xs font-bold border-b-2 flex items-center gap-2 transition ${
                  activeTab === 'response'
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-zinc-400 hover:text-zinc-600'
                }`}
              >
                <SparklesIcon className="w-4 h-4" />
                <span>AI Drafted Response & Reply</span>
              </button>

              <button
                onClick={() => setActiveTab('notes')}
                className={`pb-3 text-xs font-bold border-b-2 flex items-center gap-2 transition ${
                  activeTab === 'notes'
                    ? 'border-amber-600 text-amber-600 dark:text-amber-400'
                    : 'border-transparent text-zinc-400 hover:text-zinc-600'
                }`}
              >
                <ShieldCheckIcon className="w-4 h-4" />
                <span>Internal Notes ({ticket.internalNotes ? ticket.internalNotes.length : 0})</span>
                <span className="text-[10px] bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-2 py-0.5 rounded-full">
                  Staff Only
                </span>
              </button>
            </div>

            {}
            {activeTab === 'response' && (
              <div className="space-y-4">
                {}
                <div className="bg-gradient-to-r from-indigo-50/90 to-violet-50/70 dark:from-indigo-950/40 dark:to-zinc-900 border border-indigo-200 dark:border-indigo-900 rounded-2xl p-4 space-y-2">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <SparklesIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200">
                        Active Knowledge Base Rule ({ticket.category}):
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRegenerateDraft}
                      className="flex items-center gap-1.5 px-3 py-1 bg-white dark:bg-zinc-800 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-300 rounded-xl text-xs font-bold hover:bg-indigo-50 transition shrink-0 shadow-2xs"
                    >
                      <RefreshCwIcon className="w-3.5 h-3.5" />
                      <span>Regenerate Draft</span>
                    </button>
                  </div>
                  <p className="text-xs text-indigo-900 dark:text-indigo-300 leading-relaxed font-medium">
                    {getKnowledgeBaseSummary(ticket.category)}
                  </p>
                </div>

                <form onSubmit={handleSendReply} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Author Reply (Dispatches directly to Author Portal in real-time)
                    </label>
                    <textarea
                      rows={8}
                      required
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="w-full p-4 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs font-mono text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed shadow-xs"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 text-xs font-bold text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSending || !replyText.trim()}
                      className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/25 transition disabled:opacity-50"
                    >
                      <SendIcon className="w-3.5 h-3.5" />
                      <span>{isSending ? 'Sending to Author...' : 'Dispatch Response to Author'}</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {}
            {activeTab === 'notes' && (
              <div className="space-y-4">
                <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-2xl text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2.5">
                  <ShieldCheckIcon className="w-4 h-4 shrink-0 text-amber-600" />
                  <span>
                    Internal staff notes are strictly private to the BookLeaf operations team and are <strong>never</strong> shown on the author portal.
                  </span>
                </div>

                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {ticket.internalNotes && ticket.internalNotes.length > 0 ? (
                    ticket.internalNotes.map((n) => (
                      <div
                        key={n.id}
                        className="p-3.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs space-y-1"
                      >
                        <div className="flex justify-between items-center text-zinc-400 text-[10px]">
                          <span className="font-bold text-zinc-700 dark:text-zinc-300">
                            {n.adminName}
                          </span>
                          <span>{new Date(n.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed font-mono">
                          {n.note}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-zinc-400 italic py-2">
                      No internal notes logged on this ticket yet.
                    </p>
                  )}
                </div>

                <form onSubmit={handleSaveInternalNote} className="pt-2 border-t border-zinc-200 dark:border-zinc-800 flex gap-2.5">
                  <input
                    type="text"
                    required
                    placeholder="Add an internal note (e.g. escalated to Repro India / vendor central)..."
                    value={internalNoteText}
                    onChange={(e) => setInternalNoteText(e.target.value)}
                    className="flex-1 px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
                  />
                  <button
                    type="submit"
                    disabled={isNoteAdding || !internalNoteText.trim()}
                    className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition disabled:opacity-50 shadow-xs"
                  >
                    Add Note
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
