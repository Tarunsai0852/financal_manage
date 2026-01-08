import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';

// Initialize Firestore
const db = getFirestore();

// Get financial summary
export const getSummary = async (req, res) => {
  try {
    const userId = req.user.uid;
    
    // Get current month's start and end date
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    // Get all transactions for calculating total balance
    const allTransactionsSnapshot = await db.collection('transactions').where('userId', '==', userId).get();
    const allTransactions = allTransactionsSnapshot.docs.map(doc => doc.data());
    
    // Get current month's transactions
    const monthlyTransactionsSnapshot = await db.collection('transactions')
      .where('userId', '==', userId)
      .where('date', '>=', startOfMonth)
      .where('date', '<=', endOfMonth)
      .get();
    
    const monthlyTransactions = monthlyTransactionsSnapshot.docs.map(doc => doc.data());
    
    // Calculate summary metrics
    let totalBalance = allTransactions.reduce((sum, t) => sum + t.amount, 0);
    let monthlyIncome = 0;
    let monthlyExpenses = 0;
    
    monthlyTransactions.forEach(t => {
      if (t.amount > 0) {
        monthlyIncome += t.amount;
      } else {
        monthlyExpenses += Math.abs(t.amount);
      }
    });
    
    // Calculate savings rate if income exists
    const savingsRate = monthlyIncome > 0 
      ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100 
      : 0;
    
      res.json({
        totalBalance: totalBalance || 0,
        monthlyIncome: monthlyIncome || 0,
        monthlyExpenses: monthlyExpenses || 0,
        savingsRate: savingsRate || 0
      });
  } catch (err) {
    console.error('Error getting financial summary:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get monthly income and expense data for chart
export const getMonthlyData = async (req, res) => {
  try {
    const userId = req.user.uid;
    
    // Get the last 6 months
    const now = new Date();
    const monthlyData = [];
    
    for (let i = 5; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      
      // Get month name
      const monthName = month.toLocaleString('default', { month: 'short' });
      
      // Get transactions for this month
      const transactionsSnapshot = await db.collection('transactions')
        .where('userId', '==', userId)
        .where('date', '>=', month)
        .where('date', '<=', monthEnd)
        .get();
      
      const transactions = transactionsSnapshot.docs.map(doc => doc.data());
      
      let income = 0;
      let expenses = 0;
      
      transactions.forEach(t => {
        if (t.amount > 0) {
          income += t.amount;
        } else {
          expenses += Math.abs(t.amount);
        }
      });
      
      monthlyData.push({ name: monthName, income, expenses });
    }
    
    res.json(monthlyData);
  } catch (err) {
    console.error('Error getting monthly data:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get expense breakdown by category
export const getCategoryBreakdown = async (req, res) => {
  try {
    const userId = req.user.uid;
    
    // Get current month expenses only
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    const transactionsSnapshot = await db.collection('transactions')
      .where('userId', '==', userId)
      .where('date', '>=', startOfMonth)
      .where('date', '<=', endOfMonth)
      .where('amount', '<', 0) // Only expenses
      .get();
    
    const transactions = transactionsSnapshot.docs.map(doc => doc.data());
    
    // Group by category
    const categories = {};
    
    transactions.forEach(t => {
      const amount = Math.abs(t.amount);
      categories[t.category] = (categories[t.category] || 0) + amount;
    });
    
    // Convert to array for chart
    const categoryData = Object.keys(categories).map(name => ({
      name,
      value: categories[name]
    }));
    
    res.json(categoryData);
  } catch (err) {
    console.error('Error getting category breakdown:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
