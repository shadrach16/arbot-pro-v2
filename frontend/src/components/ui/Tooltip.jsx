import React, { useState, useRef, useEffect } from 'react';

const positions = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
};

const Tooltip = ({ 
  children, 
  content, 
  position = 'top',
  delay = 200,
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef(null);

  const handleShow = () => {
    if (disabled) return;
    timeoutRef.current = setTimeout(() => {
      setOpen(true);
      setTimeout(() => setVisible(true), 10);
    }, delay);
  };

  const handleHide = () => {
    clearTimeout(timeoutRef.current);
    setVisible(false);
    setTimeout(() => setOpen(false), 150);
  };

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  if (!content) return children;

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={handleShow}
      onMouseLeave={handleHide}
      onFocus={handleShow}
      onBlur={handleHide}
    >
      {children}
      {open && (
        <span 
          className={`
            absolute z-50 whitespace-nowrap rounded-lg bg-gray-900 px-3 py-1.5 
            text-xs text-white shadow-lg border border-gray-800
            pointer-events-none
            transition-all duration-150
            ${positions[position] || positions.top}
            ${visible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}
          `}
          role="tooltip"
        >
          {content}
          {/* Arrow */}
          <span className={`
            absolute w-2 h-2 bg-gray-900 border-gray-800 rotate-45
            ${position === 'top' ? 'top-full left-1/2 -translate-x-1/2 -mt-1 border-r border-b' : ''}
            ${position === 'bottom' ? 'bottom-full left-1/2 -translate-x-1/2 -mb-1 border-l border-t' : ''}
            ${position === 'left' ? 'left-full top-1/2 -translate-y-1/2 -ml-1 border-t border-r' : ''}
            ${position === 'right' ? 'right-full top-1/2 -translate-y-1/2 -mr-1 border-b border-l' : ''}
          `} />
        </span>
      )}
    </span>
  );
};

export default Tooltip;
