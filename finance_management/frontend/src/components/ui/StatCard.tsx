import React from 'react';
import { motion } from 'framer-motion';
import Card from './Card';
import { cn } from '../../utils/cn';
import { themeColors } from '../../theme';

// Props interface
interface StatCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  subtitle?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
  valuePrefix?: string;
  valueSuffix?: string;
  variant?: 'default' | 'gradient' | 'outline' | 'glass';
  colorScheme?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
  isAnimated?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  subtitle,
  trend,
  className,
  valuePrefix = '$',
  valueSuffix = '',
  variant = 'default',
  colorScheme = 'primary',
  isAnimated = true,
}) => {
  // Get color based on colorScheme
  const getColorClasses = () => {
    switch (colorScheme) {
      case 'primary':
        return variant === 'gradient' 
          ? `bg-gradient-to-br from-blue-500 to-blue-700 text-white`
          : variant === 'outline'
            ? `border-2 border-blue-500 text-blue-700`
            : `bg-blue-50 text-blue-900`;
      case 'success':
        return variant === 'gradient' 
          ? `bg-gradient-to-br from-green-500 to-green-700 text-white`
          : variant === 'outline'
            ? `border-2 border-green-500 text-green-700`
            : `bg-green-50 text-green-900`;
      case 'warning':
        return variant === 'gradient' 
          ? `bg-gradient-to-br from-amber-500 to-amber-700 text-white`
          : variant === 'outline'
            ? `border-2 border-amber-500 text-amber-700`
            : `bg-amber-50 text-amber-900`;
      case 'danger':
        return variant === 'gradient' 
          ? `bg-gradient-to-br from-red-500 to-red-700 text-white`
          : variant === 'outline'
            ? `border-2 border-red-500 text-red-700`
            : `bg-red-50 text-red-900`;
      default:
        return variant === 'gradient' 
          ? `bg-gradient-to-br from-gray-500 to-gray-700 text-white`
          : variant === 'outline'
            ? `border-2 border-gray-500 text-gray-700`
            : `bg-gray-50 text-gray-900`;
    }
  };

  // Get icon color based on colorScheme
  const getIconBackgroundColor = () => {
    if (variant === 'gradient') return 'bg-white bg-opacity-20';
    
    switch (colorScheme) {
      case 'primary': return 'bg-blue-100 text-blue-600';
      case 'success': return 'bg-green-100 text-green-600';
      case 'warning': return 'bg-amber-100 text-amber-600';
      case 'danger': return 'bg-red-100 text-red-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  // Get trend color based on direction
  const getTrendColor = () => {
    if (!trend) return '';
    
    if (variant === 'gradient') {
      return trend.isPositive ? 'text-green-200' : 'text-red-200';
    }
    
    return trend.isPositive ? 'text-green-500' : 'text-red-500';
  };

  // Animation variants
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        duration: 0.4, 
        ease: 'easeOut'
      }
    }
  };

  // Value counter animation
  const countVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: { 
        duration: 0.5,
        delay: 0.2,
        ease: 'easeOut'
      }
    }
  };

  // Format value for display
  const formattedValue = typeof value === 'number' 
    ? value.toLocaleString()
    : value;

  // CardContent as a separate component
  const CardContent = () => (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className={cn(
            "text-sm font-medium",
            variant === 'gradient' ? 'text-white text-opacity-90' : 'text-gray-500'
          )}>
            {title}
          </h3>
        </div>
        {icon && (
          <div className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center",
            getIconBackgroundColor()
          )}>
            {icon}
          </div>
        )}
      </div>
      
      <div className="space-y-2">
        <motion.div
          variants={isAnimated ? countVariants : {}}
          className={cn(
            "text-2xl font-bold",
            variant === 'gradient' ? 'text-white' : ''
          )}
        >
          {valuePrefix}{formattedValue}{valueSuffix}
        </motion.div>
        
        {(subtitle || trend) && (
          <div className="flex items-center space-x-2">
            {subtitle && (
              <span className={cn(
                "text-xs",
                variant === 'gradient' ? 'text-white text-opacity-90' : 'text-gray-500'
              )}>
                {subtitle}
              </span>
            )}
            
            {trend && (
              <div className={cn("flex items-center text-xs font-medium", getTrendColor())}>
                {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );

  if (variant === 'glass' || variant === 'gradient') {
    return isAnimated ? (
      <motion.div
        className={cn(
          "p-5 rounded-xl",
          getColorClasses(),
          variant === 'glass' && "backdrop-blur-lg bg-white bg-opacity-20 border border-white border-opacity-20",
          className
        )}
        initial="hidden"
        animate="visible"
        variants={cardVariants}
      >
        <CardContent />
      </motion.div>
    ) : (
      <div
        className={cn(
          "p-5 rounded-xl",
          getColorClasses(),
          variant === 'glass' && "backdrop-blur-lg bg-white bg-opacity-20 border border-white border-opacity-20",
          className
        )}
      >
        <CardContent />
      </div>
    );
  }

  // For default and outline variants, use the Card component
  return (
    <Card
      className={className}
      variant={variant === 'outline' ? 'flat' : 'elevated'}
      isAnimated={isAnimated}
    >
      <CardContent />
    </Card>
  );
};

export default StatCard; 