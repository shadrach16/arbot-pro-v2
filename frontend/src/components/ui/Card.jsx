import React from 'react';

const variants = {
  default: 'bg-gray-900/70 border border-gray-800',
  elevated: 'bg-gray-900/80 border border-gray-800 shadow-xl',
  subtle: 'bg-gray-800/60 border border-gray-700',
  glass: 'bg-gray-900/50 backdrop-blur-lg border border-gray-700/50',
  gradient: 'bg-gradient-to-br from-gray-900 via-gray-900/90 to-gray-800/80 border border-gray-700/50',
};

const Card = ({ 
  className = '', 
  variant = 'default', 
  hover = false,
  active = false,
  noPadding = false,
  onClick,
  children, 
  ...props 
}) => {
  const Component = onClick ? 'button' : 'div';
  
  return (
    <Component
      onClick={onClick}
      className={`
        ${variants[variant] || variants.default} 
        rounded-2xl 
        ${noPadding ? '' : 'p-6'}
        ${hover ? 'hover:border-gray-700 hover:bg-gray-900/90 transition-all duration-200' : ''}
        ${active ? 'ring-2 ring-blue-500/50 border-blue-500/30' : ''}
        ${onClick ? 'cursor-pointer text-left w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </Component>
  );
};

// Card Header component
export const CardHeader = ({ className = '', children, action }) => (
  <div className={`flex items-center justify-between mb-4 ${className}`}>
    <div>{children}</div>
    {action && <div>{action}</div>}
  </div>
);

// Card Title
export const CardTitle = ({ className = '', children }) => (
  <h3 className={`text-lg font-semibold text-white ${className}`}>{children}</h3>
);

// Card Description
export const CardDescription = ({ className = '', children }) => (
  <p className={`text-sm text-gray-400 mt-1 ${className}`}>{children}</p>
);

// Card Content
export const CardContent = ({ className = '', children }) => (
  <div className={className}>{children}</div>
);

// Card Footer
export const CardFooter = ({ className = '', children }) => (
  <div className={`mt-6 pt-4 border-t border-gray-800 ${className}`}>{children}</div>
);

// Stat Card for dashboard metrics
export const StatCard = ({ label, value, change, changeType = 'neutral', icon, loading }) => {
  const changeColors = {
    positive: 'text-emerald-400',
    negative: 'text-red-400',
    neutral: 'text-gray-400',
  };

  if (loading) {
    return (
      <Card>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-800 rounded w-24 mb-3" />
          <div className="h-8 bg-gray-800 rounded w-32" />
        </div>
      </Card>
    );
  }

  return (
    <Card hover>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-400 mb-1">{label}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
          {change !== undefined && (
            <p className={`text-sm mt-1 ${changeColors[changeType]}`}>
              {changeType === 'positive' ? '+' : ''}{change}
            </p>
          )}
        </div>
        {icon && (
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
};

export default Card;
