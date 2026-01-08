import React, { useState, useEffect } from 'react';
import { Plus, TrendingUp, Edit, Trash2, BarChart2 } from 'lucide-react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { db } from '../services/firebaseConfig'; // Adjust the path to your Firebase config
import BudgetForm from './BudgetForm';
import BudgetChart from './BudgetChart';

export default function Budget() {
  const [budgets, setBudgets] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [showStats, setShowStats] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
 useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
        fetchBudgets(user.uid);
      } else {
        setCurrentUser(null);
        setBudgets([]);
        setLoading(false);
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);
  // Fetch budgets from the API
  const fetchBudgets = async (userId) => {
  try {
    setLoading(true);

    // Query budgets for the current user
    const budgetQuery = query(
      collection(db, 'budgets'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(budgetQuery);

    // Get all budgets first
    let fetchedBudgets = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Now for each budget, fetch related transactions to calculate spent amount
    for (let budget of fetchedBudgets) {
      const transactionsQuery = query(
        collection(db, 'transactions'),
        where('userId', '==', userId),
        where('category', '==', budget.category)
      );

      const transactionsSnapshot = await getDocs(transactionsQuery);

      // Calculate total spent for this budget category
      const spent = transactionsSnapshot.docs.reduce(
        (sum, txnDoc) => sum - txnDoc.data().amount,
        0
      );

      // Add spent amount to budget object
      budget.spent = spent;
    }

    setBudgets(fetchedBudgets);
    setError(null);
  } catch (err) {
    console.error('Error fetching budgets:', err);
    setError('Failed to fetch budgets');
  } finally {
    setLoading(false);
  }
};

  const handleAddBudget = async (budgetData) => {
    if (!currentUser) {
      setError('You must be logged in to add a budget');
      return;
    }

    try {
      // Prepare budget data with user ID and timestamps
      const budgetPayload = {
        userId: currentUser.uid,
        category: budgetData.category,
        limit: parseFloat(budgetData.limit),
        period: budgetData.period,
        createdAt: new Date(),
        updatedAt: new Date(),
        spent: 0 // Initialize spent amount
      };

      // If editing an existing budget
      if (budgetData.id) {
        const budgetRef = doc(db, 'budgets', budgetData.id);

        // Update existing budget
        await updateDoc(budgetRef, {
          ...budgetPayload,
          updatedAt: new Date()
        });

        // Update local state
        setBudgets(budgets.map(budget =>
          budget.id === budgetData.id
            ? { ...budgetPayload, id: budgetData.id }
            : budget
        ));
      }
      // Adding a new budget
      else {
        // Add new budget to Firestore
        const docRef = await addDoc(collection(db, 'budgets'), budgetPayload);

        // Add to local state
        setBudgets([
          { ...budgetPayload, id: docRef.id },
          ...budgets
        ]);
      }

      // Reset form state
      setShowForm(false);
      setEditingBudget(null);
    } catch (err) {
      console.error('Error during budget operation:', err);
      setError(err.message);
    }
  };

  const handleDeleteBudget = async (id) => {
    if (!currentUser || !window.confirm('Are you sure you want to delete this budget?')) return;

    try {
      // Delete budget from Firestore
      await deleteDoc(doc(db, 'budgets', id));

      // Update local state
      setBudgets(budgets.filter(budget => budget.id !== id));
    } catch (err) {
      console.error('Error deleting budget:', err);
      setError('Failed to delete budget');
    }
  };

  const handleEditBudget = (budget) => {
    setEditingBudget(budget);
    setShowForm(true);
  };

  // Calculate totals
  const totalBudget = budgets.reduce((sum, budget) => sum + budget.limit, 0);
  const totalSpent = budgets.reduce((sum, budget) => {
    // Calculate spent amount either from transactions or use a placeholder
    const spent = budget.spent || (budget.transactions?.reduce((sum, txn) => sum + txn.amount, 0) || 0);
    return sum + spent;
  }, 0);
  const remaining = totalBudget - totalSpent;

  // Color coding for progress bars based on percentage
  const getProgressColor = (spent, budget) => {
    const percentage = (spent / budget) * 100;
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  if (loading) return <div className="text-center py-8">Loading budgets...</div>;
   if (!currentUser) return <div className="text-center py-8">Please log in to view budgets</div>;
  if (error) return <div className="text-red-500 text-center py-8">Error: {error}</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowStats(!showStats)}
            className="flex items-center gap-2 bg-secondary text-secondary-foreground px-4 py-2 rounded-lg hover:bg-secondary/90"
          >
            <BarChart2 className="h-4 w-4" />
            {showStats ? 'Hide Stats' : 'View Stats'}
          </button>
          <button
            onClick={() => {
              setEditingBudget(null);
              setShowForm(true);
            }}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Add Budget
          </button>
        </div>
      </div>

      {/* Overview Card */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
          <div>
            <p className="text-sm text-gray-500">Total Budget</p>
            <p className="text-xl sm:text-2xl font-bold">${totalBudget.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Spent</p>
            <p className="text-xl sm:text-2xl font-bold text-red-600">${totalSpent.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Remaining</p>
            <p className={`text-xl sm:text-2xl font-bold ${remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ${remaining.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Budget Statistics Chart (conditionally rendered) */}
      {showStats && budgets.length > 0 && (
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
          <h2 className="text-lg font-medium mb-4">Budget Statistics</h2>
          <div className="h-64 sm:h-80">
            <BudgetChart budgets={budgets} />
          </div>
        </div>
      )}

      {/* Budget Categories */}
      <div className="space-y-4">
        {budgets.length > 0 ? (
          budgets.map((budget) => {
            // Calculate spent amount either from transactions or use a placeholder
            const spent = budget.spent || (budget.transactions?.reduce((sum, txn) => sum + txn.amount, 0) || 0);
            const percentage = (spent / budget.limit) * 100;
            const progressColor = getProgressColor(spent, budget.limit);

            return (
              <div key={budget.id} className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{budget.category}</h3>
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {budget.period === 'weekly' ? 'Weekly' : 'Monthly'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">
                      ${spent.toFixed(2)} of ${budget.limit.toFixed(2)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <p className="text-sm font-medium">
                      {percentage.toFixed(1)}%
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditBudget(budget)}
                        className="text-blue-500 hover:text-blue-700"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteBudget(budget.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="relative pt-1">
                  <div className="overflow-hidden h-2 text-xs flex rounded bg-gray-200">
                    <div
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                      className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${progressColor}`}
                    />
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-8 bg-white rounded-lg shadow-sm">
            <p className="text-gray-500">No budgets found. Add your first budget to get started.</p>
          </div>
        )}
      </div>

      {/* Budget Form Modal */}
      {showForm && (
        <BudgetForm
          onSubmit={handleAddBudget}
          onClose={() => {
            setShowForm(false);
            setEditingBudget(null);
          }}
          editingBudget={editingBudget}
        />
      )}
    </div>
  );
}