// Doctor Controller
// Provides public doctor directory, doctor details, and doctor profile management

import mongoose from 'mongoose';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';

// Helper to format public doctor data (exclude private fields)
const formatDoctor = (doc) => {
  const { _id, specialization, qualification, experienceYears, consultationFee, languages, bio, isAvailable } =
    doc;
  const user = doc.user || {};
  return {
    id: _id,
    name: user.name,
    specialization,
    qualification,
    experienceYears,
    consultationFee,
    languages,
    bio,
    isAvailable,
    // Public location info (optional)
    address: user.address ? {
      village: user.address.village,
      district: user.address.district,
      state: user.address.state,
      pincode: user.address.pincode,
    } : undefined,
  };
};

/**
 * GET /api/doctors
 * Public directory of verified and available doctors.
 */
export const getDoctors = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const matchStage = {
      verificationStatus: 'VERIFIED',
      isAvailable: true,
    };

    if (req.query.specialization) {
      matchStage.specialization = { $regex: new RegExp(req.query.specialization, 'i') };
    }

    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      matchStage.$or = [
        { specialization: searchRegex },
        { qualification: searchRegex },
        // User name field via lookup later
      ];
    }

    // Aggregation pipeline
    const pipeline = [
      { $match: matchStage },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      { $match: { 'user.isActive': true } },
    ];

    // Apply search on user name if provided
    if (req.query.search) {
      const nameRegex = new RegExp(req.query.search, 'i');
      pipeline.push({ $match: { 'user.name': nameRegex } });
    }

    // Sorting
    const sortField = req.query.sortBy === 'consultationFee' ? 'consultationFee' : 'experienceYears';
    const sortOrder = req.query.order === 'desc' ? -1 : 1;
    pipeline.push({ $sort: { [sortField]: sortOrder } });

    // Pagination
    pipeline.push({ $skip: skip }, { $limit: limit });

    const doctors = await Doctor.aggregate(pipeline);
    const total = await Doctor.countDocuments(matchStage);
    const formatted = doctors.map(formatDoctor);

    res.status(200).json({
      success: true,
      page,
      limit,
      total,
      data: formatted,
    });
  } catch (error) {
    console.error('Error fetching doctors:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve doctors' });
  }
};

/**
 * GET /api/doctors/:id
 * Public doctor details (verified & available only)
 */
export const getDoctorById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid doctor ID' });
    }

    const doctor = await Doctor.findOne({ _id: id, verificationStatus: 'VERIFIED', isAvailable: true })
      .populate('user')
      .exec();

    if (!doctor || !doctor.user || !doctor.user.isActive) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    res.status(200).json({ success: true, data: formatDoctor(doctor) });
  } catch (error) {
    console.error('Error fetching doctor details:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve doctor' });
  }
};

// Helper to format private doctor data for the doctor's own profile
const formatDoctorPrivate = (doc) => {
  const base = formatDoctor(doc);
  const user = doc.user || {};
  return {
    ...base,
    email: user.email,
    phone: user.phone,
    registrationNumber: doc.registrationNumber,
    verificationStatus: doc.verificationStatus,
    verifiedAt: doc.verifiedAt,
    rejectionReason: doc.rejectionReason || '',
  };
};

/**
 * GET /api/doctors/profile/me
 * Return the logged‑in doctor profile
 */
export const getMyProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id }).populate('user').exec();
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }
    res.status(200).json({ success: true, data: formatDoctorPrivate(doctor) });
  } catch (error) {
    console.error('Error fetching my doctor profile:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve profile' });
  }
};

/**
 * PATCH /api/doctors/profile
 * Update allowed doctor fields. If professional credentials change, verification resets to PENDING.
 */
export const updateMyProfile = async (req, res) => {
  try {
    const allowedUpdates = [
      'specialization',
      'qualification',
      'experienceYears',
      'consultationFee',
      'languages',
      'bio',
      'isAvailable',
    ];
    const updates = {};
    for (const key of allowedUpdates) {
      if (key in req.body) updates[key] = req.body[key];
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields provided for update' });
    }

    const doctor = await Doctor.findOne({ user: req.user.id }).exec();
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    // Detect credential changes that affect verification
    const credentialFields = ['specialization', 'qualification', 'registrationNumber'];
    const credentialChanged = credentialFields.some((field) => field in updates && updates[field] !== doctor[field]);

    if (credentialChanged && doctor.verificationStatus === 'VERIFIED') {
      // Reset verification status to PENDING and clear verifier info
      doctor.verificationStatus = 'PENDING';
      doctor.verifiedBy = null;
      doctor.verifiedAt = null;
    }

    // Apply updates
    Object.assign(doctor, updates);
    await doctor.save();
    await doctor.populate('user');

    res.status(200).json({ success: true, data: formatDoctorPrivate(doctor) });
  } catch (error) {
    console.error('Error updating doctor profile:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
};
