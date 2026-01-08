import React from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend 
} from 'recharts';
import { motion } from 'framer-motion';
import { chartColors } from '../../theme';

// Interface for category data
interface CategoryData {
  name: string;
  value: number;
}

interface CategoryPieChartProps {
  data: CategoryData[];
  height?: number;
  innerRadius?: number;
  outerRadius?: number;
  animated?: boolean;
  showLegend?: boolean;
  className?: string;
  variant?: 'default' | 'donut' | 'halfPie';
}

// Custom tooltip component
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 shadow-lg rounded-lg border border-gray-100">
        <div className="flex items-center mb-1">
          <div 
            className="w-3 h-3 rounded-full mr-2" 
            style={{ backgroundColor: payload[0].color }}
          />
          <span className="text-sm font-medium text-gray-800">
            {payload[0].name}
          </span>
        </div>
        <div className="flex justify-between items-center mt-1">
          <span className="text-xs text-gray-500">Amount:</span>
          <span className="text-sm font-semibold ml-3">
            ${Number(payload[0].value).toLocaleString()}
          </span>
        </div>
        <div className="flex justify-between items-center mt-1">
          <span className="text-xs text-gray-500">Percentage:</span>
          <span className="text-sm font-semibold ml-3">
            {payload[0].payload.percentage}%
          </span>
        </div>
      </div>
    );
  }
  return null;
};

// Custom legend component
const CustomLegend = ({ payload }: any) => {
  return (
    <ul className="flex flex-wrap justify-center gap-3 mt-4">
      {payload.map((entry: any, index: number) => (
        <li key={`item-${index}`} className="flex items-center">
          <div 
            className="w-3 h-3 rounded-full mr-1" 
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-xs text-gray-700 mr-1">{entry.value}</span>
          <span className="text-xs font-medium text-gray-500">
            ({entry.payload.percentage}%)
          </span>
        </li>
      ))}
    </ul>
  );
};

// Main component
const CategoryPieChart: React.FC<CategoryPieChartProps> = ({
  data,
  height = 300,
  innerRadius = 0,
  outerRadius = 80,
  animated = true,
  showLegend = true,
  className = '',
  variant = 'default'
}) => {
  // Calculate total for percentages
  const total = data.reduce((sum, item) => sum + item.value, 0);
  
  // Add percentage to each data item
  const processedData = data.map(item => ({
    ...item,
    percentage: ((item.value / total) * 100).toFixed(1)
  }));

  // Animation variants
  const chartVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: { 
        duration: 0.5,
        ease: "easeOut"
      }
    }
  };

  // Configure chart based on variant
  const getChartConfig = () => {
    switch (variant) {
      case 'donut':
        return {
          innerRadius: outerRadius * 0.7,
          outerRadius,
          startAngle: 0,
          endAngle: 360
        };
      case 'halfPie':
        return {
          innerRadius: innerRadius,
          outerRadius,
          startAngle: 180,
          endAngle: 0
        };
      default:
        return {
          innerRadius,
          outerRadius,
          startAngle: 0,
          endAngle: 360
        };
    }
  };

  const { innerRadius: ir, outerRadius: or, startAngle, endAngle } = getChartConfig();

  const chartContent = (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={processedData}
          cx="50%"
          cy="50%"
          labelLine={false}
          innerRadius={ir}
          outerRadius={or}
          startAngle={startAngle}
          endAngle={endAngle}
          dataKey="value"
          animationDuration={1000}
          animationBegin={300}
        >
          {processedData.map((entry, index) => (
            <Cell 
              key={`cell-${index}`} 
              fill={chartColors.categoryPalette[index % chartColors.categoryPalette.length]} 
            />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        {showLegend && <Legend content={<CustomLegend />} />}
      </PieChart>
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

export default CategoryPieChart; 