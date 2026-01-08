import React from 'react';

const BudgetChart = ({ budgets }) => {
  // Calculate percentages for spent vs remaining
  const chartData = budgets.map(budget => {
    const spent = budget.spent || (budget.transactions?.reduce((sum, txn) => sum + txn.amount, 0) || 0);
    const remaining = budget.limit - spent;
    const percentageSpent = (spent / budget.limit) * 100;

    return {
      category: budget.category,
      limit: budget.limit,
      spent,
      remaining,
      percentageSpent: Math.min(percentageSpent, 100) // Cap at 100% for display
    };
  });

  // Sort data for better visualization
  chartData.sort((a, b) => b.limit - a.limit);

  // Color based on percentage spent
  const getBarColor = (percentage) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="space-y-6">
      {/* Bar Chart */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-gray-600">Budget Utilization</h3>
        {chartData.map((item, index) => (
          <div key={index} className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{item.category}</span>
              <span>${item.spent.toFixed(2)} of ${item.limit.toFixed(2)}</span>
            </div>
            <div className="h-6 w-full bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full ${getBarColor(item.percentageSpent)}`}
                style={{ width: `${item.percentageSpent}%` }}
              >
                {item.percentageSpent > 10 && (
                  <span className="text-xs text-white pl-2 leading-6">
                    {item.percentageSpent.toFixed(1)}%
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Category Breakdown</h3>
          <div className="space-y-2">
            {chartData.map((item, index) => (
              <div key={index} className="flex justify-between text-sm">
                <span>{item.category}</span>
                <span className="font-medium">
                  ${item.limit.toFixed(2)} ({((item.limit / chartData.reduce((sum, i) => sum + i.limit, 0)) * 100).toFixed(1)}%)
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Budget Status</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500">Over Budget</p>
              <p className="text-lg font-bold">
                {chartData.filter(item => item.percentageSpent >= 100).length}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Nearing Limit</p>
              <p className="text-lg font-bold">
                {chartData.filter(item => item.percentageSpent >= 75 && item.percentageSpent < 100).length}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Highest Category</p>
              <p className="text-lg font-bold">
                {chartData.length > 0 ? chartData[0].category : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Most Used</p>
              <p className="text-lg font-bold">
                {chartData.length > 0 ? chartData.sort((a, b) => b.percentageSpent - a.percentageSpent)[0].category : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetChart;