const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // ملاحظة: useNewUrlParser و useUnifiedTopology أصبحا افتراضيين
    // ولم يعودا مطلوبين اعتباراً من Mongoose 6+، وإبقاؤهما بـ Mongoose 8
    // يصدر تحذير deprecation فقط دون فائدة فعلية.
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;