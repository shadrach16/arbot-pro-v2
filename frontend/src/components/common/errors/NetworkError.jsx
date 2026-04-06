import React, { useState } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import Button from '../../ui/Button';

const NetworkError = ({ 
  onRetry,
  title = 'No internet connection',
  description = 'Please check your network connection and try again.',
  className = '',
}) => {
  const [retrying, setRetrying] = useState(false);

  const handleRetry = async () => {
    if (!onRetry) return;
    setRetrying(true);
    try {
      await onRetry();
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div className={`max-w-lg mx-auto text-center py-12 animate-fade-in ${className}`}>
      <div className="mx-auto mb-4 h-14 w-14 rounded-full bg-red-500/15 text-red-400 flex items-center justify-center">
        <WifiOff size={28} />
      </div>
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      <p className="text-gray-400 mt-2 max-w-md mx-auto">{description}</p>
      
      {onRetry && (
        <div className="mt-6 flex justify-center">
          <Button 
            onClick={handleRetry} 
            variant="secondary"
            disabled={retrying}
          >
            <RefreshCw size={16} className={`mr-2 ${retrying ? 'animate-spin' : ''}`} />
            {retrying ? 'Retrying...' : 'Try again'}
          </Button>
        </div>
      )}
      
      {/* Connection status hint */}
      <div className="mt-6 text-xs text-gray-500">
        If the problem persists, try refreshing the page.
      </div>
    </div>
  );
};

export default NetworkError;
