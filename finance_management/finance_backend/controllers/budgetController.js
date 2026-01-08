import { db } from "../config/firebase.js";
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where 
} from "firebase/firestore";

/**
 * @desc Add a new budget
 */
export const addBudget = async (req, res) => {
  try {
    const { category, limit, period } = req.body;
    const userId = req.user.id; 

    const budgetRef = collection(db, "budgets");

    // Check if a budget already exists for this category
    const existingBudgetQuery = query(
      budgetRef,
      where("userId", "==", userId),
      where("category", "==", category)
    );
    const existingBudgetSnapshot = await getDocs(existingBudgetQuery);

    if (!existingBudgetSnapshot.empty) {
      return res.status(400).json({ message: "Budget already exists for this category" });
    }

    // Add budget with Firestore auto-generated ID
    const newBudgetRef = await addDoc(budgetRef, { 
      userId, 
      category, 
      limit, 
      period: period || "monthly" 
    });

    res.status(201).json({ 
      message: "Budget added successfully", 
      budget: { id: newBudgetRef.id, userId, category, limit, period }
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc Get all budgets for the logged-in user
 */
export const getBudgets = async (req, res) => {
  try {
    const userId = req.user.id;
    const budgetsQuery = query(collection(db, "budgets"), where("userId", "==", userId));
    const budgetsSnapshot = await getDocs(budgetsQuery);

    let budgets = [];
    
    for (const budgetDoc of budgetsSnapshot.docs) {
      const budget = { id: budgetDoc.id, ...budgetDoc.data() };

      // Get transactions related to this budget
      const transactionsQuery = query(
        collection(db, "transactions"),
        where("userId", "==", userId),
        where("category", "==", budget.category)
      );
      const transactionsSnapshot = await getDocs(transactionsQuery);

      const spent = transactionsSnapshot.docs.reduce((sum, txnDoc) => sum + txnDoc.data().amount, 0);
      const absSpent = Math.abs(spent);
      
      budgets.push({ 
        ...budget, 
        spent, 
        percentageSpent: (absSpent / budget.limit) * 100 
      });
    }
    
    res.json(budgets);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc Update a budget
 */
export const updateBudget = async (req, res) => {
  try {
    const { id } = req.params; // Firestore UID from request params
    const { category, limit, period } = req.body;
    const userId = req.user.id;

    const budgetRef = doc(db, "budgets", id);
    const budgetSnapshot = await getDoc(budgetRef);

    if (!budgetSnapshot.exists()) {
      return res.status(404).json({ message: "Budget not found" });
    }

    const budget = budgetSnapshot.data();

    // Prevent duplicate categories for the same user
    if (category !== budget.category) {
      const existingBudgetQuery = query(
        collection(db, "budgets"),
        where("userId", "==", userId),
        where("category", "==", category)
      );
      const existingBudgetSnapshot = await getDocs(existingBudgetQuery);

      if (!existingBudgetSnapshot.empty) {
        return res.status(400).json({ message: "Budget already exists for this category" });
      }
    }

    // Update the budget
    await updateDoc(budgetRef, { category, limit, period: period || "monthly" });

    res.json({ message: "Budget updated successfully", id, category, limit, period });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc Delete a budget
 */
export const deleteBudget = async (req, res) => {
  try {
    const { id } = req.params; // Firestore UID from request params

    const budgetRef = doc(db, "budgets", id);
    await deleteDoc(budgetRef);

    res.json({ message: "Budget deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc Check budget usage and send alerts
 */
export const checkBudget = async (req, res) => {
  try {
    const userId = req.user.id;
    const budgetsQuery = query(collection(db, "budgets"), where("userId", "==", userId));
    const budgetsSnapshot = await getDocs(budgetsQuery);

    let alerts = [];

    for (const budgetDoc of budgetsSnapshot.docs) {
      const budget = budgetDoc.data();

      // Get all transactions for this budget category
      const transactionsQuery = query(
        collection(db, "transactions"),
        where("userId", "==", userId),
        where("category", "==", budget.category)
      );
      const transactionsSnapshot = await getDocs(transactionsQuery);

      const totalSpent = transactionsSnapshot.docs.reduce((sum, txnDoc) => sum + txnDoc.data().amount, 0);
      const absTotalSpent = Math.abs(totalSpent);

      if (absTotalSpent > budget.limit) {
        alerts.push({
          category: budget.category,
          message: `Budget exceeded for ${budget.category}`,
          spent: totalSpent,
          limit: budget.limit,
          percentage: ((absTotalSpent / budget.limit) * 100).toFixed(1)
        });
      } else if (absTotalSpent > budget.limit * 0.8) {
        alerts.push({
          category: budget.category,
          message: `Approaching budget limit for ${budget.category}`,
          spent: totalSpent,
          limit: budget.limit,
          percentage: ((absTotalSpent / budget.limit) * 100).toFixed(1)
        });
      }
    }

    res.json({ alerts });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};