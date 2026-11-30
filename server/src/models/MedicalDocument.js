
import mongoose from 'mongoose';

const medicalDocumentSchema = new mongoose.Schema(
  {
    // Related appointment
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
    },

    // Patient reference
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Assigned doctor
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },

    // User who uploaded the file
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Document category
    documentType: {
      type: String,
      enum: [
        'PATIENT_ATTACHMENT',
        'PRESCRIPTION',
        'LAB_REPORT',
        'OTHER',
      ],
      required: true,
    },

    // Cloudinary information
    cloudinaryPublicId: {
      type: String,
      required: true,
      unique: true,
    },

    resourceType: {
      type: String,
      enum: ['image', 'raw'],
      required: true,
    },

    deliveryType: {
      type: String,
      enum: ['authenticated'],
      default: 'authenticated',
    },

    // File information
    format: {
      type: String,
      enum: ['jpg', 'jpeg', 'png', 'pdf'],
      required: true,
      lowercase: true,
    },

    mimeType: {
      type: String,
      enum: [
        'image/jpeg',
        'image/png',
        'application/pdf',
      ],
      required: true,
    },

    originalFilename: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },

    bytes: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Query indexes
medicalDocumentSchema.index({
  appointment: 1,
  createdAt: -1,
});

medicalDocumentSchema.index({
  patient: 1,
  createdAt: -1,
});

medicalDocumentSchema.index({
  doctor: 1,
  createdAt: -1,
});

const MedicalDocument = mongoose.model(
  'MedicalDocument',
  medicalDocumentSchema
);

export default MedicalDocument;
