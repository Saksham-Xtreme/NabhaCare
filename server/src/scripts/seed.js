// Development seed script for NabhaCare
// Run with: npm run seed (NODE_ENV=development)
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';

const SALT_ROUNDS = 12;

const seed = async () => {
  if (process.env.NODE_ENV !== 'development') {
    console.error('⚠️ Seed script can only be run in development mode.');
    process.exit(1);
  }

  await connectDB();

  // Helper to upsert a user
  const upsertUser = async (userData) => {
    const { email, authProvider } = userData;
    const existing = await User.findOne({ email, authProvider });
    if (existing) {
      // Ensure required flags are set
      existing.isProfileComplete = userData.isProfileComplete;
      existing.isActive = userData.isActive;
      await existing.save();
      return existing;
    }
    const passwordHash = await bcrypt.hash(userData.password, SALT_ROUNDS);
    const newUser = new User({
      name: userData.name,
      email,
      phone: userData.phone,
      passwordHash,
      role: userData.role,
      authProvider,
      address: {
        village: userData.village,
        district: userData.district,
        state: userData.state,
        pincode: userData.pincode,
      },
      isProfileComplete: userData.isProfileComplete,
      isActive: userData.isActive,
    });
    await newUser.save();
    return newUser;
  };

  // Patient account
  const patient = await upsertUser({
    name: 'Test Patient',
    email: 'patient@nabha.care',
    phone: '9876543210',
    password: 'test-user',
    role: 'PATIENT',
    authProvider: 'LOCAL',
    village: 'Nabha',
    district: 'Patiala',
    state: 'Punjab',
    pincode: '147201',
    isProfileComplete: true,
    isActive: true,
  });

  console.log('✅ Patient user seeded:', patient._id.toString());

  // Doctor account
  const doctorUser = await upsertUser({
    name: 'Dr. Test Sharma',
    email: 'doctor@nabha.care',
    phone: '9876543211',
    password: 'test-doctor',
    role: 'DOCTOR',
    authProvider: 'LOCAL',
    village: 'Nabha',
    district: 'Patiala',
    state: 'Punjab',
    pincode: '147201',
    isProfileComplete: true,
    isActive: true,
  });

  // Upsert Doctor profile linked to the user
  const existingDoctor = await Doctor.findOne({ user: doctorUser._id });
  if (existingDoctor) {
    // Update fields to match seed data without changing the _id
    existingDoctor.specialization = 'General Physician';
    existingDoctor.qualification = 'MBBS';
    existingDoctor.registrationNumber = 'PB-NABHA-TEST-001';
    existingDoctor.experienceYears = 5;
    existingDoctor.consultationFee = 300;
    existingDoctor.languages = ['Punjabi', 'Hindi', 'English'];
    existingDoctor.bio = 'Test doctor account for NabhaCare development.';
    existingDoctor.verificationStatus = 'VERIFIED';
    existingDoctor.isAvailable = true;
    await existingDoctor.save();
    console.log('✅ Doctor profile updated (id):', existingDoctor._id.toString());
  } else {
    const newDoctor = new Doctor({
      user: doctorUser._id,
      specialization: 'General Physician',
      qualification: 'MBBS',
      registrationNumber: 'PB-NABHA-TEST-001',
      experienceYears: 5,
      consultationFee: 300,
      languages: ['Punjabi', 'Hindi', 'English'],
      bio: 'Test doctor account for NabhaCare development.',
      verificationStatus: 'VERIFIED',
      isAvailable: true,
    });
    await newDoctor.save();
    console.log('✅ Doctor profile created (id):', newDoctor._id.toString());
  }

  // Close connection
  await mongoose.disconnect();
  console.log('🛑 MongoDB connection closed. Seed complete.');
  process.exit(0);
};

seed().catch((err) => {
  console.error('❌ Seed script error:', err);
  process.exit(1);
});
