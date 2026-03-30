import axios from 'axios';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const API_URL = 'http://localhost:3500/auth';
const TEST_EMAIL = 'bennejmanour05@gmail.com';
const NEW_PASSWORD = 'NewPassword123!';

async function runTest() {
  console.log('--- Starting Forgot Password Integration Test ---');

  try {
    // 1. Request OTP
    console.log(`Step 1: Requesting OTP for ${TEST_EMAIL}...`);
    try {
      const forgotRes = await axios.post(`${API_URL}/forgot-password`, { email: TEST_EMAIL });
      console.log('✅ OTP requested successfully:', forgotRes.data.message);
    } catch (err) {
       if (err.response?.status === 404) {
         console.log('⚠️ User not found. Please ensure a user with email "benne.test@example.com" exists in your DB.');
         return;
       }
       throw err;
    }

    // 2. Connect to MongoDB to get the OTP (simulating reading email)
    console.log('Step 2: Connecting to MongoDB to retrieve OTP...');
    await mongoose.connect(process.env.DB);
    const VerificationCode = mongoose.model('VerificationCode', new mongoose.Schema({
      email: String,
      code: String,
      createdAt: Date
    }), 'verificationcodes');

    const codeRecord = await VerificationCode.findOne({ email: TEST_EMAIL }).sort({ createdAt: -1 });
    if (!codeRecord) {
      console.error('❌ OTP not found in database!');
      return;
    }
    const otp = codeRecord.code;
    console.log(`✅ OTP retrieved from DB: ${otp}`);

    // 3. Verify OTP
    console.log('Step 3: Verifying OTP...');
    const verifyRes = await axios.post(`${API_URL}/verify-otp-reset`, { email: TEST_EMAIL, code: otp });
    const resetToken = verifyRes.data.resetToken;
    console.log('✅ OTP verified. Reset token received.');

    // 4. Reset Password
    console.log('Step 4: Resetting password...');
    const resetRes = await axios.post(`${API_URL}/reset-password`, { resetToken, newPassword: NEW_PASSWORD });
    console.log('✅ Password reset successfully:', resetRes.data.message);

    // 5. Verify Login with new password
    console.log('Step 5: Verifying login with new password...');
    const loginRes = await axios.post(`${API_URL}/login`, { email: TEST_EMAIL, password: NEW_PASSWORD });
    console.log('✅ Login successful! Token:', loginRes.data.token.substring(0, 10) + '...');

    console.log('\n--- ALL TESTS PASSED SUCCESSFULLY! ---');

  } catch (err) {
    console.error('❌ Test failed!');
    if (err.response) {
      console.error('Status:', err.response.status);
      console.error('Data:', err.response.data);
    } else {
      console.error(err);
    }
  } finally {
    await mongoose.disconnect();
  }
}

runTest();
