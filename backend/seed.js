const mongoose = require('mongoose');
require('dotenv').config();

const Author = require('./models/Author');
const Book = require('./models/Book');
const Ticket = require('./models/Ticket');
const rawSampleData = require('../bookleaf_sample_data.json');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bookleaf_portal';

function parseSampleData() {
  const parsedAuthors = [];
  const parsedBooks = [];

  (rawSampleData.authors || []).forEach((author) => {
    
    parsedAuthors.push({
      id: author.author_id,
      authorId: author.author_id,
      name: author.name,
      email: author.email,
      phone: author.phone || '',
      city: author.city || 'India',
      joinedDate: author.joined_date || '',
    });

    (author.books || []).forEach((b) => {
      parsedBooks.push({
        id: b.book_id,
        bookId: b.book_id,
        authorId: author.author_id,
        authorName: author.name,
        title: b.title,
        isbn: b.isbn || 'Pending ISBN',
        genre: b.genre || 'General',
        publicationDate: b.publication_date,
        status: b.status || 'Published & Live',
        mrp: b.mrp || 0,
        authorRoyaltyPerCopy: b.author_royalty_per_copy || 0,
        totalCopiesSold: b.total_copies_sold || 0,
        totalRoyaltyEarned: b.total_royalty_earned || 0,
        royaltyPaid: b.royalty_paid || 0,
        royaltyPending: b.royalty_pending || 0,
        lastRoyaltyPayoutDate: b.last_royalty_payout_date || null,
        printPartner: b.print_partner || 'In-House',
        availableOn: b.available_on || ['BookLeaf Store'],
        format: 'Paperback',
        productionStage: (b.status || '').includes('Production') ? 'Typesetting' : 'Published',
      });
    });
  });

  const sampleTickets = [
    {
      ticketNumber: 'TKT-001',
      authorId: 'AUTH002',
      authorName: 'Rohit Kapoor',
      authorEmail: 'rohit.kapoor@email.com',
      bookId: 'BK003',
      bookTitle: 'Echoes of the Valley',
      subject: 'Print Quality Issue: Blurry cover and misaligned margins',
      description: 'I received my author copies yesterday. The cover image looks pixelated and pages 40-55 have trimmed text.',
      category: 'Printing & Quality',
      priority: 'High',
      status: 'In Progress',
      slaStatus: 'Within SLA',
      createdAt: new Date(Date.now() - 24 * 3600 * 1000),
      messages: [
        {
          senderId: 'AUTH002',
          senderName: 'Rohit Kapoor',
          senderRole: 'author',
          message: 'I received my author copies yesterday. The cover image looks pixelated and pages 40-55 have trimmed text.',
          timestamp: new Date(Date.now() - 24 * 3600 * 1000),
        },
        {
          senderId: 'admin-ops',
          senderName: 'Operations Lead',
          senderRole: 'admin',
          message: 'Dear Rohit, we sincerely apologise for this issue. Could you share photos of the misprinted pages? Once verified, we will arrange a complimentary reprint within 5–7 business days.',
          timestamp: new Date(Date.now() - 18 * 3600 * 1000),
          isAiGenerated: true,
        },
      ],
      internalNotes: [
        {
          adminId: 'admin-ops',
          adminName: 'Operations Lead',
          note: 'Escalated to Repro India printing partner. Awaiting photo proof from author.',
          timestamp: new Date(Date.now() - 18 * 3600 * 1000),
        },
      ],
    },
    {
      ticketNumber: 'TKT-002',
      authorId: 'AUTH004',
      authorName: 'Vikram Mehta',
      authorEmail: 'vikram.mehta@email.com',
      bookId: 'BK006',
      bookTitle: 'The Monsoon Bride',
      subject: 'Critical: ISBN mismatch on Amazon listing',
      description: 'Amazon product page displays ISBN 978-93-5XXXX-99-9, but my physical copy and copyright page has 978-93-5XXXX-06-6.',
      category: 'ISBN & Metadata Issues',
      priority: 'Critical',
      status: 'Open',
      slaStatus: 'Within SLA',
      createdAt: new Date(Date.now() - 5 * 3600 * 1000),
      messages: [
        {
          senderId: 'AUTH004',
          senderName: 'Vikram Mehta',
          senderRole: 'author',
          message: 'Amazon product page displays ISBN 978-93-5XXXX-99-9, but my physical copy and copyright page has 978-93-5XXXX-06-6.',
          timestamp: new Date(Date.now() - 5 * 3600 * 1000),
        },
      ],
      internalNotes: [],
    },
    {
      ticketNumber: 'TKT-003',
      authorId: 'AUTH005',
      authorName: 'Ananya Roy',
      authorEmail: 'ananya.roy@email.com',
      bookId: 'BK007',
      bookTitle: 'Stitched with Silence',
      subject: 'Royalty Payout 4 Months Overdue',
      description: 'Published 4 months ago with over 200 copies sold. Still have not received royalty transfer to my bank account.',
      category: 'Royalty & Payments',
      priority: 'Critical',
      status: 'Open',
      slaStatus: 'Action Required',
      createdAt: new Date(Date.now() - 48 * 3600 * 1000),
      messages: [
        {
          senderId: 'AUTH005',
          senderName: 'Ananya Roy',
          senderRole: 'author',
          message: 'Published 4 months ago with over 200 copies sold. Still have not received royalty transfer to my bank account.',
          timestamp: new Date(Date.now() - 48 * 3600 * 1000),
        },
      ],
      internalNotes: [
        {
          adminId: 'finance-lead',
          adminName: 'Finance Desk',
          note: 'Q3 statement generated; bank account IFSC verification pending with author bank.',
          timestamp: new Date(Date.now() - 40 * 3600 * 1000),
        },
      ],
    },
  ];

  return { parsedAuthors, parsedBooks, sampleTickets };
}

async function seedDatabase() {
  const { parsedAuthors, parsedBooks, sampleTickets } = parseSampleData();

  console.log('Seeding MongoDB Database...');
  
  await Author.deleteMany({});
  await Book.deleteMany({});
  await Ticket.deleteMany({});

  const insertedAuthors = await Author.insertMany(parsedAuthors);
  const insertedBooks = await Book.insertMany(parsedBooks);
  const insertedTickets = await Ticket.insertMany(sampleTickets);

  console.log(`MongoDB Seeded Successfully!`);
  console.log(`   - Authors inserted: ${insertedAuthors.length}`);
  console.log(`   - Books inserted:   ${insertedBooks.length}`);
  console.log(`   - Tickets inserted: ${insertedTickets.length}`);
  
  return {
    authorsCount: insertedAuthors.length,
    booksCount: insertedBooks.length,
    ticketsCount: insertedTickets.length,
  };
}

if (require.main === module) {
  mongoose
    .connect(MONGODB_URI)
    .then(async () => {
      console.log(`Connected to MongoDB at ${MONGODB_URI}`);
      await seedDatabase();
      process.exit(0);
    })
    .catch((err) => {
      console.error('❌ Failed to connect to MongoDB for seeding:', err.message);
      process.exit(1);
    });
}

module.exports = { seedDatabase, parseSampleData };
