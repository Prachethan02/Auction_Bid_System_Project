import api from './axios';

export async function getUserProfile() {
  const response = await api.get('/users/profile');
  return response.data;
}

export async function updateUserProfile(email, bio) {
  const response = await api.put('/users/profile', { email, bio });
  return response.data;
}
