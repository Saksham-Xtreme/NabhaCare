
import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },

    appointmentDate: {
      type: Date,
      required: [true, 'Appointment date is required'],
    },

    reason: {
      type: String,
      required: [true, 'Reason for appointment is required'],
      trim: true,
      minlength: 3,
      maxlength: 500,
    },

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

// Patient appointment history
appointmentSchema.index({
  patient: 1,
  appointmentDate: -1,
});

// Prevent duplicate active appointments for the same doctor and start time
appointmentSchema.index(
  {
    doctor: 1,
    appointmentDate: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      status: {
        $in: ['PENDING', 'APPROVED'],
      },
    },
    name: 'unique_active_doctor_appointment_slot',
  }
);

const Appointment = mongoose.model(
  'Appointment',
  appointmentSchema
);

export default Appointment;
