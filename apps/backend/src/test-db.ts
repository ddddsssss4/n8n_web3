import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const uri = process.env.MONGODB_URI;

if (!uri) {
    console.error('❌ MONGODB_URI is not defined in .env');
    process.exit(1);
}

console.log('🔄 Attempting to connect to MongoDB...');
console.log(`   URI: ${uri.replace(/:([^:@]+)@/, ':****@')}`); // Mask password

mongoose.connect(uri)
    .then(() => {
        console.log('✅ MongoDB connection SUCCESSFUL!');
        console.log('   Connected to database:', mongoose.connection.name);
        process.exit(0);
    })
    .catch((err) => {
        console.error('❌ MongoDB connection FAILED:', err.message);
        process.exit(1);
    });
