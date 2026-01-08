import React, { useState, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutGrid, 
  BarChart2, 
  PieChart, 
  Settings, 
  LogOut, 
  User, 
  Menu, 
  X, 
  Home, 
  CreditCard, 
  Target, 
  PiggyBank
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../../utils/cn';

interface DashboardLayoutProps {
  children: ReactNode;
}

// Navigation items definition
const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: <Home size={20} /> },
  { name: 'Transactions', href: '/transactions', icon: <CreditCard size={20} /> },
  { name: 'Budget', href: '/budget', icon: <PieChart size={20} /> },
  { name: 'Analytics', href: '/analytics', icon: <BarChart2 size={20} /> },
  { name: 'Savings Goals', href: '/savings-goals', icon: <Target size={20} /> },
  { name: 'Budget Prediction', href: '/budget-prediction', icon: <PiggyBank size={20} /> },
];

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Toggle sidebar visibility
  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

  // Animation variants
  const sidebarVariants = {
    open: { 
      x: 0,
      transition: { 
        type: 'spring', 
        stiffness: 300, 
        damping: 30 
      }
    },
    closed: { 
      x: '-100%',
      transition: { 
        type: 'spring', 
        stiffness: 300, 
        damping: 30 
      }
    }
  };

  // Page transition variants
  const pageTransition = {
    initial: { opacity: 0, y: 8 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.4 }
    },
    exit: { opacity: 0, y: 8 }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile sidebar toggle */}
      <div className="fixed z-20 top-4 left-4 md:hidden">
        <button
          onClick={toggleSidebar}
          className="p-2 bg-white rounded-full shadow-md text-gray-600 hover:text-blue-600 transition-colors"
        >
          {isSidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-20 z-10 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <AnimatePresence>
        <motion.aside
          className={cn(
            "fixed md:static inset-y-0 left-0 w-64 bg-white shadow-lg z-20 flex flex-col",
            "md:translate-x-0 md:shadow-none md:border-r md:border-gray-200 h-full"
          )}
          initial={false}
          animate={isSidebarOpen ? 'open' : 'closed'}
          variants={sidebarVariants}
        >
          {/* Logo and brand */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-md bg-blue-600 flex items-center justify-center">
                <LayoutGrid size={16} className="text-white" />
              </div>
              <span className="text-lg font-semibold text-gray-800">Finance Manager</span>
            </div>
          </div>

          {/* Navigation links */}
          <nav className="flex-1 py-6 px-4 space-y-1">
            {navItems.map((item) => (
              <Link 
                key={item.name}
                to={item.href} 
                className={cn(
                  "flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                  location.pathname === item.href 
                    ? "bg-blue-50 text-blue-700" 
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                )}
                onClick={() => setSidebarOpen(false)}
              >
                <span className="mr-3 text-gray-500">{item.icon}</span>
                {item.name}
                
                {location.pathname === item.href && (
                  <div className="w-1 h-6 bg-blue-600 rounded-full absolute right-0" />
                )}
              </Link>
            ))}
          </nav>

          {/* User section */}
          <div className="p-4 border-t border-gray-200 mt-auto">
            <div className="flex items-center p-2">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                <User size={18} className="text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-gray-800">John Doe</h3>
                <p className="text-xs text-gray-500">john.doe@example.com</p>
              </div>
            </div>
            
            {/* Action buttons */}
            <div className="grid grid-cols-2 gap-2 mt-4">
              <Link 
                to="/profile" 
                className="flex items-center justify-center py-2 px-3 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                <Settings size={16} className="mr-2" /> Profile
              </Link>
              <Link 
                to="/logout" 
                className="flex items-center justify-center py-2 px-3 text-sm text-red-700 bg-red-50 rounded-md hover:bg-red-100 transition-colors"
              >
                <LogOut size={16} className="mr-2" /> Logout
              </Link>
            </div>
          </div>
        </motion.aside>
      </AnimatePresence>

      {/* Main content */}
      <motion.main 
        className="flex-1 p-4 md:p-8 overflow-auto"
        initial="initial"
        animate="animate"
        exit="exit"
        variants={pageTransition}
      >
        {children}
      </motion.main>
    </div>
  );
};

export default DashboardLayout; 