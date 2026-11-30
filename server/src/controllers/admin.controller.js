// Admin Controller
// Handles doctor verification workflow and user management for admins

import mongoose from 'mongoose';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';

/** Helper to format user data for admin responses (exclude sensitive fields) */
const formatUser = (user) => {
  const { _id, name, email, phone, role, isActive, isProfileComplete, address } = user;
  return {
    id: _id,
    name,
    email,
    phone,
    role,
    isActive,
    isProfileComplete,
    address,
  };
};

/** Helper to format doctor data for admin responses */
const formatDoctorAdmin = (doc) => {
  const { _id, specialization, qualification, registrationNumber, experienceYears, consultationFee, languages, bio, verificationStatus, verifiedBy, verifiedAt, rejectionReason, isAvailable } =
    doc;
  const user = doc.user || {};
  return {
    id: _id,
    user: formatUser(user),
    specialization,
    qualification,
    registrationNumber,
    experienceYears,
    consultationFee,
    languages,
    bio,
    verificationStatus,
    verifiedBy,
    verifiedAt,
    rejectionReason,
    isAvailable,
  };
};

/**
 * GET /api/admin/doctors/pending
 * Returns list of doctors with PENDING verification status.
 */
export const getPendingDoctors = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const match = { verificationStatus: 'PENDING' };
    const pipeline = [
      { $match: match },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
    ];

    const total = await Doctor.countDocuments(match);
    const doctors = await Doctor.aggregate(pipeline)
      .skip(skip)
      .limit(limit);

    const formatted = doctors.map(formatDoctorAdmin);

    res.status(200).json({ success: true, page, limit, total, data: formatted });
  } catch (error) {
    console.error('Error fetching pending doctors:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve pending doctors' });
  }
};

/**
 * PATCH /api/admin/doctors/:id/verify
 * Verify a pending doctor.
 */
export const verifyDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid doctor ID' });
    }
    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    if (doctor.verificationStatus !== 'PENDING') {
      return res.status(400).json({
        success: false,
        message: 'Only doctors with PENDING status can be verified',
      });
    }
    doctor.verificationStatus = 'VERIFIED';
    doctor.verifiedBy = req.user.id;
    doctor.verifiedAt = new Date();
    doctor.rejectionReason = '';
    await doctor.save();
    const populated = await doctor.populate('user');
    res.status(200).json({ success: true, data: formatDoctorAdmin(populated) });
  } catch (error) {
    console.error('Error verifying doctor:', error);
    res.status(500).json({ success: false, message: 'Failed to verify doctor' });
  }
};

/**
 * PATCH /api/admin/doctors/:id/reject
 * Reject a pending doctor with a reason.
 */
export const rejectDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    if (!reason || typeof reason !== 'string' || reason.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: 'A meaningful rejection reason (min 5 characters) is required',
      });
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid doctor ID' });
    }
    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    if (doctor.verificationStatus !== 'PENDING') {
      return res.status(400).json({
        success: false,
        message: 'Only doctors with PENDING status can be rejected',
      });
    }
    doctor.verificationStatus = 'REJECTED';
    doctor.verifiedBy = req.user.id;
    doctor.verifiedAt = null;
    doctor.rejectionReason = reason.trim();
    await doctor.save();
    const populated = await doctor.populate('user');
    res.status(200).json({ success: true, data: formatDoctorAdmin(populated) });
  } catch (error) {
    console.error('Error rejecting doctor:', error);
    res.status(500).json({ success: false, message: 'Failed to reject doctor' });
  }
};

/**
 * PATCH /api/admin/doctors/:id/status
 * Activate or deactivate a doctor's availability (does not affect user account).
 */
export const updateDoctorAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const { isAvailable } = req.body;
    if (typeof isAvailable !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isAvailable boolean is required' });
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid doctor ID' });
    }
    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    doctor.isAvailable = isAvailable;
    await doctor.save();
    const populated = await doctor.populate('user');
    res.status(200).json({ success: true, data: formatDoctorAdmin(populated) });
  } catch (error) {
    console.error('Error updating doctor availability:', error);
    res.status(500).json({ success: false, message: 'Failed to update doctor status' });
  }
};

/**
 * GET /api/admin/users
 * List users with optional filters, pagination, and search.
 */
export const getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.role) {
      filter.role = req.query.role;
    }
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      filter.$or = [{ name: searchRegex }, { email: searchRegex }];
    }

    const [total, users] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter).skip(skip).limit(limit),
    ]);

    const formatted = users.map(formatUser);
    res.status(200).json({ success: true, page, limit, total, data: formatted });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve users' });
  }
};

/**
 * PATCH /api/admin/users/:id/status
 * Activate or deactivate a user account. Prevent self‑deactivation.
 */
export const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isActive boolean is required' });
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }
    if (id === req.user.id) {
      return res.status(400).json({ success: false, message: 'Admins cannot deactivate themselves' });
    }
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    user.isActive = isActive;
    await user.save();
    res.status(200).json({ success: true, data: formatUser(user) });
  } catch (error) {
    console.error('Error updating user status:', error);
    res.status(500).json({ success: false, message: 'Failed to update user status' });
  }
};
