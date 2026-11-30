
import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    // Patient reference
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Doctor profile reference
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },

    // Appointment date and time
    appointmentDate: {
      type: Date,
      required: [true, 'Appointment date is required'],
      validate: {
        validator: function (value) {
          return value > new Date();
        },
        message: 'Appointment date must be in the future',
      },
    },

    // Reason for consultation
    reason: {
      type: String,
      required: [true, 'Reason for appointment is required'],
      trim: true,
      minlength: 3,
      maxlength: 500,
    },

    // Appointment status
    status: {
      type: String,
      enum: [
        'PENDING',
        'APPROVED',
        'REJECTED',
        'COMPLETED',
        'CANCELLED',
      ],
      default: 'PENDING',
    },

    // Consultation mode
    consultationMode: {
      type: String,
      enum: ['PHONE', 'MEETING_LINK'],
      default: 'PHONE',
    },

    meetingLink: {
      type: String,
      trim: true,
      default: null,
    },

    // Cancellation information
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 300,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Query indexes
appointmentSchema.index({
  patient: 1,
  appointmentDate: -1,
});

appointmentSchema.index({
  doctor: 1,
  appointmentDate: 1,
});

appointmentSchema.index({
  doctor: 1,
  status: 1,
  appointmentDate: 1,
});

const Appointment = mongoose.model(
  'Appointment',
  appointmentSchema
);

export default Appointment;
