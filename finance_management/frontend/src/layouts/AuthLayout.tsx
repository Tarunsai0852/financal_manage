import React from 'react';
import { Outlet } from 'react-router-dom';
import { WalletCards } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-6">
      <div className="max-w-md w-full space-y-8 p-4 sm:p-8 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <WalletCards className="mx-auto h-12 w-12 text-primary" />

          <p className="mt-2 text-sm text-gray-600">Manage your finances with ease</p>
        </div>
        <Outlet />
      </div>
    </div>
  );
}