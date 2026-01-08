import React, { useState } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { motion } from 'framer-motion';
import { chartColors } from '../../theme';

// Interfaces
interface MonthlyData {
  name: string;
  income: number;
  expenses: number;
  balance?: number;
}

interface FinanceSummaryChartProps {
  data: MonthlyData[];
  height?: number;
  showBalance?: boolean;
  className?: string;
  animated?: boolean;
  chartType?: 'bar' | 'area' | 'stacked';
}

// Custom Tooltip Component
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 shadow-lg rounded-lg border border-gray-100">
        <p className="text-sm font-medium text-gray-700 mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={`item-${index}`} className="flex items-center justify-between mb-1">
            <div className="flex items-center">
              <div 
                className="w-3 h-3 rounded-full mr-2" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-xs text-gray-600">{entry.name}:</span>
            </div>
            <span className="text-xs font-semibold ml-2">
              ${Math.abs(entry.value).toLocaleString()}
            </span>
          </div>
        ))}

        {payload[0]?.payload?.balance !== undefined && (
          <div className="mt-2 pt-2 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-700">Net Balance:</span>
              <span 
                className={`text-sm font-semibold ${payload[0].payload.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}
              >
                ${payload[0].payload.balance.toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  }
  return null;
};

// Main Chart Component
const FinanceSummaryChart: React.FC<FinanceSummaryChartProps> = ({
  data,
  height = 300,
  showBalance = false,
  className = '',
  animated = true,
  chartType = 'bar'
}) => {
  const [chartData, setChartData] = useState<MonthlyData[]>(() => {
    // Calculate balance if showBalance is true
    if (showBalance) {
      return data.map(item => ({
        ...item,
        balance: item.income - Math.abs(item.expenses)
      }));
    }
    return data;
  });

  // Chart animation variants
  const chartVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  // Generate bar/area chart based on type
  const renderChart = () => {
    switch (chartType) {
      case 'area':
        return (
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={chartColors.financialPalette[0]} stopOpacity={0.8}/>
                <stop offset="95%" stopColor={chartColors.financialPalette[0]} stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={chartColors.financialPalette[1]} stopOpacity={0.8}/>
                <stop offset="95%" stopColor={chartColors.financialPalette[1]} stopOpacity={0.1}/>
              </linearGradient>
              {showBalance && (
                <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartColors.financialPalette[2]} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={chartColors.financialPalette[2]} stopOpacity={0.1}/>
                </linearGradient>
              )}
            </defs>
            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} vertical={false} />
            <XAxis 
              dataKey="name" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#6B7280' }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#6B7280' }}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey="income" 
              name="Income"
              stroke={chartColors.financialPalette[0]} 
              fillOpacity={1} 
              fill="url(#colorIncome)" 
              animationDuration={1500}
            />
            <Area 
              type="monotone" 
              dataKey="expenses" 
              name="Expenses"
              stroke={chartColors.financialPalette[1]} 
              fillOpacity={1} 
              fill="url(#colorExpenses)" 
              animationDuration={1500}
            />
            {showBalance && (
              <Area 
                type="monotone" 
                dataKey="balance" 
                name="Balance"
                stroke={chartColors.financialPalette[2]} 
                fillOpacity={1} 
                fill="url(#colorBalance)" 
                animationDuration={1500}
              />
            )}
            <Legend 
              iconType="circle" 
              iconSize={8}
              wrapperStyle={{ 
                paddingTop: "15px",
                fontSize: "12px",
              }}
            />
          </AreaChart>
        );
      
      case 'stacked':
        return (
          <BarChart 
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            barSize={40}
            barGap={0}
          >
            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} vertical={false} />
            <XAxis 
              dataKey="name" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#6B7280' }}
              padding={{ left: 10, right: 10 }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#6B7280' }}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              iconType="circle" 
              iconSize={8}
              wrapperStyle={{ 
                paddingTop: "15px",
                fontSize: "12px",
              }}
            />
            <Bar 
              dataKey="income" 
              name="Income" 
              stackId="a"
              fill={chartColors.financialPalette[0]} 
              radius={[4, 4, 0, 0]}
              animationDuration={1500}
            />
            <Bar 
              dataKey="expenses" 
              name="Expenses" 
              stackId="a"
              fill={chartColors.financialPalette[1]} 
              radius={[4, 4, 0, 0]}
              animationDuration={1500}
            />
          </BarChart>
        );
        
      default: // 'bar'
        return (
          <BarChart 
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            barSize={25}
            barGap={8}
          >
            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} vertical={false} />
            <XAxis 
              dataKey="name" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#6B7280' }}
              padding={{ left: 10, right: 10 }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#6B7280' }}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              iconType="circle" 
              iconSize={8}
              wrapperStyle={{ 
                paddingTop: "15px",
                fontSize: "12px",
              }}
            />
            <Bar 
              dataKey="income" 
              name="Income" 
              fill={chartColors.financialPalette[0]} 
              radius={[4, 4, 0, 0]}
              animationDuration={1500}
            />
            <Bar 
              dataKey="expenses" 
              name="Expenses" 
              fill={chartColors.financialPalette[1]} 
              radius={[4, 4, 0, 0]}
              animationDuration={1500}
            />
            {showBalance && (
              <Bar 
                dataKey="balance" 
                name="Balance" 
                fill={chartColors.financialPalette[2]} 
                radius={[4, 4, 0, 0]}
                animationDuration={1500}
              />
            )}
          </BarChart>
        );
    }
  };

  // Wrap in motion div if animated
  const chartContent = (
    <ResponsiveContainer width="100%" height={height}>
      {renderChart()}
    </ResponsiveContainer>
  );

  return animated ? (
    <motion.div 
      className={className}
      initial="hidden"
      animate="visible"
      variants={chartVariants}
    >
      {chartContent}
    </motion.div>
  ) : (
    <div className={className}>
      {chartContent}
    </div>
  );
};

export default FinanceSummaryChart; 