import api from '../lib/api';

export async function getDoctors(params = {}) {
  const { data } = await api.get('/doctors', { params });
  return data;
}

export async function getDoctorById(id) {
  const { data } = await api.get(`/doctors/${id}`);
  return data;
}

export async function getDoctorProfile() {
  const { data } = await api.get('/doctors/profile/me');
  return data;
}

export async function updateDoctorProfile(payload) {
  const { data } = await api.patch('/doctors/profile', payload);
  return data;
}
