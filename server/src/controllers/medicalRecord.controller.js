import mongoose from 'mongoose';
import MedicalRecord from '../models/MedicalRecord.js';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';

/**
 * @desc   Create a medical record for a completed or approved appointment
 * @route  POST /api/medical-records
 * @access Doctor (must have an APPROVED or COMPLETED appointment belonging to them)
 */
export const createMedicalRecord = async (req, res, next) => {
  try {
    const doctorId = req.user.id; // req.user is populated by protect middleware

    // Verify doctor profile exists
    const doctor = await Doctor.findOne({ user: doctorId });
    if (!doctor) {
      res.status(403);
      throw new Error('Doctor profile not found');
    }

    const { appointmentId, symptoms, diagnosis, prescription, notes, followUpDate } = req.body;
    if (!appointmentId) {
      res.status(400);
      throw new Error('appointmentId is required');
    }

    // Validate appointment ownership and status
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      res.status(404);
      throw new Error('Appointment not found');
    }
    if (!appointment.doctor.equals(doctor._id)) {
      res.status(403);
      throw new Error('You are not assigned to this appointment');
    }
    if (!['APPROVED', 'COMPLETED'].includes(appointment.status)) {
      res.status(400);
      throw new Error('Medical records can only be created for approved or completed appointments');
    }

    // Prevent duplicate record for the same appointment
    const existing = await MedicalRecord.findOne({ appointment: appointment._id });
    if (existing) {
      res.status(409);
      throw new Error('Medical record already exists for this appointment');
    }

    const record = await MedicalRecord.create({
      appointment: appointment._id,
      patient: appointment.patient,
      doctor: doctor._id,
      symptoms,
      diagnosis,
      prescription,
      notes,
      followUpDate,
    });

    res.status(201).json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get logged‑in patient’s own medical record history
 * @route  GET /api/medical-records/my
 * @access Patient
 */
export const getPatientHistory = async (req, res, next) => {
  try {
    const patientId = req.user.id;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      MedicalRecord.find({ patient: patientId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'doctor',
          select: 'specialization qualification user',
          populate: { path: 'user', select: 'name' },
        })
        .populate('appointment', 'appointmentDate consultationMode status'),
      MedicalRecord.countDocuments({ patient: patientId }),
    ]);

    res.json({
      success: true,
      count: records.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: records,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get a specific medical record (patient or owning doctor)
 * @route  GET /api/medical-records/:id
 * @access Patient or Doctor (owner)
 */
export const getMedicalRecordById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid record id');
    }
    const record = await MedicalRecord.findById(id)
      .populate({
        path: 'doctor',
        select: 'specialization qualification user',
        populate: { path: 'user', select: 'name' },
      })
      .populate('patient', 'name email')
      .populate('appointment', 'appointmentDate consultationMode status');

    if (!record) {
      res.status(404);
      throw new Error('Medical record not found');
    }

    // Authorization: patient can see own, doctor can see if they created it
    const userId = req.user.id;
    const userRole = req.user.role;
    if (userRole === 'PATIENT') {
      if (!record.patient._id.equals(userId)) {
        res.status(403);
        throw new Error('Not authorized to view this record');
      }
    } else if (userRole === 'DOCTOR') {
      const doctor = await Doctor.findOne({ user: userId }).select('_id');
      if (!doctor || !record.doctor._id.equals(doctor._id)) {
        res.status(403);
        throw new Error('Not authorized to view this record');
      }
    } else {
      res.status(403);
      throw new Error('Not authorized to view this record');
    }

    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Doctor view of all records for a specific patient
 * @route  GET /api/medical-records/patient/:patientId
 * @access Doctor
 */
export const getDoctorPatientRecords = async (req, res, next) => {
  try {
    const doctorId = req.user.id;
    const doctor = await Doctor.findOne({ user: doctorId });
    if (!doctor) {
      res.status(403);
      throw new Error('Doctor profile not found');
    }

    const { patientId } = req.params;
    if (!mongoose.isValidObjectId(patientId)) {
      res.status(400);
      throw new Error('Invalid patient id');
    }

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      MedicalRecord.find({ patient: patientId, doctor: doctor._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('appointment', 'appointmentDate consultationMode status'),
      MedicalRecord.countDocuments({ patient: patientId, doctor: doctor._id }),
    ]);

    res.json({
      success: true,
      count: records.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: records,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Doctor view of all records they have authored
 * @route  GET /api/medical-records/doctor/my
 * @access Doctor
 */
export const getDoctorMyRecords = async (req, res, next) => {
  try {
    const doctorId = req.user.id;
    const doctor = await Doctor.findOne({ user: doctorId });
    if (!doctor) {
      res.status(403);
      throw new Error('Doctor profile not found');
    }

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      MedicalRecord.find({ doctor: doctor._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('patient', 'name email')
        .populate('appointment', 'appointmentDate consultationMode status'),
      MedicalRecord.countDocuments({ doctor: doctor._id }),
    ]);

    res.json({
      success: true,
      count: records.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: records,
    });
  } catch (error) {
    next(error);
  }
};

