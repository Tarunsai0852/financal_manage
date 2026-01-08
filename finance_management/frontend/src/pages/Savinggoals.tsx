import React, { useState, useEffect } from 'react';
import { Edit, Trash2, DollarSign } from 'lucide-react';
import {
  getSavingsGoals,
  createSavingsGoal,
  deleteSavingsGoal,
  contributeToSavingsGoal,
  updateSavingsGoal
} from '../services/savingsGoalService';

// Types for Saving Goal with optional fields
interface SavingGoal {
  id: string;
  goalName?: string;
  title?: string;
  transactionType?: string;
  category?: string;
  deadline?: string;
  targetDate?: string;
  amount: number;
  amountSaved: number;
  progress: number;
}

const SavingGoalsPage: React.FC = () => {
  // State for form inputs
  const [goalName, setGoalName] = useState('');
  const [transactionType, setTransactionType] = useState('');
  const [deadline, setDeadline] = useState('');
  const [amount, setAmount] = useState('');

  // State for contribution
  const [contributionAmount, setContributionAmount] = useState('');
  const [contributionGoalId, setContributionGoalId] = useState('');

  // State for goals and editing
  const [goals, setGoals] = useState<SavingGoal[]>([]);
  const [editingGoal, setEditingGoal] = useState<SavingGoal | null>(null);

  // Fetch goals on component mount
  useEffect(() => {
    const fetchGoals = async () => {
      try {
        const fetchedGoals = await getSavingsGoals();
        setGoals(fetchedGoals);
      } catch (error) {
        console.error('Failed to fetch goals', error);
      }
    };

    fetchGoals();
  }, []);

  // Total savings calculations
  const totalSavingsGoal = goals.reduce((sum, goal) => sum + (goal.amount || 0), 0);
  const totalAmountSaved = goals.reduce((sum, goal) => sum + (goal.amountSaved || 0), 0);
  const remainingAmount = totalSavingsGoal - totalAmountSaved;

  // Handle form submission for creating/updating a goal
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const goalData = {
        goalName,
        transactionType,
        deadline,
        amount: parseFloat(amount),
        amountSaved: 0,
        progress: 0
      };

      let result;
      if (editingGoal) {
        // Update existing goal
        result = await updateSavingsGoal(editingGoal.id, goalData);
        setGoals(goals.map(goal =>
          goal.id === editingGoal.id ? { ...goal, ...result } : goal
        ));
        setEditingGoal(null);
      } else {
        // Create new goal
        const createdGoal = await createSavingsGoal(goalData);
        setGoals([...goals, createdGoal]);
      }

      // Reset form
      setGoalName('');
      setTransactionType('');
      setDeadline('');
      setAmount('');
    } catch (error) {
      console.error('Failed to create/update goal', error);
    }
  };

  // Handle goal deletion
  const handleDeleteGoal = async (id: string) => {
    try {
      await deleteSavingsGoal(id);
      setGoals(goals.filter(goal => goal.id !== id));
    } catch (error) {
      console.error('Failed to delete goal', error);
    }
  };
