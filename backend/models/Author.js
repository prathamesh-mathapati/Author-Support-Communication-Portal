const mongoose = require('mongoose');

const authorSchema = new mongoose.Schema(
  {
    authorId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      default: '',
    },
    city: {
      type: String,
      default: 'India',
    },
    joinedDate: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

authorSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret.authorId || ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Author', authorSchema);
