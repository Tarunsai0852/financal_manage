// src/store/auth-store.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getCurrentUser, logout } from '../services/authService';

// Define the store types
export type User = {
  id: string;
  name: string;
  email: string;
  role?: string;
};

export type AuthState = {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  error: string | null;

  // Actions
  setUserData: (data: Partial<AuthState>) => void;
  clearUserData: () => void;
  loadUserData: () => Promise<void>;
  logout: () => Promise<void>;
};

// Create the store
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      isLoading: false,
      user: null,
      error: null,

      // Set user data after login
      setUserData: (data) => set((state) => ({ ...state, ...data })),

      // Clear user data (used for logout)
      clearUserData: () => set({
        isAuthenticated: false,
        user: null,
        error: null
      }),

      // Load user data from Firebase on app init
      loadUserData: async () => {
        try {
          set({ isLoading: true, error: null });
          const userData = await getCurrentUser();

          if (userData) {
            set({
              isAuthenticated: true,
              user: {
                id: userData.uid,
                name: userData.name || 'User',
                email: userData.email,
                role: userData.role || 'user'
              },
              isLoading: false
            });
          } else {
            set({
              isAuthenticated: false,
              user: null,
              isLoading: false
            });
          }
        } catch (error) {
          console.error('Error loading user data:', error);
          set({
            isAuthenticated: false,
            user: null,
            error: error.message,
            isLoading: false
          });
        }
      },

      // Logout from Firebase and clear store
      logout: async () => {
        try {
          set({ isLoading: true });
          await logout();
          set({
            isAuthenticated: false,
            user: null,
            error: null,
            isLoading: false
          });
        } catch (error) {
          console.error('Logout error:', error);
          set({
            error: error.message,
            isLoading: false
          });
        }
      }
    }),
    {
      name: 'auth-storage',
      // Only persist these fields
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user
      }),
    }
  )
);