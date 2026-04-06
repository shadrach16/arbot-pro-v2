import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

const AccordionItem = ({ title, children, defaultOpen = false, icon }) => {
  const [open, setOpen] = useState(defaultOpen);
  const contentRef = useRef(null);
  const [height, setHeight] = useState(defaultOpen ? 'auto' : 0);

  useEffect(() => {
    if (open) {
      setHeight(contentRef.current?.scrollHeight || 'auto');
    } else {
      setHeight(0);
    }
  }, [open]);

  return (
    <div className="border border-gray-800 rounded-xl overflow-hidden bg-gray-900/50">
      <button
        type="button"
        className="w-full flex items-center justify-between px-4 py-3.5 text-left text-white hover:bg-gray-800/50 transition-colors"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <span className="flex items-center gap-3">
          {icon && <span className="text-gray-400">{icon}</span>}
          <span className="font-medium">{title}</span>
        </span>
        <ChevronDown 
          size={18} 
          className={`text-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} 
        />
      </button>
      <div 
        className="overflow-hidden transition-all duration-200 ease-out"
        style={{ height: typeof height === 'number' ? `${height}px` : height }}
      >
        <div ref={contentRef} className="px-4 pb-4 pt-1 text-gray-300">
          {children}
        </div>
      </div>
    </div>
  );
};

const Accordion = ({ items = [], allowMultiple = false }) => {
  const [openItems, setOpenItems] = useState(new Set(
    items.filter(i => i.defaultOpen).map((_, idx) => idx)
  ));

  const handleToggle = (idx) => {
    setOpenItems(prev => {
      const next = new Set(allowMultiple ? prev : []);
      if (prev.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div className="space-y-3">
      {items.map((item, idx) => (
        <AccordionItem 
          key={idx} 
          title={item.title} 
          icon={item.icon}
          defaultOpen={openItems.has(idx)}
        >
          {item.content}
        </AccordionItem>
      ))}
    </div>
  );
};

export default Accordion;
