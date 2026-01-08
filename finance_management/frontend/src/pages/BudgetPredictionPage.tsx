import React, { useState, useEffect } from "react";
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface CategoryPrediction {
  name: string;
  lastMonth: number;
  prediction: number;
}

interface BudgetData {
  categories: CategoryPrediction[];
}

const SimplifiedBudgetChart: React.FC = () => {
  const [budgetData, setBudgetData] = useState<BudgetData>({ categories: [] });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [income, setIncome] = useState<number>(7000);

  const getChartData = () => {
    if (!budgetData?.categories) return [];
    return budgetData.categories.map(category => ({
      name: category.name,
      "Last Month": category.lastMonth,
      "Next Month (Predicted)": category.prediction
    }));
  };

  const fetchBudgetPrediction = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await axios.get('http://localhost:5000/api/budgetpredictor/budget-prediction', {
        params: { income }
      });
      setBudgetData(response.data);
      setIsLoading(false);
    } catch (error) {
      setError('Failed to fetch budget prediction');
      setIsLoading(false);
      setBudgetData({ categories: [] });
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  useEffect(() => {
    fetchBudgetPrediction();
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
        <strong className="font-bold">Error: </strong>
        <span className="block sm:inline">{error}</span>
        <button
          onClick={fetchBudgetPrediction}
          className="ml-4 bg-red-500 text-white px-3 py-1 rounded"
        >
          Retry
        </button>
      </div>
    );
  }

  const chartData = getChartData();

  return (
    <div className="p-4 space-y-8 max-w-4xl mx-auto">
      {/* Income Input Section */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 text-center">Budget Predictor</h2>
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
          <label className="block text-sm font-bold text-gray-700">
            Monthly Income
            <div className="flex items-center">
              <span className="mr-2">$</span>
              <input
                type="number"
                value={income}
                onChange={(e) => setIncome(Number(e.target.value))}
                className="w-full px-3 py-2 border rounded-lg"
                placeholder="Monthly income"
                min="0"
                step="500"
              />
            </div>
          </label>
          <button
            onClick={fetchBudgetPrediction}
            className="mt-2 sm:mt-6 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
          >
            Generate Prediction
          </button>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 text-center">Budget Comparison</h2>
        <div className="h-96">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 70 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  angle={-45}
                  textAnchor="end"
                  height={70}
                />
                <YAxis
                  label={{ value: 'Amount ($)', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Legend />
                <Bar dataKey="Last Month" fill="#8884d8" />
                <Bar dataKey="Next Month (Predicted)" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-500">No data available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SimplifiedBudgetChart;