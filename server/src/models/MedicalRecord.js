
import mongoose from 'mongoose';

const medicalRecordSchema = new mongoose.Schema(
  {
    // Related appointment
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
      unique: true,
    },

    // Patient reference
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Doctor reference
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },

    // Consultation details
    symptoms: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },

    diagnosis: {
      type: String,
      required: [true, 'Diagnosis is required'],
      trim: true,
      maxlength: 2000,
    },

    prescription: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: '',
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: '',
    },

    followUpDate: {
      type: Date,
      default: null,
      validate: {
        validator: function (value) {
          return !value || value > this.createdAt;
        },
        message: 'Follow-up date must be after record creation',
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Query indexes
medicalRecordSchema.index({
  patient: 1,
  createdAt: -1,
});

medicalRecordSchema.index({
  doctor: 1,
  createdAt: -1,
});

const MedicalRecord = mongoose.model(
  'MedicalRecord',
  medicalRecordSchema
);

export default MedicalRecord;
