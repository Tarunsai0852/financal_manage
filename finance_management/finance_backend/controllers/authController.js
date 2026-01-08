import { db } from '../config/firebase.js';
import bcrypt from 'bcrypt';

/**
 * Register user in the backend
 * This synchronizes Firebase Authentication user with our backend
 */
export const register = async (req, res) => {
  try {
    const { name, email } = req.body;
    const uid = req.body.uid; // Get UID from the request body instead of req.user
    
    // Store user data in Firestore without password (Firebase handles auth)
    await db.collection('users').doc(uid).set({
      name,
      email,
      lastLogin: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    }, { merge: true });
    
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

/**
 * Login handler for backend
 * Updates user's last login timestamp
 */
export const login = async (req, res) => {
  try {
    const { uid } = req.user;
    
    // Update last login timestamp
    await db.collection('users').doc(uid).update({
      lastLogin: new Date().toISOString(),
    });
    
    res.status(200).json({ message: 'Login recorded successfully' });
  } catch (error) {
    console.error('Login record error:', error);
    res.status(500).json({ message: 'Server error recording login' });
  }
};

/**
 * Logout handler for backend
 * Could be used to update user status or session info
 */
export const logout = async (req, res) => {
  try {
    // Optional: Track logout or handle any server-side session cleanup
    res.status(200).json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Server error during logout' });
  }
};
