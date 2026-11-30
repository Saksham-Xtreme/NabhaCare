// Appointment Controller
// Handles booking, retrieval, status updates, and cancellation of appointments.

import mongoose from 'mongoose';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';

/** Helper to format patient info for responses (exclude sensitive fields) */
const formatPatient = (user) => {
  const { _id, name, email, phone, role, isActive, address } = user;
  return {
    id: _id,
    name,
    email,
    phone,
    role,
    isActive,
    address,
  };
};

/** Helper to format doctor info for responses (safe public fields) */
const formatDoctor = (doc) => {
  const { _id, specialization, qualification, experienceYears, consultationFee, languages, bio } = doc;
  const user = doc.user || {};
  return {
    id: _id,
    specialization,
    qualification,
    experienceYears,
    consultationFee,
    languages,
    bio,
    // optional public user fields
    name: user.name,
    email: user.email,
    isActive: user.isActive,
  };
};

/** Helper to format appointment for API responses */
const formatAppointment = (appt) => {
  const { _id, appointmentDate, reason, status, consultationMode, meetingLink, cancellationReason, cancelledBy } = appt;
  const patient = appt.patient || {};
  const doctor = appt.doctor || {};
  return {
    id: _id,
    patient: formatPatient(patient),
    doctor: formatDoctor(doctor),
    appointmentDate,
    reason,
    status,
    consultationMode,
    meetingLink,
    cancellationReason,
    cancelledBy: cancelledBy ? cancelledBy.toString() : null,
    createdAt: appt.createdAt,
    updatedAt: appt.updatedAt,
  };
};

/** Validate that a Date aligns to a 30‑minute slot */
const isValidSlot = (date) => {
  const mins = date.getUTCMinutes();
  const secs = date.getUTCSeconds();
  const ms = date.getUTCMilliseconds();
  return mins % 30 === 0 && secs === 0 && ms === 0;
};

/** Allowed status transitions */
const STATUS_TRANSITIONS = {
  PENDING: ['APPROVED', 'REJECTED', 'CANCELLED'],
  APPROVED: ['COMPLETED', 'CANCELLED'],
};

/**
 * PATIENT: Book a new appointment
 */
export const createAppointment = async (req, res) => {
  try {
    const { doctorId, appointmentDate, reason, consultationMode = 'PHONE' } = req.body;
    const patientId = req.user.id;

    // Basic validation
    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({ success: false, message: 'Invalid doctor ID' });
    }
    if (!appointmentDate) {
      return res.status(400).json({ success: false, message: 'appointmentDate is required' });
    }
    const apptDate = new Date(appointmentDate);
    if (isNaN(apptDate)) {
      return res.status(400).json({ success: false, message: 'Invalid appointmentDate' });
    }
    if (apptDate <= new Date()) {
      return res.status(400).json({ success: false, message: 'Appointment date must be in the future' });
    }
    if (!isValidSlot(apptDate)) {
      return res.status(400).json({ success: false, message: 'Appointment must start on a 30‑minute boundary (e.g., 10:00, 10:30)' });
    }
    if (!reason || typeof reason !== 'string' || reason.trim().length < 3) {
      return res.status(400).json({ success: false, message: 'Reason must be between 3 and 500 characters' });
    }
    if (!['PHONE', 'MEETING_LINK'].includes(consultationMode)) {
      return res.status(400).json({ success: false, message: 'Invalid consultationMode' });
    }

    // Verify doctor existence and eligibility
    const doctor = await Doctor.findOne({ _id: doctorId })
      .populate('user')
      .exec();
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    const docUser = doctor.user;
    if (!docUser || !docUser.isActive || docUser.role !== 'DOCTOR') {
      return res.status(400).json({ success: false, message: 'Doctor account is not active' });
    }
    if (doctor.verificationStatus !== 'VERIFIED' || !doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'Doctor is not available for appointments' });
    }

    // Attempt to create the appointment – unique index will guard against double‑booking
    const newAppt = new Appointment({
      patient: patientId,
      doctor: doctorId,
      appointmentDate: apptDate,
      reason: reason.trim(),
      consultationMode,
    });
    await newAppt.save();

    // Populate for response
    await newAppt.populate(['patient', { path: 'doctor', populate: { path: 'user' } }]);
    return res.status(201).json({ success: true, data: formatAppointment(newAppt) });
  } catch (error) {
    // Duplicate key => slot conflict
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Selected time slot is already booked' });
    }
    console.error('Error creating appointment:', error);
    return res.status(500).json({ success: false, message: 'Failed to create appointment' });
  }
};

