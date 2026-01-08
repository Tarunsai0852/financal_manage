import { db } from "../config/firebase.js";
import { checkBudgetAlerts } from "../utils/budgetAlerts.js";

// Helper function to convert date to Firestore Timestamp

const toFirestoreTimestamp = (date) => {
  if (!date) return new Date();
  
  // If it's already a Firestore Timestamp, return as-is
  if (date.toDate) return date;
  
  // If it's a string or number, create a new Date
  const dateObj = new Date(date);
  return dateObj;
};

// 🚀 **Add a Transaction**
const getCurrentBalance = async (userId) => {
  try {
    const transactionsQuery = db.collection("transactions").where("userId", "==", userId);
    const transactionsSnapshot = await transactionsQuery.get();
    
    let balance = 0;
    transactionsSnapshot.forEach(doc => {
      const transaction = doc.data();
      balance += Number(transaction.amount);
    });
    
    return balance;
  } catch (error) {
    console.error("Error calculating balance:", error);
    return 0;
  }
};

export const addTransaction = async (req, res) => {
  try {
    const { amount, category, description, date, type } = req.body;
    const userId = req.user.uid;

    // Convert amount to number
    const transactionAmount = Number(amount);
    
    // Get current balance
    const currentBalance = await getCurrentBalance(userId);
    
    // Check if this transaction would make balance negative (only for expenses)
    if (type === 'expense' && (currentBalance - Math.abs(transactionAmount) < 0)) {
      return res.status(400).json({ 
        message: "This transaction would make your balance negative. Please add funds first.",
        currentBalance,
        requiredBalance: Math.abs(transactionAmount)
      });
    }

    const transactionRef = db.collection("transactions");

    // Add transaction with Firestore auto-generated ID
    const newTransactionRef = await transactionRef.add({ 
      userId, 
      amount: transactionAmount, 
      category, 
      description, 
      date: date ? new Date(date) : new Date(),
      type: type || 'expense',
      createdAt: new Date()
    });

    // Check budget status and send alert if needed
    await checkBudgetAlerts(userId);

    res.status(201).json({ 
      message: "Transaction added successfully", 
      transaction: { 
        id: newTransactionRef.id, 
        userId, 
        amount: transactionAmount, 
        category, 
        description, 
        date,
        type: type || 'expense'
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// 🚀 **Get Transactions with Filters and Ordering**
export const getTransactions = async (req, res) => {
  try {
    const userId = req.user?.uid;

    // Ensure userId is present
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    // Create a base query for the user's transactions
    let transactionsQuery = db.collection("transactions").where("userId", "==", userId);

    // Extract filters from query parameters
    const { startDate, endDate, category, type } = req.query;

    // Apply date range filter if provided
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      transactionsQuery = transactionsQuery
        .where("date", ">=", start) // filter by start date
        .where("date", "<=", end);   // filter by end date
    }

    // Apply category and type filters if provided
    if (category) {
      transactionsQuery = transactionsQuery.where("category", "==", category);
    }
    if (type) {
      transactionsQuery = transactionsQuery.where("type", "==", type);
    }

    // Order by date descending
    transactionsQuery = transactionsQuery.orderBy("date", "desc");

    // Get the query snapshot
    const transactionsSnapshot = await transactionsQuery.get();
    
    // Map through the documents and format the results
    const transactions = transactionsSnapshot.docs.map(doc => {
      const data = doc.data();
      return { 
        id: doc.id, 
        ...data,
        // Convert Firestore Timestamp to Date if needed
        date: data.date?.toDate ? data.date.toDate() : data.date,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt
      };
    });

    // Send back the formatted transactions as a JSON response
    res.json(transactions);
  } catch (error) {
    console.error("❌ Error fetching transactions:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// 🚀 **Update a Transaction**
export const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const { description, date, type, amount, category } = req.body;
    const userId = req.user?.uid;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const transactionRef = db.collection("transactions").doc(id);
    const transactionDoc = await transactionRef.get();

    if (!transactionDoc.exists) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    const transaction = transactionDoc.data();
    if (transaction.userId !== userId) {
      return res.status(403).json({ message: "Not authorized to update this transaction" });
    }

    const transactionAmount = Number(amount);
    
    // For expense updates, check if it would make balance negative
    if (type === 'expense') {
      const currentBalance = await getCurrentBalance(userId);
      const originalAmount = Number(transaction.amount);
      
      // Calculate what the new balance would be
      const newBalance = currentBalance + originalAmount - Math.abs(transactionAmount);
      
      if (newBalance < 0) {
        return res.status(400).json({ 
          message: "This update would make your balance negative. Please adjust the amount.",
          currentBalance,
          requiredBalance: Math.abs(transactionAmount)
        });
      }
    }

    const updatedTransaction = {
      description,
      date: toFirestoreTimestamp(date),
      type: type || transaction.type,
      amount: transactionAmount,
      category,
      updatedAt: new Date()
    };

    await transactionRef.update(updatedTransaction);

    await checkBudgetAlerts(userId);

    res.json({ 
      message: "Transaction updated successfully", 
      transaction: { 
        id, 
        ...updatedTransaction,
        date: updatedTransaction.date.toDate ? updatedTransaction.date.toDate() : updatedTransaction.date
      } 
    });
  } catch (error) {
    console.error("❌ Error updating transaction:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// 🚀 **Delete a Transaction**
export const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.uid;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const transactionRef = db.collection("transactions").doc(id);
    const transactionDoc = await transactionRef.get();

    if (!transactionDoc.exists) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    const transaction = transactionDoc.data();
    if (transaction.userId !== userId) {
      return res.status(403).json({ message: "Not authorized to delete this transaction" });
    }

    await transactionRef.delete();

    await checkBudgetAlerts(userId);

    res.json({ message: "Transaction deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting transaction:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};