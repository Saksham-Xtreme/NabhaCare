
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';

import User from '../models/User.js';
import Doctor from '../models/Doctor.js';

// --------------------------------------------------
// GOOGLE OAUTH CLIENT
// --------------------------------------------------

const getGoogleClient = () => {
  return new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
};

// --------------------------------------------------
// JWT TOKEN GENERATION
// --------------------------------------------------

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      authProvider: user.authProvider,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    }
  );
};

// --------------------------------------------------
// AUTH RESPONSE
// --------------------------------------------------

const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  authProvider: user.authProvider,
  // Local registration collects the required account details up front.
  // Older LOCAL rows may still have the schema default (false), so only
  // Google accounts need this follow-up completion flow.
  isProfileComplete: user.authProvider === 'LOCAL' || user.isProfileComplete,
  dateOfBirth: user.dateOfBirth || null,
  gender: user.gender || 'PREFER_NOT_TO_SAY',
  address: user.address || { village: '', district: '', state: 'Punjab', pincode: '' },
  profileImage: user.profileImage || { publicId: null, secureUrl: null },
  createdAt: user.createdAt,
});

const sendAuthResponse = (
  res,
  user,
  statusCode = 200,
  message = 'Authentication successful'
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    token: generateToken(user),
    user: formatUserResponse(user),
  });
};

// --------------------------------------------------
// GOOGLE OAUTH COOKIE CONFIGURATION
// --------------------------------------------------

const oauthCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 10 * 60 * 1000,
  path: '/api/auth/google',
};

const clearOAuthCookies = (res) => {
  res.clearCookie('google_oauth_state', {
    ...oauthCookieOptions,
    maxAge: undefined,
  });

  res.clearCookie('google_oauth_role', {
    ...oauthCookieOptions,
    maxAge: undefined,
  });
};

const redirectToLogin = (res, error) => {
  return res.redirect(
    `${process.env.CLIENT_URL}/login?error=${encodeURIComponent(error)}`
  );
};

// --------------------------------------------------
// REGISTER WITH EMAIL AND PASSWORD
// POST /api/auth/register
// --------------------------------------------------

export const register = async (req, res) => {
  let session;

  try {
    const {
      name,
      email,
      phone,
      password,
      role,
      dateOfBirth,
      gender,
      address,
      specialization,
      qualification,
      registrationNumber,
      experienceYears,
      consultationFee,
      languages,
      bio,
    } = req.body;

    // Validate role
    if (!['PATIENT', 'DOCTOR'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Select PATIENT or DOCTOR',
      });
    }

    // Basic validation
    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, phone and password are required',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must contain at least 8 characters',
      });
    }

    // Doctor-specific validation
    if (
      role === 'DOCTOR' &&
      (
        !specialization ||
        !qualification ||
        !registrationNumber ||
        experienceYears === undefined
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Complete all required professional details',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Only check LOCAL accounts.
    // GOOGLE accounts with the same email are separate.
    const existingUser = await User.findOne({
      email: normalizedEmail,
      authProvider: 'LOCAL',
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'A local account with this email already exists',
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    session = await mongoose.startSession();

    let createdUser;

    // Create User and Doctor atomically.
    await session.withTransaction(async () => {
      const [user] = await User.create(
        [
          {
            name,
            email: normalizedEmail,
            phone,
            passwordHash,
            role,
            authProvider: 'LOCAL',
            dateOfBirth,
            gender,
            address,
            isProfileComplete: true,
          },
        ],
        { session }
      );

      createdUser = user;

      if (role === 'DOCTOR') {
        await Doctor.create(
          [
            {
              user: user._id,
              specialization,
              qualification,
              registrationNumber,
              experienceYears,
              consultationFee,
              languages,
              bio,
              verificationStatus: 'PENDING',
            },
          ],
          { session }
        );
      }
    });

    return sendAuthResponse(
      res,
      createdUser,
      201,
      'Account registered successfully'
    );

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with these details already exists',
      });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error('Registration error:', error);

    return res.status(500).json({
      success: false,
      message: 'Registration failed',
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// --------------------------------------------------
// LOGIN WITH EMAIL AND PASSWORD
// POST /api/auth/login
// --------------------------------------------------

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    // Only LOCAL accounts can use password login.
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
      authProvider: 'LOCAL',
    }).select('+passwordHash');

    if (!user || !user.passwordHash) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account is inactive',
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    return sendAuthResponse(
      res,
      user,
      200,
      'Login successful'
    );

  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      success: false,
      message: 'Login failed',
    });
  }
};

