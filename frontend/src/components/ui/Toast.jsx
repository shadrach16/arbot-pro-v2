import React from 'react';
import { toast, Toaster } from 'react-hot-toast';
import { CheckCircle, XCircle, AlertCircle, Info, Loader2 } from 'lucide-react';

// Custom toast function with styled content
const createToast = (message, options = {}) => {
  return toast(message, {
    ...options,
    style: {
      background: '#1f2937',
      color: '#f3f4f6',
      border: '1px solid #374151',
      borderRadius: '12px',
      padding: '12px 16px',
    },
  });
};

export const showToast = {
  success: (message, options) => toast.custom((t) => (
    <div className={`flex items-center gap-3 px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl shadow-lg ${
      t.visible ? 'animate-enter' : 'animate-leave'
    }`}>
      <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
      <span className="text-gray-100">{message}</span>
    </div>
  ), options),
  
  error: (message, options) => toast.custom((t) => (
    <div className={`flex items-center gap-3 px-4 py-3 bg-gray-900 border border-red-900/50 rounded-xl shadow-lg ${
      t.visible ? 'animate-enter' : 'animate-leave'
    }`}>
      <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
      <span className="text-gray-100">{message}</span>
    </div>
  ), options),
  
  warning: (message, options) => toast.custom((t) => (
    <div className={`flex items-center gap-3 px-4 py-3 bg-gray-900 border border-amber-900/50 rounded-xl shadow-lg ${
      t.visible ? 'animate-enter' : 'animate-leave'
    }`}>
      <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
      <span className="text-gray-100">{message}</span>
    </div>
  ), options),
  
  info: (message, options) => toast.custom((t) => (
    <div className={`flex items-center gap-3 px-4 py-3 bg-gray-900 border border-blue-900/50 rounded-xl shadow-lg ${
      t.visible ? 'animate-enter' : 'animate-leave'
    }`}>
      <Info className="w-5 h-5 text-blue-400 flex-shrink-0" />
      <span className="text-gray-100">{message}</span>
    </div>
  ), options),
  
  loading: (message, options) => toast.custom((t) => (
    <div className={`flex items-center gap-3 px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl shadow-lg ${
      t.visible ? 'animate-enter' : 'animate-leave'
    }`}>
      <Loader2 className="w-5 h-5 text-blue-400 flex-shrink-0 animate-spin" />
      <span className="text-gray-100">{message}</span>
    </div>
  ), { duration: Infinity, ...options }),
  
  promise: (promise, messages, options) => toast.promise(promise, messages, {
    style: {
      background: '#1f2937',
      color: '#f3f4f6',
      border: '1px solid #374151',
      borderRadius: '12px',
    },
    ...options,
  }),
  
  dismiss: (toastId) => toast.dismiss(toastId),
  
  custom: (content, options) => toast.custom(content, options),
};

// Toast provider component with custom styling
export const ToastProvider = () => (
  <Toaster
    position="top-right"
    gutter={12}
    containerStyle={{
      top: 80,
      right: 16,
    }}
    toastOptions={{
      duration: 4000,
      style: {
        background: '#1f2937',
        color: '#f3f4f6',
        border: '1px solid #374151',
        borderRadius: '12px',
        padding: '12px 16px',
      },
      success: {
        iconTheme: {
          primary: '#10b981',
          secondary: '#1f2937',
        },
      },
      error: {
        iconTheme: {
          primary: '#ef4444',
          secondary: '#1f2937',
        },
      },
    }}
  />
);

const Toast = () => null;

export default Toast;
