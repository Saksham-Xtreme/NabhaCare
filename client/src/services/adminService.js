import api from '../lib/api';

export async function getPendingDoctors(params = {}) {
  const { data } = await api.get('/admin/doctors/pending', { params });
  return data;
}

export async function verifyDoctor(id) {
  const { data } = await api.patch(`/admin/doctors/${id}/verify`);
  return data;
}

export async function rejectDoctor(id, reason) {
  const { data } = await api.patch(`/admin/doctors/${id}/reject`, { reason });
  return data;
}

export async function updateDoctorAvailability(id, isAvailable) {
  const { data } = await api.patch(`/admin/doctors/${id}/status`, { isAvailable });
  return data;
}

export async function getUsers(params = {}) {
  const { data } = await api.get('/admin/users', { params });
  return data;
}

export async function updateUserStatus(id, isActive) {
  const { data } = await api.patch(`/admin/users/${id}/status`, { isActive });
  return data;
}

export async function getAdminStats() {
  const { data } = await api.get('/admin/stats');
  return data;
}

export async function getAllDoctorsAdmin(params = {}) {
  const { data } = await api.get('/admin/doctors', { params });
  return data;
}

export async function getDoctorByIdAdmin(id) {
  const { data } = await api.get(`/admin/doctors/${id}`);
  return data;
}

export async function getUserByIdAdmin(id) {
  const { data } = await api.get(`/admin/users/${id}`);
  return data;
}

export async function getAdminAppointments(params = {}) {
  const { data } = await api.get('/admin/appointments', { params });
  return data;
}