// --------------------------------------------------
// START GOOGLE OAUTH
// GET /api/auth/google?role=PATIENT
// GET /api/auth/google?role=DOCTOR
// --------------------------------------------------

export const startGoogleAuth = async (req, res) => {
  try {
    const { role } = req.query;

    if (!['PATIENT', 'DOCTOR'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Select PATIENT or DOCTOR before continuing',
      });
    }

    if (
      !process.env.GOOGLE_CLIENT_ID ||
      !process.env.GOOGLE_CLIENT_SECRET ||
      !process.env.GOOGLE_REDIRECT_URI
    ) {
      return res.status(500).json({
        success: false,
        message: 'Google OAuth is not configured',
      });
    }

    const state = crypto.randomBytes(32).toString('hex');

    res.cookie('google_oauth_state', state, oauthCookieOptions);

    res.cookie('google_oauth_role', role, oauthCookieOptions);

    const client = getGoogleClient();

    const authorizationUrl = client.generateAuthUrl({
      access_type: 'online',
      prompt: 'select_account',
      scope: ['openid', 'email', 'profile'],
      state,
    });

    return res.redirect(authorizationUrl);

  } catch (error) {
    console.error('Google OAuth start error:', error);

    return res.status(500).json({
      success: false,
      message: 'Could not start Google authentication',
    });
  }
};

// --------------------------------------------------
// GOOGLE OAUTH CALLBACK
// GET /api/auth/google/callback
// --------------------------------------------------

export const googleCallback = async (req, res) => {
  const stateCookie = req.cookies.google_oauth_state;
  const selectedRole = req.cookies.google_oauth_role;

  clearOAuthCookies(res);

  try {
    const { code, state, error } = req.query;

    if (error) {
      return redirectToLogin(res, 'google_cancelled');
    }

    if (
      typeof code !== 'string' ||
      typeof state !== 'string' ||
      !stateCookie ||
      state !== stateCookie ||
      !['PATIENT', 'DOCTOR'].includes(selectedRole)
    ) {
      return redirectToLogin(res, 'invalid_oauth_state');
    }

    const client = getGoogleClient();

    // Exchange authorization code for Google tokens.
    const { tokens } = await client.getToken(code);

    if (!tokens.id_token) {
      throw new Error('Google ID token was not returned');
    }

    // Verify Google identity.
    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (
      !payload ||
      !payload.sub ||
      !payload.email ||
      !payload.email_verified
    ) {
      throw new Error('Google identity verification failed');
    }

    const email = payload.email.trim().toLowerCase();

    // Find existing GOOGLE account using Google's unique subject ID.
    let user = await User.findOne({
      googleId: payload.sub,
      authProvider: 'GOOGLE',
    });

    if (user) {
      if (!user.isActive) {
        return redirectToLogin(res, 'account_inactive');
      }

      // Existing account role cannot be changed during login.
      if (user.role !== selectedRole) {
        return redirectToLogin(res, 'role_mismatch');
      }

    } else {
      // Prevent two Google identities from claiming the same
      // GOOGLE-provider email account.
      const existingGoogleEmail = await User.findOne({
        email,
        authProvider: 'GOOGLE',
      });

      if (existingGoogleEmail) {
        return redirectToLogin(res, 'google_account_conflict');
      }

      // Create a new incomplete Google account.
      user = await User.create({
        name: payload.name || email.split('@')[0],
        email,
        googleId: payload.sub,
        authProvider: 'GOOGLE',
        role: selectedRole,
        isProfileComplete: false,
      });
    }

    const token = generateToken(user);

    const next = user.isProfileComplete
      ? '/dashboard'
      : '/complete-profile';

    // Redirect to frontend callback.
    // Token is in URL fragment, not query string.
    return res.redirect(
      `${process.env.CLIENT_URL}/auth/callback#token=${encodeURIComponent(token)}&next=${encodeURIComponent(next)}`
    );

  } catch (error) {
    console.error('Google OAuth callback error:', error);

    return redirectToLogin(res, 'google_auth_failed');
  }
};

