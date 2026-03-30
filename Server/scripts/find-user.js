import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

async function findUser() {
  await mongoose.connect(process.env.DB);
  const User = mongoose.model('User', new mongoose.Schema({ email: String }), 'users');
  const user = await User.findOne({});
  if (user) {
    console.log(`Found user: "${user.email}" (length: ${user.email.length})`);
  } else {
    console.log('No users found.');
  }
  await mongoose.disconnect();
}

findUser();
