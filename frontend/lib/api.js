import { classifyTicketWithAI } from './aiClassifier.js';

const getBaseUrl = () => {
  if (process.env.NEXT_PUBLIC_API_URL) return process.env.NEXT_PUBLIC_API_URL;
  if (typeof window !== 'undefined') {
    return '/api';
  }
  return 'http://127.0.0.1:5000/api';
};

export const api = {
  async checkBackendStatus() {
    const baseUrl = getBaseUrl();
    try {
      const res = await fetch(`${baseUrl}/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(2000),
      });
      const data = await res.json();
      return { connected: res.ok, database: data.database, url: baseUrl };
    } catch {
      return { connected: false, database: 'Offline', url: baseUrl };
    }
  },

  async getAuthors() {
    try {
      const res = await fetch(`${getBaseUrl()}/authors`, {
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          return data.map((a) => ({
            ...a,
            id: a.id || a.authorId,
          }));
        }
      }
    } catch (err) {
      console.error('Failed to fetch authors from API:', err);
    }
    return [];
  },

  async getBooks(authorId) {
    try {
      const baseUrl = getBaseUrl();
      const url = authorId ? `${baseUrl}/books?authorId=${authorId}` : `${baseUrl}/books`;
      const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          return data.map((b) => ({
            ...b,
            id: b.id || b.bookId,
            authorId: b.authorId,
          }));
        }
      }
    } catch (err) {
      console.error('Failed to fetch books from API:', err);
    }
    return [];
  },

  async getTickets(authorId) {
    try {
      const baseUrl = getBaseUrl();
      const url = authorId ? `${baseUrl}/tickets?authorId=${authorId}` : `${baseUrl}/tickets`;
      const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          return data.map((t) => ({
            ...t,
            id: t.id || t._id || t.ticketNumber,
          }));
        }
      }
    } catch (err) {
      console.error('Failed to fetch tickets from API:', err);
    }
    return [];
  },

  async classifyTicket({ subject, description, authorName, bookTitle }) {
    try {
      const res = await fetch(`${getBaseUrl()}/ai/classify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, description, authorName, bookTitle }),
        signal: AbortSignal.timeout(6000),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Backend AI classify request failed, falling back to client KB:', err.message);
    }
    return classifyTicketWithAI(subject, description, authorName, bookTitle);
  },

  async createTicket(payload) {
    let aiResult;
    try {
      aiResult = await this.classifyTicket({
        subject: payload.subject,
        description: payload.description,
        authorName: payload.authorName,
        bookTitle: payload.bookTitle,
      });
    } catch {
      aiResult = classifyTicketWithAI(
        payload.subject,
        payload.description,
        payload.authorName,
        payload.bookTitle
      );
    }

    const ticketBody = {
      authorId: payload.authorId,
      authorName: payload.authorName,
      authorEmail: payload.authorEmail,
      bookId: payload.bookId,
      bookTitle: payload.bookTitle,
      subject: payload.subject,
      description: payload.description,
      category: aiResult.category,
      priority: aiResult.priority,
      aiDraftResponse: aiResult.draftResponse,
      priorityReason: aiResult.priorityReason,
      attachmentName: payload.attachmentName,
    };

    const res = await fetch(`${getBaseUrl()}/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ticketBody),
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      throw new Error(`Failed to create ticket: ${res.statusText}`);
    }

    const saved = await res.json();
    return {
      ...saved,
      id: saved.id || saved._id || saved.ticketNumber,
      aiDraftResponse: saved.aiDraftResponse || aiResult.draftResponse,
      priorityReason: saved.priorityReason || aiResult.priorityReason,
    };
  },

  async updateTicket(ticketId, updates) {
    const res = await fetch(`${getBaseUrl()}/tickets/${ticketId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      throw new Error(`Failed to update ticket: ${res.statusText}`);
    }

    const updated = await res.json();
    return {
      ...updated,
      id: updated.id || updated._id || updated.ticketNumber,
    };
  },

  async sendMessage(ticketId, sender, messageText, isAiGenerated) {
    const payload = {
      senderId: sender.id,
      senderName: sender.name,
      senderRole: sender.role,
      message: messageText,
      isAiGenerated,
    };

    const res = await fetch(`${getBaseUrl()}/tickets/${ticketId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      throw new Error(`Failed to send message: ${res.statusText}`);
    }

    const updated = await res.json();
    return {
      ...updated,
      id: updated.id || updated._id || updated.ticketNumber,
    };
  },

  async addInternalNote(ticketId, admin, noteText) {
    const payload = {
      adminId: admin.id,
      adminName: admin.name,
      note: noteText,
    };

    const res = await fetch(`${getBaseUrl()}/tickets/${ticketId}/internal-notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      throw new Error(`Failed to add internal note: ${res.statusText}`);
    }

    const updated = await res.json();
    return {
      ...updated,
      id: updated.id || updated._id || updated.ticketNumber,
    };
  },

  async resetSampleData() {
    const res = await fetch(`${getBaseUrl()}/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      throw new Error('Failed to reset backend data');
    }

    return await res.json();
  },
};