// --------------------------------------------------
// COMPLETE GOOGLE PROFILE
// PATCH /api/auth/complete-profile
// --------------------------------------------------

export const completeProfile = async (req, res) => {
  let session;

  try {
    const {
      phone,
      dateOfBirth,
      gender,
      address,
      specialization,
      qualification,
      registrationNumber,
      experienceYears,
      consultationFee,
      languages,
      bio,
    } = req.body;

    const user = await User.findById(req.user.id);

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found or inactive',
      });
    }

    if (user.authProvider !== 'GOOGLE') {
      return res.status(403).json({
        success: false,
        message: 'This endpoint is only for Google sign-ups',
      });
    }

    if (user.isProfileComplete) {
      return res.status(409).json({
        success: false,
        message: 'Your profile is already complete',
      });
    }

    // Common profile validation.
    if (
      !phone ||
      !dateOfBirth ||
      !gender ||
      !address?.village ||
      !address?.district ||
      !address?.pincode
    ) {
      return res.status(400).json({
        success: false,
        message: 'Complete all required personal details',
      });
    }

    // Doctor-specific validation.
    if (
      user.role === 'DOCTOR' &&
      (
        !specialization ||
        !qualification ||
        !registrationNumber ||
        experienceYears === undefined
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Complete all required professional details',
      });
    }

    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      user.phone = phone;
      user.dateOfBirth = dateOfBirth;
      user.gender = gender;
      user.address = address;
      user.isProfileComplete = true;

      await user.save({ session });

      if (user.role === 'DOCTOR') {
        await Doctor.create(
          [
            {
              user: user._id,
              specialization,
              qualification,
              registrationNumber,
              experienceYears,
              consultationFee,
              languages,
              bio,
              verificationStatus: 'PENDING',
            },
          ],
          { session }
        );
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Profile completed successfully',
      user: formatUserResponse(user),
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Registration number or account details already exist',
      });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error('Profile completion error:', error);

    return res.status(500).json({
      success: false,
      message: 'Could not complete profile',
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// --------------------------------------------------
// GET CURRENT AUTHENTICATED USER
// GET /api/auth/me
// --------------------------------------------------

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found or inactive',
      });
    }

    return res.status(200).json({
      success: true,
      user: formatUserResponse(user),
    });

  } catch (error) {
    console.error('Get current user error:', error);

    return res.status(500).json({
      success: false,
      message: 'Could not fetch user profile',
    });
  }
};

// --------------------------------------------------
// UPDATE OWN PROFILE (AUTHENTICATED)
// PATCH /api/auth/profile
// --------------------------------------------------

export const updateProfile = async (req, res) => {
  try {
    const allowedFields = ['name', 'phone', 'dateOfBirth', 'gender', 'address'];
    const forbiddenFields = ['role', 'email', 'authProvider', 'passwordHash', 'googleId', 'isActive', 'isProfileComplete'];

    for (const field of forbiddenFields) {
      if (field in req.body) {
        return res.status(403).json({
          success: false,
          message: `Updating ${field} is not permitted`,
        });
      }
    }

    const user = await User.findById(req.user.id);
    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found or inactive',
      });
    }

    let hasUpdates = false;
    for (const key of allowedFields) {
      if (key in req.body && req.body[key] !== undefined) {
        if (key === 'address' && typeof req.body.address === 'object' && req.body.address !== null) {
          user.address = {
            village: req.body.address.village ?? user.address?.village ?? '',
            district: req.body.address.district ?? user.address?.district ?? '',
            state: req.body.address.state ?? user.address?.state ?? 'Punjab',
            pincode: req.body.address.pincode ?? user.address?.pincode ?? '',
          };
          hasUpdates = true;
        } else if (key === 'dateOfBirth') {
          user.dateOfBirth = req.body.dateOfBirth || null;
          hasUpdates = true;
        } else {
          user[key] = req.body[key];
          hasUpdates = true;
        }
      }
    }

    if (!hasUpdates) {
      return res.status(400).json({
        success: false,
        message: 'No valid profile fields provided for update',
      });
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: formatUserResponse(user),
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    console.error('Update profile error:', error);
    return res.status(500).json({
      success: false,
      message: 'Could not update profile',
    });
  }
};