/**
 * PATIENT: List own appointments
 */
export const getMyAppointments = async (req, res) => {
  try {
    const patientId = req.user.id;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const filter = { patient: patientId };
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const [total, appointments] = await Promise.all([
      Appointment.countDocuments(filter),
      Appointment.find(filter)
        .sort({ appointmentDate: -1 })
        .skip(skip)
        .limit(limit)
        .populate('patient')
        .populate({ path: 'doctor', populate: { path: 'user' } })
        .exec(),
    ]);

    const data = appointments.map(formatAppointment);
    return res.status(200).json({ success: true, page, limit, total, data });
  } catch (error) {
    console.error('Error fetching patient appointments:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve appointments' });
  }
};

/**
 * DOCTOR: List own appointments
 */
export const getDoctorAppointments = async (req, res) => {
  try {
    // Find doctor profile linked to authenticated user
    const doctorProfile = await Doctor.findOne({ user: req.user.id });
    if (!doctorProfile) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }
    const doctorId = doctorProfile._id;

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const filter = { doctor: doctorId };
    if (req.query.status) {
      filter.status = req.query.status;
    }
    if (req.query.startDate) {
      const start = new Date(req.query.startDate);
      if (!isNaN(start)) {
        filter.appointmentDate = { ...(filter.appointmentDate || {}), $gte: start };
      }
    }
    if (req.query.endDate) {
      const end = new Date(req.query.endDate);
      if (!isNaN(end)) {
        filter.appointmentDate = { ...(filter.appointmentDate || {}), $lte: end };
      }
    }

    const [total, appointments] = await Promise.all([
      Appointment.countDocuments(filter),
      Appointment.find(filter)
        .sort({ appointmentDate: -1 })
        .skip(skip)
        .limit(limit)
        .populate('patient')
        .populate({ path: 'doctor', populate: { path: 'user' } })
        .exec(),
    ]);

    const data = appointments.map(formatAppointment);
    return res.status(200).json({ success: true, page, limit, total, data });
  } catch (error) {
    console.error('Error fetching doctor appointments:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve appointments' });
  }
};

/**
 * Shared: Get appointment details (patient or doctor)
 */
export const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment ID' });
    }
    const appointment = await Appointment.findById(id)
      .populate('patient')
      .populate({ path: 'doctor', populate: { path: 'user' } })
      .exec();
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    // Authorization: patient can see own, doctor can see assigned
    const isPatient = appointment.patient && appointment.patient._id.toString() === req.user.id;
    const isDoctor = appointment.doctor && appointment.doctor.user && appointment.doctor.user._id.toString() === req.user.id;
    if (!isPatient && !isDoctor) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    return res.status(200).json({ success: true, data: formatAppointment(appointment) });
  } catch (error) {
    console.error('Error fetching appointment:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve appointment' });
  }
};

/**
 * DOCTOR: Update appointment status (approve/reject/complete)
 */
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, message: 'New status is required' });
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment ID' });
    }
    if (!['APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const appointment = await Appointment.findById(id)
      .populate({ path: 'doctor', populate: { path: 'user' } })
      .exec();
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    // Ensure the authenticated doctor owns this appointment
    if (!appointment.doctor || !appointment.doctor.user || appointment.doctor.user._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Only the assigned doctor can change status' });
    }

    const current = appointment.status;
    const allowed = STATUS_TRANSITIONS[current] || [];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: `Invalid transition from ${current} to ${status}` });
    }

    appointment.status = status;
    // If moving to REJECTED or CANCELLED, optionally capture reason (not stored in schema currently)
    await appointment.save();
    const populated = await appointment.populate(['patient', { path: 'doctor', populate: { path: 'user' } }]);
    return res.status(200).json({ success: true, data: formatAppointment(populated) });
  } catch (error) {
    console.error('Error updating appointment status:', error);
    return res.status(500).json({ success: false, message: 'Failed to update appointment status' });
  }
};

