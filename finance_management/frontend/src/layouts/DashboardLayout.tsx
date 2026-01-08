import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowRightLeft,
  PiggyBank,
  UserCircle,
  CreditCard,
  TrendingUp,
  LogOut,
  Calculator  // Added for Budget Prediction
} from 'lucide-react';
import { useAuthStore } from '../store/auth-store';

const navigation = [
  {
    name: 'Dashboard',
    href: '/',
    icon: LayoutDashboard
  },
  {
    name: 'Transactions',
    href: '/transactions',
    icon: ArrowRightLeft
  },
  {
    name: 'Budgets',
    href: '/budgets',
    icon: PiggyBank  // Kept PiggyBank for Budgets
  },
  {
    name: 'Saving Goals',
    href: '/SavingGoalsPage',
    icon: TrendingUp
  },
  {
    name: 'Add/Remove Cards',
    href: '/AddRemoveCardsPage',
    icon: CreditCard
  },
  {
    name: 'Budgets Prediction',
    href: '/BudgetPredictionPage',
    icon: Calculator  // Changed to Calculator for Budget Prediction
  },
  {
    name: 'Profile',
    href: '/profile',
    icon: UserCircle
  }
];

export default function DashboardLayout() {
  const location = useLocation();
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Get the current page title based on location
  const getCurrentPageTitle = () => {
    const route = navigation.find(item => item.href === location.pathname);
    return route ? route.name : 'Dashboard';
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Fixed header that stays visible when scrolling */}
      <header className="fixed top-0 left-0 right-0 bg-[#7A9BE4] text-white z-50 h-16">
        <div className="container mx-auto px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold">Finance Management</h1>
            <h1 className="text-2xl font-bold">
  <span className="font-medium">{getCurrentPageTitle()}</span>
</h1>

          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="text-white p-2 rounded-md lg:hidden"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>
      </header>

      <div className="flex flex-1 relative pt-16"> {/* Added pt-16 to account for fixed header height */}
        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* Sidebar - moved above main content in the DOM */}
        <aside className={`
          fixed top-16 left-0 bottom-0 w-64 bg-white shadow-lg z-30
          transition-transform duration-300
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}>
          <div className="p-6 h-full flex flex-col">
            <div className="mb-6 flex items-center justify-end lg:hidden">
              <button
                className="text-gray-600"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                &times;
              </button>
            </div>

            {/* Navigation */}
            <nav className="space-y-2 flex-grow">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;

                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`flex items-center gap-3 px-4 py-2 rounded-lg text-base font-medium transition-colors duration-200 ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            {/* User Profile and Logout */}
            <div className="border-t pt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                  <UserCircle className="h-6 w-6 text-gray-500" />
                </div>
                <div>
                  <p className="text-sm font-medium">{user?.name || 'User Name'}</p>
                  <p className="text-xs text-gray-500">{user?.email || 'user@example.com'}</p>
                </div>
              </div>
              <button
                onClick={() => logout()}
                className="flex items-center gap-3 w-full px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                <LogOut className="h-5 w-5" />
                Sign Out
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 lg:ml-64 bg-[#F5F5F5] min-h-screen">
          <div className="p-4 lg:p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}