const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name:    { type: String, required: true },
    rating:  { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'اسم المنتج مطلوب'],
      trim: true,
    },
    brand: {
      type: String,
      required: [true, 'البراند مطلوب'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    price: {
      type: Number,
      required: [true, 'السعر مطلوب'],
      min: [0, 'السعر لا يمكن أن يكون سالباً'],
    },
    discountPrice: {
      type: Number,
      default: 0,
    },
    discountPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    images: {
      type: [String],
      default: [],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'القسم مطلوب'],
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    isNewArrival: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    reviews: [reviewSchema],
    rating: {
      type: Number,
      default: 0,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// ─── حساب السعر بعد الخصم تلقائياً ────────────────────────
productSchema.pre('save', function (next) {
  if (this.discountPercent > 0) {
    this.discountPrice = parseFloat(
      (this.price - (this.price * this.discountPercent) / 100).toFixed(2)
    );
  } else {
    this.discountPrice = 0;
  }
  next();
});

// ─── تحديث التقييم عند إضافة review ──────────────────────
productSchema.methods.updateRating = function () {
  if (this.reviews.length === 0) {
    this.rating = 0;
    this.numReviews = 0;
  } else {
    this.numReviews = this.reviews.length;
    this.rating = parseFloat(
      (this.reviews.reduce((acc, r) => acc + r.rating, 0) / this.reviews.length).toFixed(1)
    );
  }
};

module.exports = mongoose.model('Product', productSchema);