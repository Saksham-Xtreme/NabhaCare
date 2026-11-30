
import mongoose from 'mongoose';

// --------------------------------------------------
// ADDRESS SCHEMA
// --------------------------------------------------

const addressSchema = new mongoose.Schema(
  {
    village: {
      type: String,
      trim: true,
      default: '',
    },

    district: {
      type: String,
      trim: true,
      default: '',
    },

    state: {
      type: String,
      trim: true,
      default: 'Punjab',
    },

    pincode: {
      type: String,
      trim: true,
      match: [
        /^(?:\d{6})?$/,
        'Enter a valid 6-digit PIN code',
      ],
      default: '',
    },
  },
  { _id: false }
);

// --------------------------------------------------
// PROFILE IMAGE SCHEMA
// --------------------------------------------------

const profileImageSchema = new mongoose.Schema(
  {
    publicId: {
      type: String,
      default: null,
    },

    secureUrl: {
      type: String,
      default: null,
    },
  },
  { _id: false }
);

// --------------------------------------------------
// USER SCHEMA
// --------------------------------------------------

const userSchema = new mongoose.Schema(
  {
    // Basic Information

    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Enter a valid email address',
      ],
    },

    phone: {
      type: String,
      required: function () {
        return this.authProvider === 'LOCAL';
      },
      trim: true,
      match: [
        /^(?:\+?[0-9]{10,15})?$/,
        'Enter a valid phone number',
      ],
      default: '',
    },

    passwordHash: {
      type: String,
      required: function () {
        return this.authProvider === 'LOCAL';
      },
      minlength: 8,
      select: false,
    },

    // Authentication Provider

    authProvider: {
      type: String,
      enum: ['LOCAL', 'GOOGLE'],
      default: 'LOCAL',
      immutable: true,
      required: true,
    },

    googleId: {
      type: String,
      sparse: true,
      unique: true,
    },

    isProfileComplete: {
      type: Boolean,
      default: false,
    },

    // User Role

    role: {
      type: String,
      enum: ['PATIENT', 'DOCTOR', 'ADMIN'],
      required: true,
      default: 'PATIENT',
      immutable: true,
    },

    // Personal Information

    dateOfBirth: {
      type: Date,
      default: null,
      validate: {
        validator: function (value) {
          return !value || value < new Date();
        },
        message: 'Date of birth must be in the past',
      },
    },

    gender: {
      type: String,
      enum: ['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'],
      default: 'PREFER_NOT_TO_SAY',
    },

    address: {
      type: addressSchema,
      default: () => ({}),
    },

    // Profile Image

    profileImage: {
      type: profileImageSchema,
      default: () => ({}),
    },

    // Account Status

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// --------------------------------------------------
// INDEXES
// --------------------------------------------------

// Same email can exist for LOCAL and GOOGLE accounts,
// but not twice for the same provider.
userSchema.index(
  { email: 1, authProvider: 1 },
  { unique: true }
);

// Google identity must be unique.
 // googleId already declares its sparse unique index above.

// Role-based queries.
userSchema.index({ role: 1 });

// --------------------------------------------------
// MODEL
// --------------------------------------------------

const User = mongoose.model('User', userSchema);

export default User;
