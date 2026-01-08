import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash, X, Wallet, TrendingUp, TrendingDown, ArrowUpRight } from 'lucide-react';
import {
  fetchTransactions,
  addTransaction as apiAddTransaction,
  updateTransaction as apiUpdateTransaction,
  deleteTransaction as apiDeleteTransaction
} from '../services/transactionService';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    id: null,
    description: '',
    merchant: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: '',
    type: 'expense'
  });
  const [formErrors, setFormErrors] = useState({});
  const [balanceAlert, setBalanceAlert] = useState({
    show: false,
    message: '',
    projectedBalance: 0
  });
  const [isEditing, setIsEditing] = useState(false);
  const [summary, setSummary] = useState({
    totalBalance: 0,
    totalIncome: 0,
    totalExpenses: 0,
    savingsRate: 0
  });

  // Global merchant-to-category mapping
  const merchantCategories = {
    // Food & Dining
    'starbucks': 'Food',
    'mcdonalds': 'Food',
    'subway': 'Food',
    'dominos': 'Food',
    'pizza hut': 'Food',
    'chipotle': 'Food',

    // Transportation
    'uber': 'Transportation',
    'lyft': 'Transportation',
    'gas station': 'Transportation',
    'shell': 'Transportation',
    'chevron': 'Transportation',

    // Utilities
    'att': 'Utilities',
    'verizon': 'Utilities',
    'comcast': 'Utilities',
    'electric company': 'Utilities',
    'water company': 'Utilities',

    // Entertainment
    'netflix': 'Entertainment',
    'spotify': 'Entertainment',
    'hulu': 'Entertainment',
    'disney+': 'Entertainment',

    // Housing
    'apartment rent': 'Housing',
    'mortgage': 'Housing',

    // Healthcare
    'walgreens': 'Healthcare',
    'cvs': 'Healthcare',
    'doctor office': 'Healthcare',

    // Education
    'udemy': 'Education',
    'coursera': 'Education',
    'online course': 'Education',

    // Clothing
    'nike': 'Clothing',
    'adidas': 'Clothing',
    'nordstrom': 'Clothing',
    'macy\'s': 'Clothing'
  };

  // Extract all merchant names for the dropdown
  const merchantNames = Object.keys(merchantCategories).map(merchant =>
    merchant.charAt(0).toUpperCase() + merchant.slice(1)
  ).sort();

  // Add "Other" option to merchants list
  merchantNames.push("Other");

  // Auto-categorization function
  const autoCategorizeMerchant = (merchant) => {
    // Convert merchant to lowercase for case-insensitive matching
    const lowercaseMerchant = merchant.toLowerCase();

    // Check for exact or partial merchant matches
    for (const [merchantKey, category] of Object.entries(merchantCategories)) {
      if (lowercaseMerchant.includes(merchantKey)) {
        return category;
      }
    }

    // Default to 'Other' if no match found
    return 'Other';
  };

  // Category options
  const categories = ['Food', 'Transportation', 'Entertainment', 'Housing', 'Utilities', 'Clothing', 'Healthcare', 'Education', 'Other'];

  // Transaction type options
  const transactionTypes = ['expense', 'income', 'saving'];

  // Fetch transactions from API
  useEffect(() => {
    const loadTransactions = async () => {
      try {
        setLoading(true);
        const response = await fetchTransactions();
        // Make sure to set the actual array, not an object
        setTransactions(Array.isArray(response) ? response : response.data || []);
        setError(null);
      } catch (err) {
        setError('Failed to load transactions. Please try again.');
        console.error('Error loading transactions:', err);
      } finally {
        setLoading(false);
      }
    };

    loadTransactions();
  }, []);

  const validateFormField = (name, value) => {
    const errors = {...formErrors};

    switch(name) {
      case 'description':
        if (!value.trim()) {
          errors.description = 'Description is required';
        } else if (!/^[a-zA-Z0-9\s.,'-]+$/.test(value)) {
          errors.description = 'Enter valid text';
        } else {
          delete errors.description;
        }
        break;
      case 'amount':
        if (!value) {
          errors.amount = 'Amount is required';
        } else if (isNaN(value) || parseFloat(value) <= 0) {
          errors.amount = 'Enter a valid number greater than 0';
        } else {
          delete errors.amount;
        }
        break;
      case 'category':
        if (formData.type === 'expense' && !value) {
          errors.category = 'Category is required for expenses';
        } else {
          delete errors.category;
        }
        break;
      case 'merchant':
        if (formData.type === 'expense' && !value) {
          errors.merchant = 'Merchant is required for expenses';
        } else {
          delete errors.merchant;
        }
        break;
      case 'customMerchant':
        if (formData.type === 'expense' && formData.merchant === 'Other' && !value.trim()) {
          errors.customMerchant = 'Custom merchant name is required';
        } else {
          delete errors.customMerchant;
        }
        break;
      default:
        break;
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Validate the field
    validateFormField(name, value);

    if (name === 'merchant') {
      // Auto-categorize when merchant changes
      const autoCategory = autoCategorizeMerchant(value);

      setFormData({
        ...formData,
        merchant: value,
        category: autoCategory
      });
    } else if (name === 'amount') {
      // Convert amount based on transaction type
      setFormData({
        ...formData,
        [name]: value
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const calculateSummary = (transactions) => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const savings = transactions
      .filter(t => t.type === 'saving')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const totalBalance = income - expenses + savings;
    const savingsRate = income > 0 ? ((expenses / income) * 100) : 0;

    return {
      totalBalance,
      totalIncome: income,
      totalExpenses: expenses,
      savingsRate:(100-savingsRate)
    };
  };

  useEffect(() => {
    setSummary(calculateSummary(transactions));
  }, [transactions]);

  const handleTypeChange = (e) => {
    const { value } = e.target;
    setFormData({
      ...formData,
      type: value
    });
  };

  const resetForm = () => {
    setFormData({
      id: null,
      description: '',
      merchant: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      category: '',
      type: 'expense'
    });
    setFormErrors({});
    setIsEditing(false);
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {};

    // Validate description
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
      isValid = false;
    } else if (!/^[a-zA-Z0-9\s.,'-]+$/.test(formData.description)) {
      newErrors.description = 'Enter valid text';
      isValid = false;
    }

    // Validate amount
    if (!formData.amount) {
      newErrors.amount = 'Amount is required';
      isValid = false;
    } else if (isNaN(formData.amount) || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Enter a valid number greater than 0';
      isValid = false;
    }

    // Validate category for expenses
    if (formData.type === 'expense' && !formData.category) {
      newErrors.category = 'Category is required for expenses';
      isValid = false;
    }

    // Validate merchant for expenses
    if (formData.type === 'expense' && !formData.merchant) {
      newErrors.merchant = 'Merchant is required for expenses';
      isValid = false;
    }

    // Validate custom merchant if "Other" is selected
    if (formData.type === 'expense' && formData.merchant === 'Other' && (!formData.customMerchant || !formData.customMerchant.trim())) {
      newErrors.customMerchant = 'Custom merchant name is required';
      isValid = false;
    }

    setFormErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate all form fields
    if (!validateForm()) {
      return;
    }

    // Format the amount based on transaction type
    let finalAmount = parseFloat(formData.amount) || 0;
    if (formData.type === 'expense') {
      finalAmount = -Math.abs(finalAmount);
    } else {
      finalAmount = Math.abs(finalAmount);
    }

    // Check if this is an expense that would make balance negative
    if (formData.type === 'expense') {
      const newBalance = summary.totalBalance + finalAmount; // finalAmount is negative for expenses
      if (newBalance < 0) {
        setBalanceAlert({
          show: true,
          message: 'Not Enough Balance',
          projectedBalance: newBalance
        });
        return;
      }
    }

    // Handle custom merchant input if "Other" is selected
    let finalMerchant = formData.merchant;
    if (formData.merchant === "Other" && formData.customMerchant) {
      finalMerchant = formData.customMerchant;
    }

    const transactionData = {
      ...formData,
      amount: finalAmount,
      merchant: formData.type === 'expense' ? finalMerchant : null,
      category: formData.type === 'expense' ? formData.category : null
    };

    try {
      setLoading(true);

      if (isEditing) {
        // Update existing transaction
        const result = await apiUpdateTransaction(formData.id, transactionData);
        const updatedTransactions = transactions.map(t =>
          t.id === formData.id ? {...t, ...transactionData} : t
        );
        setTransactions(updatedTransactions);
        setSummary(calculateSummary(updatedTransactions));
      } else {
        // Add new transaction
        const result = await apiAddTransaction(transactionData);
        const newTransaction = result.transaction || {
          ...transactionData,
          id: result.id || Date.now().toString()
        };
        const updatedTransactions = [newTransaction, ...transactions];
        setTransactions(updatedTransactions);
        setSummary(calculateSummary(updatedTransactions));
      }

      resetForm();
      setShowForm(false);
      setError(null);
    } catch (err) {
      setError(isEditing ? 'Failed to update transaction' : 'Failed to add transaction');
      console.error('Error saving transaction:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (transaction) => {
    // Log the transaction object to see its structure
    console.log('Transaction to edit:', transaction);

    // Make sure we're capturing the ID consistently
    const transactionId = transaction.id;
    console.log('Transaction ID for editing:', transactionId);

    if (!transactionId) {
      setError('Cannot edit transaction: missing ID');
      return;
    }

    setFormData({
      id: transactionId,
      description: transaction.description || '',
      merchant: transaction.merchant || '',
      customMerchant: !merchantNames.includes(transaction.merchant) ? transaction.merchant : '',
      amount: Math.abs(transaction.amount) || 0,
      date: transaction.date ? new Date(transaction.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      category: transaction.category || '',
      type: transaction.type || 'expense'
    });

    setIsEditing(true);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!id) {
      setError('Cannot delete transaction: missing ID');
      return;
    }

    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        setLoading(true);
        await apiDeleteTransaction(id);
        const updatedTransactions = transactions.filter(t => t.id !== id);
        setTransactions(updatedTransactions);
        setSummary(calculateSummary(updatedTransactions));
        setError(null);
      } catch (err) {
        setError('Failed to delete transaction');
        console.error('Error deleting transaction:', err);
      } finally {
        setLoading(false);
      }
    }
  };

  // Filter transactions based on search term
  const filteredTransactions = transactions.filter(transaction =>
    transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (transaction.category && transaction.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (filteredTransactions.length > 0) {
    console.log("Sample transaction object:", filteredTransactions[0]);
  }

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-full">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#DBEAFE] p-4 sm:p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-bold text-[#1E3A8A]">Total Balance</p>
              <p className="text-lg sm:text-2xl font-bold text-[#1E3A8A]">${summary.totalBalance.toFixed(2)}</p>
            </div>
            <Wallet className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
          </div>
        </div>

        <div className="bg-[#94E8B5] p-4 sm:p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-bold text-[#1E3A8A]">Income</p>
              <p className="text-lg sm:text-2xl font-bold text-[#1E3A8A]">${summary.totalIncome.toFixed(2)}</p>
            </div>
            <TrendingUp className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-[#E85455] p-4 sm:p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-bold text-[#1E3A8A]">Expenses</p>
              <p className="text-lg sm:text-2xl font-bold text-[#1E3A8A]">${summary.totalExpenses.toFixed(2)}</p>
            </div>
            <TrendingDown className="h-6 w-6 sm:h-8 sm:w-8 text-red-600" />
          </div>
        </div>

        <div className="bg-[#909092] p-4 sm:p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm font-bold text-[#1E3A8A]">Savings Rate</p>
              <p className="text-lg sm:text-2xl font-bold text-[#1E3A8A]">{summary.savingsRate.toFixed(1)}%</p>
            </div>
            <ArrowUpRight className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-4">
        <button
          onClick={() => {
            resetForm();
            setShowForm(!showForm);
          }}
          className="flex items-center justify-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 w-full sm:w-auto"
        >
          {showForm ? (
            <>
              <X className="h-4 w-4" />
              Cancel
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Add Transaction
            </>
          )}
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
          <strong className="font-bold">Error:</strong>
          <span className="block sm:inline"> {error}</span>
        </div>
      )}

      {/* Add/Edit Transaction Form */}
      {showForm && (
        <div className="bg-[#EFF6FF] p-4 md:p-6 rounded-lg shadow-sm border">
          <h2 className="text-lg font-semibold mb-4">{isEditing ? 'Edit Transaction' : 'Add New Transaction'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Transaction Type</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleTypeChange}
                  required
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {transactionTypes.map(type => (
                    <option key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <input
                  type="text"
                  name="description"
                  placeholder="Description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary ${
                    formErrors.description ? 'border-red-500' : ''
                  }`}
                />
                {formErrors.description && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.description}</p>
                )}
              </div>

              {formData.type === 'expense' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Merchant</label>
                    <select
                      name="merchant"
                      value={formData.merchant}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary ${
                        formErrors.merchant ? 'border-red-500' : ''
                      }`}
                    >
                      <option value="">Select Merchant</option>
                      {merchantNames.map(merchant => (
                        <option key={merchant} value={merchant}>
                          {merchant}
                        </option>
                      ))}
                    </select>
                    {formErrors.merchant && (
                      <p className="text-red-500 text-xs mt-1">{formErrors.merchant}</p>
                    )}
                  </div>

                  {formData.merchant === "Other" && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Custom Merchant</label>
                      <input
                        type="text"
                        name="customMerchant"
                        placeholder="Enter merchant name"
                        value={formData.customMerchant || ''}
                        onChange={(e) => {
                          validateFormField('customMerchant', e.target.value);
                          setFormData({...formData, customMerchant: e.target.value});
                        }}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary ${
                          formErrors.customMerchant ? 'border-red-500' : ''
                        }`}
                      />
                      {formErrors.customMerchant && (
                        <p className="text-red-500 text-xs mt-1">{formErrors.customMerchant}</p>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required={formData.type === 'expense'}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary ${
                        formErrors.category ? 'border-red-500' : ''
                      }`}
                    >
                      <option value="">Select Category</option>
                      {categories.map(category => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    {formErrors.category && (
                      <p className="text-red-500 text-xs mt-1">{formErrors.category}</p>
                    )}
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($)</label>
                <input
                  type="text"
                  name="amount"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={handleInputChange}
                  required
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary ${
                    formErrors.amount ? 'border-red-500' : ''
                  }`}
                />
                {formErrors.amount && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.amount}</p>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50 w-full sm:w-auto"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 w-full sm:w-auto"
                disabled={loading}
              >
                {loading ? 'Processing...' : isEditing ? 'Update' : 'Add'} Transaction
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search - Filter button removed */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {loading && transactions.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Loading transactions...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                    Category
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTransactions.length > 0 ? (
                  filteredTransactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-gray-50">
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-xs sm:text-sm text-gray-500">
                        {new Date(transaction.date).toLocaleDateString()}
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-xs sm:text-sm font-medium text-gray-900 max-w-xs truncate">
                        {transaction.description}
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-xs sm:text-sm text-gray-500 hidden md:table-cell">
                        {transaction.category}
                      </td>
                      <td className={`px-3 sm:px-6 py-4 whitespace-nowrap text-xs sm:text-sm text-right font-medium ${
                        transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.amount > 0 ? '+' : ''}{parseFloat(transaction.amount).toFixed(2)}
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(transaction)}
                            className="text-blue-600 hover:text-blue-800"
                            disabled={loading}
                            aria-label="Edit transaction"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(transaction.id)}
                            className="text-red-600 hover:text-red-800"
                            disabled={loading}
                            aria-label="Delete transaction"
                          >
                            <Trash className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-3 sm:px-6 py-4 text-center text-xs sm:text-sm text-gray-500">
                      No transactions found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {balanceAlert.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-red-600">
                  {balanceAlert.message}
                </h3>
                <button
                  onClick={() => setBalanceAlert({...balanceAlert, show: false})}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-gray-700">
                  This transaction would result in a negative balance of:
                </p>
                <p className="text-2xl font-bold text-red-600">
                  ${Math.abs(balanceAlert.projectedBalance).toFixed(2)}
                </p>
                <p className="text-gray-700">
                  Current balance: ${summary.totalBalance.toFixed(2)}
                </p>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setBalanceAlert({...balanceAlert, show: false})}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setBalanceAlert({...balanceAlert, show: false});
                    setShowForm(false);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Add Funds
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}