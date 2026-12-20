import dotenv from 'dotenv';
dotenv.config({ path: './.env' });

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    firstName: String,
    lastName: String,
    userName: { type: String, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String },
    role: { type: String, required: true, default: "CUSTOMER" },
    phone: { type: Number, minlength: 10, unique: true, required: true },
    dob: { type: Date },
    gender: { type: String },
    address: [{ type: mongoose.Schema.Types.ObjectId, ref: "Address" }],
    createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

const User = mongoose.model("User", userSchema);

async function createAdmin() {
    try {
        await mongoose.connect(process.env.MONGO);
        console.log('✅ MongoDB connected!');

        // Check if admin already exists
        const existing = await User.findOne({ email: 'krishnachavan456@gmail.com' });
        if (existing) {
            console.log('⚠️  Admin user already exists!');
            console.log('   Email:', existing.email);
            console.log('   Role:', existing.role);

            // If exists but not admin, upgrade to admin
            if (existing.role !== 'ADMIN') {
                existing.role = 'ADMIN';
                await existing.save();
                console.log('✅ User upgraded to ADMIN!');
            }
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash('Admin@1234', 10);

        const admin = new User({
            firstName: 'Krishna',
            lastName: 'Chavan',
            userName: 'krishnachavan',
            email: 'krishnachavan456@gmail.com',
            password: hashedPassword,
            role: 'ADMIN',
            phone: 9999999999,
        });

        await admin.save();
        console.log('\n🎉 Admin user created successfully!\n');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('  Email    : krishnachavan456@gmail.com');
        console.log('  Password : Admin@1234');
        console.log('  Role     : ADMIN');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('\n👉 Login at: http://localhost:3000\n');

    } catch (err) {
        console.error('❌ Error:', err.message);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

createAdmin();