/**
 * PATIENT or DOCTOR: Cancel an appointment
 */
export const cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    if (!reason || typeof reason !== 'string' || reason.trim().length < 5) {
      return res.status(400).json({ success: false, message: 'Cancellation reason (min 5 chars) is required' });
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment ID' });
    }
    const appointment = await Appointment.findById(id)
      .populate({ path: 'doctor', populate: { path: 'user' } })
      .exec();
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    // Ownership check
    const isPatient = appointment.patient && appointment.patient.toString() === req.user.id;
    const isDoctor = appointment.doctor && appointment.doctor.user && appointment.doctor.user._id.toString() === req.user.id;
    if (!isPatient && !isDoctor) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this appointment' });
    }
    // Only PENDING or APPROVED can be cancelled
    if (!['PENDING', 'APPROVED'].includes(appointment.status)) {
      return res.status(400).json({ success: false, message: 'Only PENDING or APPROVED appointments can be cancelled' });
    }
    appointment.status = 'CANCELLED';
    appointment.cancelledBy = req.user.id;
    appointment.cancellationReason = reason.trim();
    await appointment.save();
    const populated = await appointment.populate(['patient', { path: 'doctor', populate: { path: 'user' } }]);
    return res.status(200).json({ success: true, data: formatAppointment(populated) });
  } catch (error) {
    console.error('Error cancelling appointment:', error);
    return res.status(500).json({ success: false, message: 'Failed to cancel appointment' });
  }
};

/**
 * DOCTOR: Mark appointment as completed
 */
export const completeAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment ID' });
    }
    const appointment = await Appointment.findById(id)
      .populate({ path: 'doctor', populate: { path: 'user' } })
      .exec();
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    // Verify doctor ownership
    if (!appointment.doctor || !appointment.doctor.user || appointment.doctor.user._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Only the assigned doctor can complete the appointment' });
    }
    if (appointment.status !== 'APPROVED') {
      return res.status(400).json({ success: false, message: 'Only APPROVED appointments can be completed' });
    }
    appointment.status = 'COMPLETED';
    await appointment.save();
    const populated = await appointment.populate(['patient', { path: 'doctor', populate: { path: 'user' } }]);
    return res.status(200).json({ success: true, data: formatAppointment(populated) });
  } catch (error) {
    console.error('Error completing appointment:', error);
    return res.status(500).json({ success: false, message: 'Failed to complete appointment' });
  }
};

/**
 * AUTHENTICATED: Get booked 30-minute slot timestamps for a doctor on a given date (YYYY-MM-DD)
 * Exposes only ISO timestamps of active (PENDING/APPROVED) appointments; no patient data exposed.
 */
export const getBookedSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({ success: false, message: 'Valid doctorId is required' });
    }
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ success: false, message: 'Valid date (YYYY-MM-DD) is required' });
    }

    const startOfDay = new Date(`${date}T00:00:00.000Z`);
    const endOfDay = new Date(`${date}T23:59:59.999Z`);

    const appointments = await Appointment.find({
      doctor: doctorId,
      status: { $in: ['PENDING', 'APPROVED'] },
      appointmentDate: { $gte: startOfDay, $lte: endOfDay },
    }).select('appointmentDate');

    return res.status(200).json({
      success: true,
      data: appointments.map((a) => a.appointmentDate.toISOString()),
    });
  } catch (error) {
    console.error('Error fetching booked slots:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve booked slots' });
  }
};
