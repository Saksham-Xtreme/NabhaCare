import api from '../lib/api';

export async function uploadDocument(formData, onProgress) {
  const { data } = await api.post('/medical-documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress
      ? (e) => onProgress(Math.round((e.loaded * 100) / (e.total || 1)))
      : undefined,
  });
  return data;
}

export async function getMyDocuments(params = {}) {
  const { data } = await api.get('/medical-documents/my', { params });
  return data;
}

export async function getDoctorDocuments(params = {}) {
  const { data } = await api.get('/medical-documents/doctor/my', { params });
  return data;
}

export async function getAppointmentDocuments(appointmentId, params = {}) {
  const { data } = await api.get(`/medical-documents/appointment/${appointmentId}`, { params });
  return data;
}

export async function getDocumentById(id) {
  const { data } = await api.get(`/medical-documents/${id}`);
  return data;
}

export async function getDocumentAccessUrl(id, download = false) {
  const { data } = await api.get(`/medical-documents/${id}/access`, {
    params: { download: download ? 'true' : undefined },
  });
  return data;
}
