// src/services/authService.js
import axios from "axios";
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebaseConfig"; // Import from your config file

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Helper function to get Firebase token - this is the function your other services use
export const getFirebaseToken = async () => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated");

  const token = await user.getIdToken(true);
  return token;
};

// Register new user
export const register = async ({ name, email, password }) => {
  try {
    // 1. Create user in Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // 2. Store additional user data in Firestore
    await setDoc(doc(db, "users", user.uid), {
      name,
      email,
      createdAt: new Date().toISOString(),
      role: "user"
    });

    // 3. Call backend to sync user data - pass the UID
    const token = await getFirebaseToken();
    await axios.post(`${API_URL}/auth/register`, {
      name,
      email,
      uid: user.uid  // Send UID to your backend
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });

    return { userId: user.uid, email: user.email, name };
  } catch (error) {
    console.error("Registration error:", error);
    throw error;
  }
};
// Login user
export const login = async ({ email, password }) => {
  try {
    // 1. Sign in with Firebase Authentication
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // 2. Get user data from Firestore
    const userDoc = await getDoc(doc(db, "users", user.uid));
    const userData = userDoc.exists() ? userDoc.data() : { name: "User" };

    // 3. Notify backend about login
    const token = await getFirebaseToken();
    await axios.post(`${API_URL}/auth/login`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });

    return {
      userId: user.uid,
      email: user.email,
      name: userData.name,
      role: userData.role || "user"
    };
  } catch (error) {
    console.error("Login error:", error);
    throw error;
  }
};

// Logout user
export const logout = async () => {
  try {
    // Try to notify backend before signing out
    try {
      const token = await getFirebaseToken();
      await axios.post(`${API_URL}/auth/logout`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (error) {
      // If token is invalid or expired, just continue with client-side logout
      console.warn("Backend logout failed, continuing with client-side logout");
    }

    // Then sign out from Firebase
    await signOut(auth);
    return true;
  } catch (error) {
    console.error("Logout error:", error);
    throw error;
  }
};

// Reset password
export const resetPassword = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
    return true;
  } catch (error) {
    console.error("Password reset error:", error);
    throw error;
  }
};

// Get current user with Firestore data
export const getCurrentUser = async () => {
  const user = auth.currentUser;
  if (!user) return null;
  
  try {
    const userDoc = await getDoc(doc(db, "users", user.uid));
    if (userDoc.exists()) {
      return {
        uid: user.uid,
        email: user.email,
        ...userDoc.data()
      };
    }
    return {
      uid: user.uid,
      email: user.email
    };
  } catch (error) {
    console.error("Error fetching user data:", error);
    return {
      uid: user.uid,
      email: user.email
    };
  }
};