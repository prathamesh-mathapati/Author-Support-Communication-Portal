'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { XIcon, PaperclipIcon, TicketIcon, ShieldCheckIcon, SendIcon, AlertCircleIcon, CheckIcon } from '../Icons.js';
import { classifyTicketWithAI } from '../../lib/aiClassifier.js';

export default function SubmitTicketModal({
  isOpen,
  onClose,
  author,
  books,
  preselectedBookId,
  onSubmit,
}) {
  const [selectedBookId, setSelectedBookId] = useState(preselectedBookId || 'general');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [attachmentName, setAttachmentName] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (preselectedBookId) {
      setSelectedBookId(preselectedBookId);
    }
  }, [preselectedBookId]);

  const aiPreview = useMemo(() => {
    if (!subject.trim() && !description.trim()) return null;
    const chosenBook = books.find((b) => b.id === selectedBookId);
    const result = classifyTicketWithAI(
      subject,
      description,
      author?.name,
      chosenBook?.title
    );
    return {
      category: result.category,
      priority: result.priority,
      reason: result.priorityReason,
    };
  }, [subject, description, selectedBookId, books, author]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;

    setIsSubmitting(true);
    const chosenBook = books.find((b) => b.id === selectedBookId);

    try {
      await onSubmit({
        bookId: selectedBookId === 'general' ? undefined : selectedBookId,
        bookTitle: chosenBook?.title,
        subject: subject.trim(),
        description: description.trim(),
        attachmentName: attachmentName || undefined,
      });
      
      setSubject('');
      setDescription('');
      setAttachmentName(null);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setAttachmentName(e.target.files[0].name);
    }
  };

  const presets = [
    {
      label: 'Delayed Royalty (4 Months)',
      subject: 'Royalty payout delayed past quarterly cycle',
      desc: 'I published my book 4 months ago and still haven’t received any royalty. What’s going on?',
    },
    {
      label: 'ISBN Mismatch on Amazon',
      subject: 'ISBN on Amazon does not match printed author copy',
      desc: 'My book is showing a different ISBN on Amazon than what is printed on the physical copy. Readers are reporting catalog confusion.',
    },
    {
      label: 'Defective Print Copies',
      subject: 'Received author copies with misprints and binding defect',
      desc: 'I received my author copies and the print quality is terrible. The images are blurry and pages are misaligned. Need an urgent reprint.',
    },
    {
      label: 'Amazon Unavailable',
      subject: 'Book marked as "Currently Unavailable" on Amazon',
      desc: 'My book is published but it is showing as "Currently Unavailable" on Amazon India. Can you re-sync inventory?',
    },
    {
      label: 'Typesetting Status Delay',
      subject: 'Manuscript in typesetting stage for over 3 weeks',
      desc: 'It has been 3 weeks and my book is still in typesetting. When will it be done?',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {}
        <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/80 dark:bg-zinc-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/25 shrink-0">
              <TicketIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-zinc-900 dark:text-zinc-100">
                Submit Author Support Query
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Direct dispatch to BookLeaf Publishing Operations
              </p>
            </div>
          </div>
          <button
            id="btn-close-ticket-modal"
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {}
        <div className="px-6 py-3 bg-gradient-to-r from-indigo-50/70 to-blue-50/50 dark:from-indigo-950/40 dark:to-zinc-900 border-b border-indigo-100 dark:border-indigo-900/40">
          <span className="text-[11px] font-bold text-indigo-900 dark:text-indigo-300 block mb-2">
            Quick Test Presets (Official Assignment Scenarios):
          </span>
          <div className="flex flex-wrap gap-1.5">
            {presets.map((p, idx) => (
              <button
                key={idx}
                id={`preset-${idx}`}
                type="button"
                onClick={() => {
                  setSubject(p.subject);
                  setDescription(p.desc);
                }}
                className="text-[11px] font-semibold bg-white dark:bg-zinc-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 px-3 py-1.5 rounded-xl border border-indigo-200/80 dark:border-indigo-800/60 transition shadow-2xs hover:scale-[1.02]"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {}
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Select Book / Subject Area
            </label>
            <select
              value={selectedBookId}
              onChange={(e) => setSelectedBookId(e.target.value)}
              className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs"
            >
              <option value="general">General / Account Level / Royalty Query</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} (ISBN: {b.isbn}) - [{b.status}]
                </option>
              ))}
            </select>
          </div>

          {}
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Subject Line *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Royalty payout inquiry for Q3 cycle"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs font-medium text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs"
            />
          </div>

          {}
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Detailed Description *
            </label>
            <textarea
              required
              rows={4}
              placeholder="Describe your issue with specific details (e.g. copies, platform, error observed)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-4 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xs font-medium text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed shadow-2xs"
            />
          </div>

          {}
          {aiPreview && (
            <div className="p-3.5 bg-gradient-to-r from-indigo-50/90 to-purple-50/80 dark:from-indigo-950/40 dark:to-purple-950/30 rounded-2xl border border-indigo-200/80 dark:border-indigo-800/60 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                  <ShieldCheckIcon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  Automated Triage Preview
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-200/60 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200">
                  {aiPreview.priority} Priority
                </span>
              </div>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-300">
                Detected Category: <strong className="text-indigo-700 dark:text-indigo-300">{aiPreview.category}</strong>. {aiPreview.reason}
              </p>
            </div>
          )}

          {}
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Optional File Attachment
            </label>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-xl text-xs font-bold transition border border-zinc-200 dark:border-zinc-700 shadow-2xs">
                <PaperclipIcon className="w-4 h-4 text-zinc-500" />
                <span>{attachmentName ? 'Replace File' : 'Attach File'}</span>
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/*,.pdf,.doc,.docx"
                />
              </label>

              {attachmentName && (
                <div className="flex items-center gap-2 bg-zinc-50 dark:bg-zinc-800 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs">
                  <span className="text-zinc-600 dark:text-zinc-300 truncate max-w-xs font-mono">
                    {attachmentName}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAttachmentName(null)}
                    className="text-zinc-400 hover:text-rose-500"
                  >
                    <XIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
            <p className="text-[10px] text-zinc-400 mt-1">
              Photos of misprints, binding defects, or royalty bank statement screenshots (PNG, JPG, PDF up to 10MB).
            </p>
          </div>

          {}
          <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !subject.trim() || !description.trim()}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/25 disabled:opacity-50 transition"
            >
              <SendIcon className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Submitting Ticket...' : 'Dispatch Ticket to Support'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
