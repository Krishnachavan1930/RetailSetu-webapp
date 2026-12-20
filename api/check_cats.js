import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: './.env' });

const categorySchema = new mongoose.Schema({
    name: String,
    imageUrl: String
});

const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);

async function checkCategories() {
    try {
        await mongoose.connect(process.env.MONGO);
        console.log('Connected to DB');

        const cats = await Category.find({});
        console.log('Found ' + cats.length + ' categories');

        cats.forEach(c => {
            console.log(`- ${c.name}: ${c.imageUrl}`);
        });

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkCategories();
