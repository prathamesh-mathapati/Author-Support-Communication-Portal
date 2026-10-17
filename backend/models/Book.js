const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    bookId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    authorId: {
      type: String,
      required: true,
      index: true,
    },
    authorName: {
      type: String,
      default: '',
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    isbn: {
      type: String,
      default: '',
      trim: true,
    },
    genre: {
      type: String,
      default: 'General',
    },
    publicationDate: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      default: 'Published & Live',
    },
    mrp: {
      type: Number,
      default: 0,
    },
    printingCost: {
      type: Number,
      default: 0,
    },
    authorRoyaltyPerCopy: {
      type: Number,
      default: 0,
    },
    totalCopiesSold: {
      type: Number,
      default: 0,
    },
    totalRoyaltyEarned: {
      type: Number,
      default: 0,
    },
    royaltyPaid: {
      type: Number,
      default: 0,
    },
    royaltyPending: {
      type: Number,
      default: 0,
    },
    lastRoyaltyPayoutDate: {
      type: String,
      default: null,
    },
    printPartner: {
      type: String,
      default: 'In-House',
    },
    availableOn: {
      type: [String],
      default: ['BookLeaf Store'],
    },
    format: {
      type: String,
      default: 'Paperback',
    },
    productionStage: {
      type: String,
      default: 'Published',
    },
  },
  {
    timestamps: true,
  }
);

bookSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret.bookId || ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Book', bookSchema);
