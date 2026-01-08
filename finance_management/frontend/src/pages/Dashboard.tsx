import React, { useState, useEffect } from 'react';
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Download, 
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
  BarChart2,
  MoreHorizontal,
  Plus
} from 'lucide-react';
import { motion } from 'framer-motion';

// Import layout and components
import DashboardLayout from '../components/layouts/DashboardLayout';
import StatCard from '../components/ui/StatCard';
import Card from '../components/ui/Card';
import FinanceSummaryChart from '../components/charts/FinanceSummaryChart';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import { Link } from 'react-router-dom';

// Import services
import * as transactionService from '../services/transactionService';
import * as dashboardService from '../services/dashboardService';

// Types
interface Transaction {
  _id: string;
  description: string;
  amount: number;
  date: string;
  category: string;
  type: string;
}

interface FinancialSummary {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  savingsRate: number;
}

interface MonthlyData {
  name: string;
  income: number;
  expenses: number;
}

interface CategorySummary {
  name: string;
  value: number;
}

interface DateRange {
  startDate: string;
  endDate: string;
}

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      when: "beforeChildren",
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 24,
    },
  },
};

const Dashboard = () => {
  // State variables
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [summary, setSummary] = useState<FinancialSummary>({
    totalBalance: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
    savingsRate: 0,
  });
  const [categoryData, setCategoryData] = useState<CategorySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Date range filter state
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0], // First day of current month
    endDate: new Date().toISOString().split('T')[0], // Today
  });
  const [tempDateRange, setTempDateRange] = useState<DateRange>({
    startDate: dateRange.startDate,
    endDate: dateRange.endDate,
  });

  // Active chart type state
  const [activeChartType, setActiveChartType] = useState<'bar' | 'area' | 'stacked'>('area');

  // Fetch all dashboard data based on date range
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch data in parallel using Promise.all with date filters
      const [recentTransactions, summaryData, monthlyChartData, categoryBreakdown] = await Promise.all([
        transactionService.fetchTransactions({
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
          limit: 5
        }),
        dashboardService.fetchSummary({
          startDate: dateRange.startDate,
          endDate: dateRange.endDate
        }),
        dashboardService.fetchMonthlyData({
          startDate: dateRange.startDate,
          endDate: dateRange.endDate
        }),
        dashboardService.fetchCategoryBreakdown({
          startDate: dateRange.startDate,
          endDate: dateRange.endDate
        })
      ]);

      // Ensure default values if data is undefined
      setTransactions(recentTransactions || []);
      setSummary({
        totalBalance: summaryData?.totalBalance || 0,
        monthlyIncome: summaryData?.monthlyIncome || 0,
        monthlyExpenses: summaryData?.monthlyExpenses || 0,
        savingsRate: summaryData?.savingsRate || 0,
      });
      setMonthlyData(monthlyChartData || []);
      setCategoryData(categoryBreakdown || []);

      setLoading(false);
    } catch (err: any) {
      console.error('Error fetching dashboard data:', err);
      setError(err.response?.data?.message || 'Failed to load dashboard data');
      setLoading(false);
    }
  };

  // Apply date range filter
  const applyDateFilter = () => {
    setDateRange({
      startDate: tempDateRange.startDate,
      endDate: tempDateRange.endDate
    });
    setShowDateFilter(false);
  };

  // Download summary report as CSV
  const downloadSummaryReport = () => {
    // Create header row
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Report Period," + dateRange.startDate + " to " + dateRange.endDate + "\n\n";

    // Add summary data
    csvContent += "Summary\n";
    csvContent += "Total Balance,$" + summary.totalBalance.toFixed(2) + "\n";
    csvContent += "Total Income,$" + summary.monthlyIncome.toFixed(2) + "\n";
    csvContent += "Total Expenses,$" + Math.abs(summary.monthlyExpenses).toFixed(2) + "\n";
    csvContent += "Savings Rate," + summary.savingsRate.toFixed(1) + "%\n\n";

    // Add category breakdown
    csvContent += "Expense Breakdown\n";
    csvContent += "Category,Amount\n";

    categoryData.forEach(category => {
      csvContent += category.name + ",$" + category.value.toFixed(2) + "\n";
    });

    csvContent += "\nMonthly Data\n";
    csvContent += "Month,Income,Expenses\n";

    monthlyData.forEach(month => {
      csvContent += month.name + ",$" + month.income.toFixed(2) + ",$" + Math.abs(month.expenses).toFixed(2) + "\n";
    });

    // Add recent transactions
    csvContent += "\nRecent Transactions\n";
    csvContent += "Date,Description,Category,Amount\n";

    transactions.forEach(transaction => {
      const formattedDate = new Date(transaction.date).toLocaleDateString();
      const formattedAmount = (transaction.amount > 0 ? "+" : "") + "$" + Math.abs(transaction.amount).toFixed(2);
      csvContent += formattedDate + "," + transaction.description + "," + transaction.category + "," + formattedAmount + "\n";
    });

    // Create download link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Financial_Summary_${dateRange.startDate}_to_${dateRange.endDate}.csv`);
    document.body.appendChild(link);

    // Trigger download
    link.click();
    document.body.removeChild(link);
  };

  // Set date presets
  const setDatePreset = (preset: string) => {
    const today = new Date();
    let startDate = new Date();
    const endDate = today;

    switch(preset) {
      case 'today':
        startDate = today;
        break;
      case 'yesterday':
        startDate = new Date(today);
        startDate.setDate(today.getDate() - 1);
        break;
      case 'week':
        startDate = new Date(today);
        startDate.setDate(today.getDate() - 7);
        break;
      case 'month':
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        break;
      default:
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
    }

    setTempDateRange({
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0]
    });
  };

  // Fetch data on component mount or date range change
  useEffect(() => {
    fetchDashboardData();
  }, [dateRange.startDate, dateRange.endDate]);

  // Format currency for display
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <DashboardLayout>
      {/* Page header with actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Financial Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Overview of your financial status from {new Date(dateRange.startDate).toLocaleDateString()} to {new Date(dateRange.endDate).toLocaleDateString()}
          </p>
        </div>

        <div className="flex mt-4 sm:mt-0 space-x-3">
          <button
            onClick={() => setShowDateFilter(!showDateFilter)}
            className="flex items-center px-4 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Filter size={16} className="mr-2 text-gray-500" />
            Filter
          </button>

          <button
            onClick={downloadSummaryReport}
            className="flex items-center px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download size={16} className="mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Date filter popover */}
      {showDateFilter && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="bg-white p-4 rounded-lg shadow-lg mb-6 border border-gray-200"
        >
          <h3 className="text-sm font-medium text-gray-700 mb-3">Date Range</h3>
          
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Start Date</label>
              <input
                type="date"
                value={tempDateRange.startDate}
                onChange={(e) => setTempDateRange({...tempDateRange, startDate: e.target.value})}
                className="w-full p-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">End Date</label>
              <input
                type="date"
                value={tempDateRange.endDate}
                onChange={(e) => setTempDateRange({...tempDateRange, endDate: e.target.value})}
                className="w-full p-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            <button
              onClick={() => setDatePreset('today')}
              className="px-3 py-1 text-xs bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
            >
              Today
            </button>
            <button
              onClick={() => setDatePreset('yesterday')}
              className="px-3 py-1 text-xs bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
            >
              Yesterday
            </button>
            <button
              onClick={() => setDatePreset('week')}
              className="px-3 py-1 text-xs bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
            >
              Last 7 days
            </button>
            <button
              onClick={() => setDatePreset('month')}
              className="px-3 py-1 text-xs bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
            >
              This month
            </button>
            <button
              onClick={() => setDatePreset('year')}
              className="px-3 py-1 text-xs bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
            >
              This year
            </button>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              onClick={() => setShowDateFilter(false)}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={applyDateFilter}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Apply Filter
            </button>
          </div>
        </motion.div>
      )}

      {/* Loading and error states */}
      {loading && (
        <div className="flex justify-center items-center h-64">
          <div className="animate-pulse flex flex-col items-center">
            <div className="h-12 w-12 bg-blue-400 rounded-full mb-3"></div>
            <div className="h-4 w-32 bg-gray-300 rounded mb-2"></div>
            <div className="h-3 w-24 bg-gray-200 rounded"></div>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error loading dashboard data</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
              <button 
                className="mt-2 text-sm text-red-800 font-medium underline"
                onClick={fetchDashboardData}
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {!loading && !error && (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Stats cards */}
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
            variants={itemVariants}
          >
            <StatCard 
              title="Total Balance"
              value={summary.totalBalance}
              icon={<Wallet size={20} />}
              subtitle="Current financial balance"
              colorScheme="primary"
              variant="gradient"
            />
            
            <StatCard 
              title="Monthly Income"
              value={summary.monthlyIncome}
              icon={<TrendingUp size={20} />}
              subtitle="Total for selected period"
              trend={summary.monthlyIncome > 0 ? { value: 8.2, isPositive: true } : undefined}
              colorScheme="success"
              variant="default"
            />
            
            <StatCard 
              title="Monthly Expenses"
              value={Math.abs(summary.monthlyExpenses)}
              icon={<TrendingDown size={20} />}
              subtitle="Total for selected period"
              trend={summary.monthlyExpenses < 0 ? { value: 3.1, isPositive: false } : undefined}
              colorScheme="danger"
              variant="default"
            />
            
            <StatCard 
              title="Savings Rate"
              value={summary.savingsRate}
              valueSuffix="%"
              icon={<PieChart size={20} />}
              subtitle="Of total income"
              colorScheme="warning"
              variant="default"
            />
          </motion.div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Income vs Expenses Chart */}
            <motion.div variants={itemVariants} className="lg:col-span-2">
              <Card 
                title="Income vs Expenses"
                variant="elevated"
                className="h-full"
                actionIcon={
                  <div className="flex items-center space-x-2">
                    <button 
                      onClick={() => setActiveChartType('bar')}
                      className={`p-1 rounded ${activeChartType === 'bar' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      <BarChart2 size={16} />
                    </button>
                    <button 
                      onClick={() => setActiveChartType('area')}
                      className={`p-1 rounded ${activeChartType === 'area' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      <TrendingUp size={16} />
                    </button>
                    <button 
                      onClick={() => setActiveChartType('stacked')}
                      className={`p-1 rounded ${activeChartType === 'stacked' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      <MoreHorizontal size={16} />
                    </button>
                  </div>
                }
              >
                <div className="h-80">
                  <FinanceSummaryChart 
                    data={monthlyData}
                    height={320}
                    chartType={activeChartType}
                    showBalance={activeChartType === 'bar'}
                  />
                </div>
              </Card>
            </motion.div>

            {/* Expense Categories */}
            <motion.div variants={itemVariants}>
              <Card 
                title="Expense Categories"
                variant="elevated"
                className="h-full"
                actionIcon={<MoreHorizontal size={18} className="text-gray-400" />}
              >
                <div className="h-80">
                  <CategoryPieChart 
                    data={categoryData}
                    height={320}
                    variant="donut"
                    showLegend={true}
                  />
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Recent Transactions & Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Transactions */}
            <motion.div variants={itemVariants} className="lg:col-span-2">
              <Card 
                title="Recent Transactions"
                variant="elevated"
                className="h-full"
                actionIcon={
                  <Link to="/transactions" className="text-blue-600 text-sm font-medium hover:text-blue-800">
                    View All
                  </Link>
                }
              >
                <div className="space-y-4">
                  {transactions.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500 text-sm">No recent transactions</p>
                    </div>
                  ) : (
                    transactions.map((transaction) => (
                      <div key={transaction._id} className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className={`w-10 h-10 rounded-full mr-3 flex items-center justify-center 
                          ${transaction.type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}
                        >
                          {transaction.type === 'income' ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{transaction.description}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(transaction.date).toLocaleDateString()} • {transaction.category}
                          </p>
                        </div>
                        <div className={`text-right ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                          <span className="text-sm font-semibold">
                            {transaction.type === 'income' ? '+' : '-'}{formatCurrency(Math.abs(transaction.amount))}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </motion.div>

            {/* Quick Actions */}
            <motion.div variants={itemVariants}>
              <Card 
                title="Quick Actions"
                variant="elevated"
                className="h-full"
              >
                <div className="space-y-3">
                  <Link to="/transactions/add" className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-3">
                      <Plus size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Add Transaction</p>
                      <p className="text-xs text-gray-500">Record a new expense or income</p>
                    </div>
                  </Link>
                  
                  <Link to="/budget" className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mr-3">
                      <PieChart size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Manage Budgets</p>
                      <p className="text-xs text-gray-500">Set and track spending limits</p>
                    </div>
                  </Link>
                  
                  <Link to="/savings-goals" className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                      <Target size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Savings Goals</p>
                      <p className="text-xs text-gray-500">Track progress towards your goals</p>
                    </div>
                  </Link>
                  
                  <Link to="/budget-prediction" className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mr-3">
                      <Calendar size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Budget Prediction</p>
                      <p className="text-xs text-gray-500">Forecast future finances</p>
                    </div>
                  </Link>
                </div>
              </Card>
            </motion.div>
          </div>
        </motion.div>
      )}
    </DashboardLayout>
  );
};

export default Dashboard;