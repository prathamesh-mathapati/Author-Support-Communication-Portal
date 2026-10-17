'use client';

import React, { useState, useEffect, useCallback } from 'react';
import DashboardSidebar from '../components/DashboardSidebar.js';
import DashboardHeader from '../components/DashboardHeader.js';
import AuthorDashboard from '../components/AuthorPortal/AuthorDashboard.js';
import AdminDashboard from '../components/AdminPortal/AdminDashboard.js';
import RoyaltyCalculatorModal from '../components/AuthorPortal/RoyaltyCalculatorModal.js';
import SubmitTicketModal from '../components/AuthorPortal/SubmitTicketModal.js';
import LoginPage from '../components/LoginPage.js';
import { api } from '../lib/api.js';
import { CheckCircleIcon, AlertCircleIcon, RefreshCwIcon } from '../components/Icons.js';

export default function Home() {
  const [currentRole, setCurrentRole] = useState('author');
  const [activeAuthorView, setActiveAuthorView] = useState('overview');
  const [activeAdminView, setActiveAdminView] = useState('all');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [authors, setAuthors] = useState([]);
  const [selectedAuthor, setSelectedAuthor] = useState(null);
  const [books, setBooks] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [backendConnected, setBackendConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);

  const [isRoyaltyCalcOpen, setIsRoyaltyCalcOpen] = useState(false);
  const [isSubmitTicketOpen, setIsSubmitTicketOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const [mounted, setMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      const isDark =
        document.documentElement.classList.contains('dark') ||
        (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches) ||
        localStorage.theme === 'dark';
      setIsDarkMode(isDark);
      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }

      try {
        const savedAuth = localStorage.getItem('bookleaf_auth');
        if (savedAuth) {
          const parsed = JSON.parse(savedAuth);
          if (parsed && parsed.role) {
            setIsAuthenticated(true);
            setCurrentUser(parsed.user);
            setCurrentRole(parsed.role);
            if (parsed.author) {
              setSelectedAuthor(parsed.author);
            }
          }
        }
      } catch {
        // ignore
      }
    }
  }, []);

  const toggleDarkMode = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.theme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.theme = 'light';
    }
  };

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  const syncData = useCallback(async (showFullLoader = false) => {
    if (showFullLoader) setIsLoading(true);
    try {
      const [authorsList, booksList, ticketsList, status] = await Promise.all([
        api.getAuthors(),
        api.getBooks(),
        api.getTickets(),
        api.checkBackendStatus(),
      ]);

      const validAuthors = Array.isArray(authorsList) ? authorsList : [];
      setAuthors(validAuthors);

      if (validAuthors.length > 0) {
        setSelectedAuthor((prev) => {
          if (!prev) return validAuthors[0];
          const found = validAuthors.find((a) => (a.id || a.authorId) === (prev.id || prev.authorId));
          return found || validAuthors[0];
        });
      } else {
        setSelectedAuthor(null);
      }

      setBooks(Array.isArray(booksList) ? booksList : []);
      setTickets(Array.isArray(ticketsList) ? ticketsList : []);
      setBackendConnected(Boolean(status.connected));
    } catch (err) {
      console.error('Failed to sync API data:', err);
      showToast('API communication failed. Check if server is running.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    syncData();
  }, [syncData]);

  const authorBooks = selectedAuthor
    ? books.filter((b) => b.authorId === (selectedAuthor.id || selectedAuthor.authorId))
    : [];

  const authorTickets = selectedAuthor
    ? tickets.filter((t) => t.authorId === (selectedAuthor.id || selectedAuthor.authorId))
    : [];

  const openTicketCount = authorTickets.filter(
    (t) => t.status === 'Open' || t.status === 'In Progress'
  ).length;

  const criticalTicketCount = tickets.filter(
    (t) => t.priority === 'Critical' && (t.status === 'Open' || t.status === 'In Progress')
  ).length;

  const handleSubmitTicket = async (ticketData) => {
    if (!selectedAuthor) {
      showToast('Please select an author profile first.', 'error');
      return;
    }

    try {
      setIsActionLoading(true);
      const created = await api.createTicket({
        authorId: selectedAuthor.id || selectedAuthor.authorId,
        authorName: selectedAuthor.name,
        authorEmail: selectedAuthor.email,
        bookId: ticketData.bookId,
        bookTitle: ticketData.bookTitle,
        subject: ticketData.subject,
        description: ticketData.description,
        attachmentName: ticketData.attachmentName,
      });

      setTickets((prev) => [created, ...prev]);
      showToast(`Support Ticket ${created.ticketNumber} created via API! AI classified: "${created.category}".`);
    } catch (err) {
      showToast('Failed to create ticket on server. Please try again.', 'error');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleSendAuthorMessage = async (ticketId, message) => {
    if (!selectedAuthor) return;
    try {
      setIsActionLoading(true);
      const updated = await api.sendMessage(
        ticketId,
        {
          id: selectedAuthor.id || selectedAuthor.authorId,
          name: selectedAuthor.name,
          role: 'author',
        },
        message
      );
      if (updated) {
        setTickets((prev) => prev.map((t) => (t.id === ticketId || t._id === ticketId ? updated : t)));
        showToast('Message dispatched to BookLeaf API.');
      }
    } catch (err) {
      showToast('Failed to send message to API.', 'error');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleUpdateTicketMeta = async (ticketId, updates) => {
    try {
      setIsActionLoading(true);
      const updated = await api.updateTicket(ticketId, updates);
      if (updated) {
        setTickets((prev) => prev.map((t) => (t.id === ticketId || t._id === ticketId ? updated : t)));
        showToast('Ticket properties updated via API.');
      }
    } catch (err) {
      showToast('Failed to update ticket properties.', 'error');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleSendAdminReply = async (ticketId, replyMessage, isAiDraft) => {
    try {
      setIsActionLoading(true);
      const updated = await api.sendMessage(
        ticketId,
        {
          id: 'admin-ops',
          name: 'BookLeaf Operations Desk',
          role: 'admin',
        },
        replyMessage,
        isAiDraft
      );
      if (updated) {
        setTickets((prev) => prev.map((t) => (t.id === ticketId || t._id === ticketId ? updated : t)));
        showToast('Official response dispatched to Author.');
      }
    } catch (err) {
      showToast('Failed to send response.', 'error');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleAddInternalNote = async (ticketId, noteText) => {
    try {
      setIsActionLoading(true);
      const updated = await api.addInternalNote(
        ticketId,
        {
          id: 'admin-ops',
          name: 'Operations Lead',
        },
        noteText
      );
      if (updated) {
        setTickets((prev) => prev.map((t) => (t.id === ticketId || t._id === ticketId ? updated : t)));
        showToast('Internal note saved to database.');
      }
    } catch (err) {
      showToast('Failed to save internal note.', 'error');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleResetData = async () => {
    if (confirm('Reset portal database to official initial state via API?')) {
      try {
        setIsLoading(true);
        await api.resetSampleData();
        await syncData();
        showToast('Database reset successfully via BookLeaf API.');
      } catch (err) {
        showToast('Failed to reset data on API.', 'error');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleLogin = ({ role, author, user }) => {
    setIsAuthenticated(true);
    setCurrentUser(user);
    setCurrentRole(role);
    if (role === 'author' && author) {
      setSelectedAuthor(author);
      setActiveAuthorView('overview');
    } else {
      setActiveAdminView('all');
    }
    try {
      localStorage.setItem('bookleaf_auth', JSON.stringify({ role, author, user }));
    } catch {
      // ignore
    }
    showToast(`Signed in as ${user?.name || (role === 'admin' ? 'Operations Lead' : 'Author')}.`);
  };

  const handleSignOut = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    try {
      localStorage.removeItem('bookleaf_auth');
    } catch {
      // ignore
    }
    showToast('Signed out of BookLeaf Portal.');
  };

  const currentView = currentRole === 'author' ? activeAuthorView : activeAdminView;
  const setCurrentView = (v) => {
    if (currentRole === 'author') {
      setActiveAuthorView(v);
    } else {
      setActiveAdminView(v);
    }
  };

  if (!isAuthenticated && mounted) {
    return <LoginPage authors={authors} onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950 font-sans text-zinc-900 dark:text-zinc-100 selection:bg-indigo-500 selection:text-white transition-colors duration-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce transition-all">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold ${
              toastMessage.type === 'error'
                ? 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:border-rose-800'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800'
            }`}
          >
            {toastMessage.type === 'error' ? (
              <AlertCircleIcon className="w-4 h-4 text-rose-600" />
            ) : (
              <CheckCircleIcon className="w-4 h-4 text-emerald-600" />
            )}
            <span>{toastMessage.message}</span>
          </div>
        </div>
      )}

      {/* Global Mutation Action Spinner Bar */}
      {isActionLoading && (
        <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-indigo-100 dark:bg-indigo-950 overflow-hidden">
          <div className="h-full bg-indigo-600 animate-pulse w-full" />
        </div>
      )}

      <DashboardSidebar
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        activeView={currentView}
        onViewChange={setCurrentView}
        authors={authors}
        selectedAuthor={selectedAuthor}
        onAuthorChange={setSelectedAuthor}
        backendConnected={backendConnected}
        onResetData={handleResetData}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        isOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        openTicketCount={openTicketCount}
        criticalTicketCount={criticalTicketCount}
        totalTicketCount={tickets.length}
        booksCount={authorBooks.length}
        onOpenRoyaltyCalc={() => setIsRoyaltyCalcOpen(true)}
        onSignOut={handleSignOut}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden md:pl-72">
        <DashboardHeader
          currentRole={currentRole}
          activeView={currentView}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          onOpenRaiseTicket={() => setIsSubmitTicketOpen(true)}
          onOpenRoyaltyCalc={() => setIsRoyaltyCalcOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-ambient-mesh">
          {currentRole === 'author' ? (
            selectedAuthor ? (
              <AuthorDashboard
                author={selectedAuthor}
                books={authorBooks}
                tickets={authorTickets}
                activeView={activeAuthorView}
                onViewChange={setActiveAuthorView}
                onRefreshTickets={() => syncData()}
                onSubmitTicket={handleSubmitTicket}
                onSendAuthorMessage={handleSendAuthorMessage}
                isCalculatorOpen={isRoyaltyCalcOpen}
                setIsCalculatorOpen={setIsRoyaltyCalcOpen}
                isSubmitModalOpen={isSubmitTicketOpen}
                setIsSubmitModalOpen={setIsSubmitTicketOpen}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 mb-3">
                  <RefreshCwIcon className="w-6 h-6 animate-spin" />
                </div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">No Author Profile Selected</h3>
                <p className="text-xs text-zinc-500 mt-1 max-w-sm">
                  Connecting to BookLeaf API to load author catalog.
                </p>
                <button
                  onClick={() => syncData(true)}
                  className="mt-4 px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl hover:bg-indigo-700 transition"
                >
                  Reload from API
                </button>
              </div>
            )
          ) : (
            <AdminDashboard
              tickets={tickets}
              authors={authors}
              books={books}
              activeView={activeAdminView}
              onUpdateTicket={handleUpdateTicketMeta}
              onSendAdminReply={handleSendAdminReply}
              onAddInternalNote={handleAddInternalNote}
            />
          )}
        </main>
      </div>


      <RoyaltyCalculatorModal
        isOpen={isRoyaltyCalcOpen}
        onClose={() => setIsRoyaltyCalcOpen(false)}
      />

      <SubmitTicketModal
        isOpen={isSubmitTicketOpen}
        onClose={() => setIsSubmitTicketOpen(false)}
        author={selectedAuthor}
        books={authorBooks}
        onSubmit={handleSubmitTicket}
      />
    </div>
  );
}
