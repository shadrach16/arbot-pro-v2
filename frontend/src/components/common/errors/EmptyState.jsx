import React from 'react';
import { Inbox } from 'lucide-react';

const sizeClasses = {
  sm: {
    container: 'py-6',
    icon: 'h-10 w-10',
    iconSize: 20,
    title: 'text-base',
    description: 'text-sm',
  },
  md: {
    container: 'py-10',
    icon: 'h-12 w-12',
    iconSize: 24,
    title: 'text-lg',
    description: 'text-sm',
  },
  lg: {
    container: 'py-16',
    icon: 'h-16 w-16',
    iconSize: 32,
    title: 'text-xl',
    description: 'text-base',
  },
};

const EmptyState = ({ 
  title, 
  description, 
  action,
  icon: CustomIcon,
  size = 'md',
  className = '',
}) => {
  const sizes = sizeClasses[size] || sizeClasses.md;
  const Icon = CustomIcon || Inbox;

  return (
    <div className={`text-center animate-fade-in ${sizes.container} ${className}`}>
      <div className={`mx-auto mb-4 ${sizes.icon} rounded-full bg-gray-800 text-gray-400 flex items-center justify-center`}>
        <Icon size={sizes.iconSize} />
      </div>
      <h3 className={`${sizes.title} font-semibold text-white`}>{title}</h3>
      {description && (
        <p className={`text-gray-400 mt-2 max-w-sm mx-auto ${sizes.description}`}>{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};

export default EmptyState;
