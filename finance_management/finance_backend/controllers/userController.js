import { db } from "../config/firebase.js";
import admin from 'firebase-admin';

const userController = {
  /**
   * Get user profile information
   */
  getProfile: async (req, res) => {
    try {
      const userId = req.user.uid;
      console.log(`📘 Fetching profile for user: ${userId}`);
      
      const userDoc = await db.collection('users').doc(userId).get();
      
      if (!userDoc.exists) {
        return res.status(404).json({ error: "User profile not found" });
      }
      
      const userData = userDoc.data();
      
      // Don't return sensitive information like password hash
      const safeUserData = {
        name: userData.name,
        email: userData.email,
        // Add other non-sensitive fields you want to return
      };
      
      console.log(`✅ Profile fetched successfully for user: ${userId}`);
      return res.status(200).json(safeUserData);
    } catch (error) {
      console.error("Error fetching user profile:", error);
      return res.status(500).json({ error: "Failed to fetch user profile" });
    }
  },

  /**
   * Update user profile information
   */
  updateProfile: async (req, res) => {
    try {
      const userId = req.user.uid;
      const { name, email } = req.body;
      
      console.log(`📝 Updating profile for user: ${userId}`);
      console.log(`Updated data: ${JSON.stringify({ name, email })}`);
      
      // Update user document in Firestore
      await db.collection('users').doc(userId).update({
        name,
        email,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      // If email is changed, update Auth record too
      if (email && email !== req.user.email) {
        await admin.auth().updateUser(userId, { email });
        console.log(`📧 User email updated in Auth: ${email}`);
      }
      
      console.log(`✅ Profile updated successfully for user: ${userId}`);
      return res.status(200).json({ message: "Profile updated successfully" });
    } catch (error) {
      console.error("Error updating user profile:", error);
      
      // Handle specific Firebase errors
      if (error.code === 'auth/email-already-exists') {
        return res.status(400).json({ error: "Email already in use" });
      }
      
      return res.status(500).json({ error: "Failed to update profile" });
    }
  },

  /**
   * Update user password
   */
  
};

export default userController;