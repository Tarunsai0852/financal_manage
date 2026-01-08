import React, { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { motion } from 'framer-motion';
import { cardStyles } from '../../theme';

// Define card variant types
type CardVariant = 'elevated' | 'flat' | 'glass' | 'gradient';

// Card props interface
interface CardProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  variant?: CardVariant;
  className?: string;
  icon?: ReactNode;
  onClick?: () => void;
  isAnimated?: boolean;
  headerColor?: string;
  actionIcon?: ReactNode;
  onActionClick?: () => void;
  footer?: ReactNode;
}

// Card component
const Card = ({
  children,
  title,
  subtitle,
  variant = 'elevated',
  className,
  icon,
  onClick,
  isAnimated = false,
  headerColor,
  actionIcon,
  onActionClick,
  footer,
}: CardProps) => {
  // Get style based on variant
  const getStylesForVariant = () => {
    switch (variant) {
      case 'elevated':
        return cardStyles.elevated;
      case 'flat':
        return cardStyles.flat;
      case 'glass':
        return cardStyles.glass;
      case 'gradient':
        return cardStyles.gradient;
      default:
        return cardStyles.elevated;
    }
  };

  // Convert style object to class string
  const getStyleClasses = () => {
    const style = getStylesForVariant();
    return `
      p-5 
      ${style.background === 'white' ? 'bg-white' : style.background.startsWith('linear') ? 'bg-gradient-to-br' : style.background}
      ${style.boxShadow === 'none' ? '' : 'shadow-lg'}
      ${style.borderRadius ? 'rounded-2xl' : ''}
      ${style.border === 'none' ? '' : style.border ? 'border border-gray-200' : ''}
      ${onClick ? 'cursor-pointer transition-all hover:shadow-xl' : ''}
    `;
  };

  // Apply backdrop filter for glass variant
  const backdropFilterStyle = variant === 'glass' ? { backdropFilter: 'blur(12px)' } : {};

  // Component wrapper based on animation status
  const Wrapper = isAnimated ? motion.div : 'div';
  
  // Animation properties
  const animationProps = isAnimated
    ? {
        whileHover: { scale: 1.02, y: -5 },
        transition: { duration: 0.2 },
      }
    : {};

  return (
    <Wrapper
      className={cn(
        getStyleClasses(),
        className
      )}
      onClick={onClick}
      style={{ ...backdropFilterStyle }}
      {...animationProps}
    >
      {/* Card Header */}
      {(title || icon || actionIcon) && (
        <div 
          className={cn(
            "flex items-center justify-between mb-4 pb-2",
            headerColor ? `text-${headerColor}` : '',
            headerColor ? '' : 'border-b border-gray-100'
          )}
        >
          <div className="flex items-center">
            {icon && <div className="mr-3">{icon}</div>}
            <div>
              {title && <h3 className="font-semibold text-lg text-gray-800">{title}</h3>}
              {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
            </div>
          </div>
          
          {actionIcon && (
            <div 
              className="cursor-pointer text-gray-500 hover:text-gray-700 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                onActionClick && onActionClick();
              }}
            >
              {actionIcon}
            </div>
          )}
        </div>
      )}
      
      {/* Card Content */}
      <div className={`${(title || icon) ? 'pt-1' : ''}`}>
        {children}
      </div>
      
      {/* Card Footer */}
      {footer && (
        <div className="mt-4 pt-3 border-t border-gray-100">
          {footer}
        </div>
      )}
    </Wrapper>
  );
};

export default Card; 