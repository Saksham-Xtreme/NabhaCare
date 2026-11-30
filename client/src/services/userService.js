import api from '../lib/api';

export async function getProfile() {
  const { data } = await api.get('/auth/me');
  return data;
}

export async function updateProfile(payload) {
  const { data } = await api.patch('/auth/profile', payload);
  return data;
}
