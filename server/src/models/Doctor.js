
import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema(
  {
    // Linked User Account

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },

    // Professional Information

    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true,
      maxlength: 100,
    },

    qualification: {
      type: String,
      required: [true, 'Qualification is required'],
      trim: true,
      maxlength: 150,
    },

    registrationNumber: {
      type: String,
      required: [true, 'Medical registration number is required'],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: 50,
    },

    experienceYears: {
      type: Number,
      required: [true, 'Experience is required'],
      min: 0,
      max: 70,
    },

    consultationFee: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    languages: {
      type: [String],
      default: ['Punjabi', 'Hindi'],
    },

    bio: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },

    // Admin Verification

    verificationStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED'],
      default: 'PENDING',
    },

    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    verifiedAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },

    // Availability

    isAvailable: {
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

// user and registrationNumber already have unique indexes
// declared directly on their schema fields.

doctorSchema.index({
  specialization: 1,
  verificationStatus: 1,
  isAvailable: 1,
});

// --------------------------------------------------
// MODEL
// --------------------------------------------------

const Doctor = mongoose.model('Doctor', doctorSchema);

export default Doctor;
