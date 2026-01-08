// services/auth-service.js
import { getAuth } from 'firebase/auth';
import axios from 'axios';

export const getFirebaseToken = async () => {
  const auth = getAuth();
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated");

  const token = await user.getIdToken(true);
  return token;
};


const API_URL = 'http://localhost:5000/api';

export const ProfileService = {
  updateProfile: async (profileData) => {
    const token = await getFirebaseToken();

    return axios.put(`${API_URL}/user/profile`, profileData, {
      headers: { Authorization: `Bearer ${token}` }
    });
  },


  getUserProfile: async () => {
    const token = await getFirebaseToken();

    return axios.get(`${API_URL}/user/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }
};