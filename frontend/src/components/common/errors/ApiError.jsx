import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';
import Button from '../../ui/Button';

const ApiError = ({ 
  title = 'Something went wrong', 
  description, 
  details,
  actionLabel = 'Try again', 
  onAction,
  showIcon = true,
  className = '',
}) => {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className={`max-w-lg mx-auto text-center py-12 animate-fade-in ${className}`}>
      {showIcon && (
        <div className="mx-auto mb-4 h-14 w-14 rounded-full bg-amber-500/15 text-amber-400 flex items-center justify-center">
          <AlertTriangle size={28} />
        </div>
      )}
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      {description && (
        <p className="text-gray-400 mt-2 max-w-md mx-auto">{description}</p>
      )}
      
      {/* Expandable error details */}
      {details && (
        <div className="mt-4">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-300 transition"
          >
            {showDetails ? 'Hide' : 'Show'} details
            {showDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {showDetails && (
            <div className="mt-2 p-3 rounded-lg bg-gray-900 border border-gray-800 text-left">
              <code className="text-xs text-gray-400 break-all">{details}</code>
            </div>
          )}
        </div>
      )}
      
      {onAction && (
        <div className="mt-6 flex justify-center">
          <Button onClick={onAction} variant="secondary">
            <RefreshCw size={16} className="mr-2" />
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};

export default ApiError;
