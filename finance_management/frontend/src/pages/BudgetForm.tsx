import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const BudgetForm = ({ onSubmit, onClose, editingBudget = null }) => {
  const categories = [
    'Food', 'Transportation', 'Entertainment', 'Housing',
    'Utilities', 'Clothing', 'Healthcare', 'Education', 'Other'
  ];

  const periods = [
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
  ];

  const [formData, setFormData] = useState({
    category: '',
    limit: '',
    period: 'monthly'
  });

  const [errors, setErrors] = useState({});

  // If editing an existing budget, populate the form
  useEffect(() => {
    if (editingBudget) {
      setFormData({
        category: editingBudget.category,
        limit: editingBudget.limit,
        period: editingBudget.period || 'monthly'
      });
    }
  }, [editingBudget]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'limit' ? parseFloat(value) || '' : value
    });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.category) {
      newErrors.category = 'Category is required';
    }
    if (!formData.limit || formData.limit <= 0) {
      newErrors.limit = 'Budget limit must be greater than 0';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit({
        ...formData,
        id: editingBudget?.id
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#EFF6FF] rounded-lg p-4 sm:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="text-xl font-bold mb-4">
          {editingBudget ? 'Edit Budget' : 'Add New Budget'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={`w-full p-2 border rounded-md ${errors.category ? 'border-red-500' : 'border-gray-300'}`}
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-sm text-red-600">{errors.category}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Budget Limit ($)
            </label>
            <input
              type="number"
              name="limit"
              value={formData.limit}
              onChange={handleChange}
              min="0"
              step="0.01"
              className={`w-full p-2 border rounded-md ${errors.limit ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="0.00"
            />
            {errors.limit && (
              <p className="mt-1 text-sm text-red-600">{errors.limit}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Time Period
            </label>
            <div className="flex flex-wrap gap-4">
              {periods.map((period) => (
                <label key={period.value} className="flex items-center">
                  <input
                    type="radio"
                    name="period"
                    value={period.value}
                    checked={formData.period === period.value}
                    onChange={handleChange}
                    className="mr-2"
                  />
                  {period.label}
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              {editingBudget ? 'Update Budget' : 'Add Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BudgetForm;