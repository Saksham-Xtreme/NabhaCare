import api from '../lib/api';

export async function createMedicalRecord(payload) {
  const { data } = await api.post('/medical-records', payload);
  return data;
}

export async function getPatientRecords(params = {}) {
  const { data } = await api.get('/medical-records/my', { params });
  return data;
}

export async function getDoctorRecords(params = {}) {
  const { data } = await api.get('/medical-records/doctor/my', { params });
  return data;
}

export async function getDoctorPatientRecords(patientId, params = {}) {
  const { data } = await api.get(`/medical-records/patient/${patientId}`, { params });
  return data;
}

export async function getMedicalRecordById(id) {
  const { data } = await api.get(`/medical-records/${id}`);
  return data;
}
