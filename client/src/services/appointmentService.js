import api from '../lib/api';

export async function createAppointment(payload) {
  const { data } = await api.post('/appointments', payload);
  return data;
}

export async function getMyAppointments(params = {}) {
  const { data } = await api.get('/appointments/my', { params });
  return data;
}

export async function getDoctorAppointments(params = {}) {
  const { data } = await api.get('/appointments/doctor', { params });
  return data;
}

export async function getAppointmentById(id) {
  const { data } = await api.get(`/appointments/${id}`);
  return data;
}

export async function updateAppointmentStatus(id, status) {
  const { data } = await api.patch(`/appointments/${id}/status`, { status });
  return data;
}

export async function cancelAppointment(id, reason) {
  const { data } = await api.patch(`/appointments/${id}/cancel`, { reason });
  return data;
}

export async function completeAppointment(id) {
  const { data } = await api.patch(`/appointments/${id}/complete`);
  return data;
}

export async function getBookedSlots(doctorId, date) {
  const { data } = await api.get('/appointments/booked-slots', {
    params: { doctorId, date },
  });
  return data;
}
