const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

const Category = require('./models/Category');
const Product = require('./models/Product');
const User = require('./models/User');

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB ✅');

    // تنظيف قاعدة البيانات القديمة تماماً
    await Category.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    console.log('Old data cleared.');

    // 1. إضافة الأقسام أولاً
    const cats = await Category.insertMany([
      { name: 'العناية بالبشرة', slug: 'skincare' },
      { name: 'المكياج', slug: 'makeup' },
      { name: 'العطور', slug: 'perfumes' },
      { name: 'العناية بالشعر', slug: 'haircare' }
    ]);
    console.log('Categories seeded.');

    // 2. إضافة المنتجات وربطها بالـ IDs الفعلي للأقسام التي أُنشئت للتو
    await Product.insertMany([
      { 
        name: 'كريم مرطب للبشرة', 
        brand: 'Nivea',     
        price: 45,  
        discountPercent: 10, 
        category: cats[0]._id, 
        stock: 20, 
        isFeatured: true,  
        isNewArrival: true,  
        images: ['https://images.unsplash.com/photo-1608248597481-496100c8c836?w=500'] 
      },
      { 
        name: 'سيروم فيتامين C',  
        brand: 'The Ordinary', 
        price: 89, 
        discountPercent: 0,  
        category: cats[0]._id, 
        stock: 15, 
        isFeatured: true,  
        isNewArrival: false, 
        images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500'] 
      },
      { 
        name: 'أحمر شفاه مات',    
        brand: 'MAC',        
        price: 65,  
        discountPercent: 20, 
        category: cats[1]._id, 
        stock: 30, 
        isFeatured: false, 
        isNewArrival: true,  
        images: ['https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=500'] 
      },
      { 
        name: 'مسكارا حجم كبير',  
        brand: 'Maybelline', 
        price: 55,  
        discountPercent: 0,  
        category: cats[1]._id, 
        stock: 25, 
        isFeatured: true,  
        isNewArrival: false, 
        images: ['https://images.unsplash.com/photo-1631214524020-5e18d9765176?w=500'] 
      },
      { 
        name: 'عطر روز',          
        brand: 'Chanel',     
        price: 250, 
        discountPercent: 5,  
        category: cats[2]._id, 
        stock: 10, 
        isFeatured: true,  
        isNewArrival: false, 
        images: ['https://images.unsplash.com/photo-1541643600914-78b084683601?w=500'] 
      },
      { 
        name: 'شامبو مغذي',       
        brand: 'Pantene',    
        price: 35,  
        discountPercent: 0,  
        category: cats[3]._id, 
        stock: 40, 
        isFeatured: false, 
        isNewArrival: true,  
        images: ['https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=500'] 
      }
    ]);
    console.log('Products seeded.');

    // 3. إنشاء حساب الأدمن بكلمة مرور مشفرة بشكل سليم
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    await User.create({
      name: 'المدير',
      email: 'admin@rawnaq.com',
      password: hashedPassword,
      role: 'admin'
    });
    console.log('Admin user created successfully 🎉');

    console.log('Database Seeded Successfully! 🌱');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database: ❌', error);
    process.exit(1);
  }
};

seed();