const contributeToSavingsGoal = async (
  goalId: string,
  contributionAmount: number,
  transactionId: string
) => {
  try {
    // Fetch the current goal first
    const currentGoal = await getSavingsGoals().then(
      goals => goals.find(g => g.id === goalId)
    );

    if (!currentGoal) {
      throw new Error('Goal not found');
    }

    // Calculate new amount saved and progress
    const newAmountSaved = (currentGoal.amountSaved || 0) + contributionAmount;
    const newProgress = Math.min(
      Math.round((newAmountSaved / currentGoal.amount) * 100),
      100
    );

    // Update the goal with new values
    const updatedGoal = {
      ...currentGoal,
      amountSaved: newAmountSaved,
      progress: newProgress
    };

    // Call update service with the new goal data
    return await updateSavingsGoal(goalId, updatedGoal);
  } catch (error) {
    console.error('Contribution failed', error);
    throw error;
  }
};
  // Handle contribution to a goal
  const handleContribution = async (goalId: string) => {
  try {
    const amount = parseFloat(contributionAmount);
    if (amount <= 0) {
      alert('Please enter a valid contribution amount');
      return;
    }

    // Improved contribution handling
    const updatedGoal = await contributeToSavingsGoal(
      goalId,
      amount,
      `contribution-${Date.now()}`
    );

    // Ensure all calculations are correct
    setGoals(prevGoals => prevGoals.map(goal =>
      goal.id === goalId
        ? {
            ...goal,
            amountSaved: updatedGoal.amountSaved,
            progress: updatedGoal.progress
          }
        : goal
    ));

    // Reset contribution fields
    setContributionAmount('');
    setContributionGoalId('');
  } catch (error) {
    console.error('Failed to contribute to goal', error);
    alert('Contribution failed. Please try again.');
  }
};

  // Handle editing a goal
  const handleEditGoal = (goal: SavingGoal) => {
    setEditingGoal(goal);
    // Prioritize goalName/title and use fallback
    setGoalName(goal.goalName || goal.title || '');
    // Prioritize transactionType/category and use fallback
    setTransactionType(goal.transactionType || goal.category || '');
    // Prioritize deadline/targetDate and use fallback
    setDeadline(goal.deadline || goal.targetDate || '');
    setAmount(goal.amount.toString());
  };

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-full">


      {/* Total Savings Summary */}
      <div className="bg-green-100 p-4 rounded-lg border border-green-200 grid grid-cols-3 gap-4">
        <div>
          <p className="text-xs text-gray-600">Total Savings Goal</p>
          <p className="text-lg font-bold">${totalSavingsGoal.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-600">Amount Saved</p>
          <p className="text-lg font-bold text-green-600">${totalAmountSaved.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-600">Remaining Amount</p>
          <p className="text-lg font-bold">${remainingAmount.toFixed(2)}</p>
        </div>
      </div>

      {/* Add/Edit Goal Form */}
      <div className="bg-[#EFF6FF] p-4 sm:p-6 rounded-lg shadow-sm">
        <h2 className="text-base sm:text-lg font-semibold mb-4">
          {editingGoal ? 'Edit Goal' : 'Add New Goal'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="goalName" className="block text-sm font-medium text-gray-700 mb-1">
                Goal Name
              </label>
              <input
                id="goalName"
                type="text"
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                placeholder="Enter goal name"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label htmlFor="transactionType" className="block text-sm font-medium text-gray-700 mb-1">
                Transaction Type
              </label>
              <select
                id="transactionType"
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="">Select Transaction Type</option>
                <option value="savings">Savings</option>
                <option value="investment">Investment</option>
                <option value="emergency-fund">Emergency Fund</option>
              </select>
            </div>
            <div>
              <label htmlFor="deadline" className="block text-sm font-medium text-gray-700 mb-1">
                Deadline
              </label>
              <input
                id="deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
                Target Amount
              </label>
              <input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter target amount"
                min="0"
                step="0.01"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
            >
              {editingGoal ? 'Update' : 'Submit'}
            </button>
            {editingGoal && (
              <button
                type="button"
                onClick={() => {
                  setEditingGoal(null);
                  // Reset form fields
                  setGoalName('');
                  setTransactionType('');
                  setDeadline('');
                  setAmount('');
                }}
                className="ml-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Recent Goals */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
        <h2 className="text-base sm:text-lg font-semibold mb-4">Recent Goals</h2>
        {goals.length === 0 ? (
          <p className="text-center text-gray-500">No saving goals found</p>
        ) : (
          <div className="space-y-4">
            {goals.map((goal) => (
              <div
                key={goal.id}
                className="border rounded-lg p-4 flex flex-col sm:flex-row justify-between items-center"
              >
                <div className="flex-grow w-full">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold">
                      {goal.goalName || goal.title || 'Unnamed Goal'}
                    </h3>
                    <span className="text-sm text-gray-500">
                      Target Amount - ${(goal.amount || 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-sm text-gray-600">
                      Deadline - {goal.deadline || goal.targetDate || 'No deadline'}
                    </p>
                    <p className="text-sm text-gray-600">
                      Progress - {goal.progress !== undefined ? `${goal.progress}%` : 'N/A'}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2 mt-2">
                    <input
                      type="number"
                      value={contributionGoalId === goal.id ? contributionAmount : ''}
                      onChange={(e) => {
                        setContributionAmount(e.target.value);
                        setContributionGoalId(goal.id);
                      }}
                      placeholder="Contribution amount"
                      className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
                      step="0.01"
                    />
                    <button
                      onClick={() => handleContribution(goal.id)}
                      className="px-3 py-1 bg-green-500 text-white rounded-md text-sm flex items-center"
                    >
                      <DollarSign className="h-4 w-4 mr-1" /> Contribute
                    </button>
                  </div>
                </div>
                <div className="flex items-center space-x-2 ml-4 mt-2 sm:mt-0">
                  <button
                    className="text-blue-500 hover:text-blue-700"
                    onClick={() => handleEditGoal(goal)}
                  >
                    <Edit className="h-5 w-5" />
                  </button>
                  <button
                    className="text-red-500 hover:text-red-700"
                    onClick={() => handleDeleteGoal(goal.id)}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SavingGoalsPage;