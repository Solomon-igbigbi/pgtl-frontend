import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  timeout: 300_000,
});

export async function reconcileFiles(
  fileA: File,
  fileB: File,
  page = 1,
  limit = 50,
) {
  const form = new FormData();
  form.append('fileA', fileA);
  form.append('fileB', fileB);

  const { data } = await api.post(
    `/reconcile?page=${page}&limit=${limit}`,
    form,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );
  return data.result;
}

export async function uploadFraudFile(file: File) {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post('/fraud-check/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.result;
}

export async function getFlaggedTransactions(params: {
  userId?: string;
  page?: number;
  limit?: number;
}) {
  const { data } = await api.get('/fraud-check', { params });
  return data.result;
}
