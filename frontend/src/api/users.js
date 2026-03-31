import api from './axios';

export async function getUserProfile() {
  const response = await api.get('/api/users/profile');
  return response.data;
}

export async function updateUserProfile(email, bio) {
  const response = await api.put('/api/users/profile', { email, bio });
  return response.data;
}
