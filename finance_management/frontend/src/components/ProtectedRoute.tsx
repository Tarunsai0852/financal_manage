import React, { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/auth-store';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebaseConfig';
import { getCurrentUser } from '../services/authService';

const ProtectedRoute = () => {
  const [isInitializing, setIsInitializing] = useState(true);
  const { isAuthenticated, setUserData } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Use the getCurrentUser function from your authService
          const userData = await getCurrentUser();

          if (userData) {
            // Set user data in your auth store
            setUserData({
              isAuthenticated: true,
              user: {
                id: userData.uid,
                name: userData.name || 'User',
                email: userData.email,
                role: userData.role || 'user'
              }
            });
          } else {
            // No user data found
            setUserData({ isAuthenticated: false, user: null });
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          setUserData({ isAuthenticated: false, user: null });
        }
      } else {
        // No Firebase user is signed in
        setUserData({ isAuthenticated: false, user: null });
      }

      setIsInitializing(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [setUserData]);

  // Show loading state while checking authentication
  if (isInitializing) {
    return <div>Loading...</div>;
  }

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Render child routes if authenticated
  return <Outlet />;
};

export default ProtectedRoute;