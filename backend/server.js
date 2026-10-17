const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const Author = require('./models/Author');
const Book = require('./models/Book');
const Ticket = require('./models/Ticket');
const { seedDatabase, parseSampleData } = require('./seed');
const { classifyAndDraftTicket } = require('./services/aiService');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bookleaf_portal';

let isMongoConnected = false;

mongoose.set('bufferCommands', false);

const isConnected = () => isMongoConnected && mongoose.connection.readyState === 1;

let fallbackData = parseSampleData();

app.use(cors());
app.use(express.json());

mongoose
  .connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 2000,
  })
  .then(async () => {
    isMongoConnected = true;
    console.log(`[MongoDB] Connected successfully to ${MONGODB_URI}`);

    const authorCount = await Author.countDocuments();
    if (authorCount === 0) {
      console.log('[MongoDB] Database is empty. Auto-seeding initial BookLeaf sample data...');
      await seedDatabase();
    }
  })
  .catch((err) => {
    isMongoConnected = false;
    console.warn(`[MongoDB] Local MongoDB connection skipped (${err.message}).`);
    console.log(`[Fallback] Running with in-memory sample dataset (10 authors, 18 books).`);
  });

app.get('/api/health', async (req, res) => {
  res.json({
    status: 'ok',
    service: 'BookLeaf Publishing Support API',
    database: isConnected() ? 'MongoDB Connected' : 'In-Memory Fallback Mode',
    aiEngine: process.env.OPENAI_API_KEY ? 'OpenAI Live' : 'BookLeaf Knowledge Engine',
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/ai/classify', async (req, res) => {
  try {
    const { subject, description, authorName, bookTitle } = req.body;
    if (!subject && !description) {
      return res.status(400).json({ error: 'subject or description is required for classification' });
    }
    const result = await classifyAndDraftTicket({
      subject,
      description,
      authorName,
      bookTitle,
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'AI classification failed', details: err.message });
  }
});

app.get('/api/authors', async (req, res) => {
  try {
    if (isConnected()) {
      const authors = await Author.find({});
      return res.json(authors);
    }
    res.json(fallbackData.parsedAuthors);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch authors', details: err.message });
  }
});

app.get('/api/books', async (req, res) => {
  try {
    const { authorId } = req.query;

    if (isConnected()) {
      const filter = authorId ? { authorId } : {};
      const books = await Book.find(filter);
      return res.json(books);
    }

    if (authorId) {
      return res.json(fallbackData.parsedBooks.filter((b) => b.authorId === authorId));
    }
    res.json(fallbackData.parsedBooks);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch books', details: err.message });
  }
});

app.get('/api/tickets', async (req, res) => {
  try {
    const { authorId } = req.query;

    if (isConnected()) {
      const filter = authorId ? { authorId } : {};
      const tickets = await Ticket.find(filter).sort({ createdAt: -1 });
      return res.json(tickets);
    }

    if (authorId) {
      return res.json(fallbackData.sampleTickets.filter((t) => t.authorId === authorId));
    }
    res.json(fallbackData.sampleTickets);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tickets', details: err.message });
  }
});

app.post('/api/tickets', async (req, res) => {
  try {
    const {
      authorId,
      authorName,
      authorEmail,
      bookId,
      bookTitle,
      subject,
      description,
      category = 'General Inquiry',
      priority = 'Medium',
      aiDraftResponse = null,
      priorityReason = null,
      attachmentName = null,
    } = req.body;

    if (!authorId || !subject || !description) {
      return res.status(400).json({ error: 'authorId, subject, and description are required' });
    }

    const ticketNumber = `TKT-${String(Date.now()).slice(-4)}`;

    const initialMessage = {
      senderId: authorId,
      senderName: authorName || 'Author',
      senderRole: 'author',
      message: description,
      timestamp: new Date(),
    };

    let finalCategory = category;
    let finalPriority = priority;
    let finalDraft = aiDraftResponse;
    let finalReason = priorityReason;

    if (!finalDraft || finalCategory === 'General Inquiry') {
      try {
        const aiProcessed = await classifyAndDraftTicket({
          subject,
          description,
          authorName,
          bookTitle,
        });
        if (aiProcessed) {
          finalCategory = aiProcessed.category;
          finalPriority = aiProcessed.priority;
          finalDraft = aiProcessed.draftResponse;
          finalReason = aiProcessed.priorityReason;
        }
      } catch (aiErr) {
        console.warn('[Ticket Creation] AI processing skipped:', aiErr.message);
      }
    }

    if (isConnected()) {
      const newTicket = await Ticket.create({
        ticketNumber,
        authorId,
        authorName,
        authorEmail,
        bookId,
        bookTitle: bookTitle || 'General / Account Level',
        subject,
        description,
        category: finalCategory,
        priority: finalPriority,
        status: 'Open',
        slaStatus: 'Within SLA',
        aiDraftResponse: finalDraft,
        priorityReason: finalReason,
        attachmentName,
        messages: [initialMessage],
        internalNotes: [],
      });
      return res.status(201).json(newTicket);
    }

    const fallbackTicket = {
      id: `tkt-${Date.now()}`,
      ticketNumber,
      authorId,
      authorName,
      authorEmail,
      bookId,
      bookTitle: bookTitle || 'General / Account Level',
      subject,
      description,
      category: finalCategory,
      priority: finalPriority,
      status: 'Open',
      slaStatus: 'Within SLA',
      aiDraftResponse: finalDraft,
      priorityReason: finalReason,
      attachmentName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [initialMessage],
      internalNotes: [],
    };
    fallbackData.sampleTickets.unshift(fallbackTicket);
    res.status(201).json(fallbackTicket);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create ticket', details: err.message });
  }
});

app.patch('/api/tickets/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (isConnected()) {
      let updated = null;
      if (mongoose.isValidObjectId(id)) {
        updated = await Ticket.findByIdAndUpdate(id, updates, { new: true });
      }
      if (!updated) {
        updated = await Ticket.findOneAndUpdate({ ticketNumber: id }, updates, { new: true });
      }
      if (!updated) {
        return res.status(404).json({ error: 'Ticket not found' });
      }
      return res.json(updated);
    }

    const index = fallbackData.sampleTickets.findIndex((t) => t.id === id || t.ticketNumber === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    fallbackData.sampleTickets[index] = {
      ...fallbackData.sampleTickets[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    res.json(fallbackData.sampleTickets[index]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update ticket', details: err.message });
  }
});

app.post('/api/tickets/:id/messages', async (req, res) => {
  try {
    const { id } = req.params;
    const { senderId, senderName, senderRole, message, isAiGenerated } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'message text is required' });
    }

    const newMessage = {
      senderId,
      senderName,
      senderRole,
      message,
      timestamp: new Date(),
      isAiGenerated: !!isAiGenerated,
    };

    if (isConnected()) {
      let ticket = null;
      if (mongoose.isValidObjectId(id)) {
        ticket = await Ticket.findById(id);
      }
      if (!ticket) {
        ticket = await Ticket.findOne({ ticketNumber: id });
      }
      if (!ticket) {
        return res.status(404).json({ error: 'Ticket not found' });
      }

      ticket.messages.push(newMessage);
      if (senderRole === 'admin' && ticket.status === 'Open') {
        ticket.status = 'In Progress';
      }
      await ticket.save();
      return res.status(201).json(ticket);
    }

    const index = fallbackData.sampleTickets.findIndex((t) => t.id === id || t.ticketNumber === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    fallbackData.sampleTickets[index].messages.push(newMessage);
    if (senderRole === 'admin' && fallbackData.sampleTickets[index].status === 'Open') {
      fallbackData.sampleTickets[index].status = 'In Progress';
    }
    res.status(201).json(fallbackData.sampleTickets[index]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to send message', details: err.message });
  }
});

app.post('/api/tickets/:id/internal-notes', async (req, res) => {
  try {
    const { id } = req.params;
    const { adminId, adminName, note } = req.body;

    if (!note) {
      return res.status(400).json({ error: 'note text is required' });
    }

    const newNote = {
      adminId,
      adminName,
      note,
      timestamp: new Date(),
    };

    if (isConnected()) {
      let ticket = null;
      if (mongoose.isValidObjectId(id)) {
        ticket = await Ticket.findById(id);
      }
      if (!ticket) {
        ticket = await Ticket.findOne({ ticketNumber: id });
      }
      if (!ticket) {
        return res.status(404).json({ error: 'Ticket not found' });
      }

      ticket.internalNotes.push(newNote);
      await ticket.save();
      return res.status(201).json(ticket);
    }

    const index = fallbackData.sampleTickets.findIndex((t) => t.id === id || t.ticketNumber === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    if (!fallbackData.sampleTickets[index].internalNotes) {
      fallbackData.sampleTickets[index].internalNotes = [];
    }
    fallbackData.sampleTickets[index].internalNotes.push(newNote);
    res.status(201).json(fallbackData.sampleTickets[index]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add internal note', details: err.message });
  }
});

const handleSeedReset = async (req, res) => {
  try {
    if (isConnected()) {
      const summary = await seedDatabase();
      return res.json({ message: 'MongoDB re-seeded successfully', summary });
    }
    fallbackData = parseSampleData();
    res.json({ message: 'In-memory data re-seeded successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to re-seed data', details: err.message });
  }
};

app.post('/api/seed', handleSeedReset);
app.post('/api/reset', handleSeedReset);

app.listen(PORT, () => {
  console.log(` BookLeaf Support API Server running on port ${PORT}`);
  console.log(` Health check: http://localhost:${PORT}/api/health`);
  console.log(` Database:     ${MONGODB_URI}`);
  console.log(` AI Engine:    ${process.env.OPENAI_API_KEY ? 'OpenAI API configured' : 'Local Knowledge Engine fallback'}`);
});