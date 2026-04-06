import React, { useState, useEffect, useRef } from 'react';
import { X, AlertTriangle, Info } from 'lucide-react';

const SLIPPAGE_STORAGE_KEY = 'slippage_setting';

const SlippageSettings = ({ isOpen, onClose, slippage, setSlippage }) => {
  const [customValue, setCustomValue] = useState('');
  const [isCustom, setIsCustom] = useState(false);
  const modalRef = useRef(null);

  const presets = [0.1, 0.5, 1.0, 3.0];

  // Load saved slippage on mount
  useEffect(() => {
    const saved = localStorage.getItem(SLIPPAGE_STORAGE_KEY);
    if (saved) {
      const value = parseFloat(saved);
      if (!isNaN(value)) {
        setSlippage(value);
        if (!presets.includes(value)) {
          setIsCustom(true);
          setCustomValue(value.toString());
        }
      }
    }
  }, []);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, onClose]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePresetClick = (value) => {
    setSlippage(value);
    setIsCustom(false);
    setCustomValue('');
    localStorage.setItem(SLIPPAGE_STORAGE_KEY, value.toString());
  };

  const handleCustomChange = (e) => {
    const value = e.target.value;
    setCustomValue(value);
    setIsCustom(true);
    
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue > 0 && numValue <= 50) {
      setSlippage(numValue);
      localStorage.setItem(SLIPPAGE_STORAGE_KEY, numValue.toString());
    }
  };

  const isHighSlippage = slippage > 5;
  const isLowSlippage = slippage < 0.1;
  const isInvalidSlippage = slippage <= 0 || slippage > 50;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div 
        ref={modalRef}
        className="bg-[#1a1a2e] rounded-3xl w-full max-w-md mx-4 border border-[#383241] shadow-2xl animate-in fade-in zoom-in duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#383241]">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-[#f4eeff]">Swap Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#b8add2] hover:text-white hover:bg-[#372f47] rounded-xl transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Slippage Section */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-[#f4eeff] font-bold">Slippage Tolerance</h3>
              <div className="group relative">
                <Info size={14} className="text-[#b8add2] cursor-help" />
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-[#27262c] rounded-lg text-xs text-[#b8add2] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-[#383241]">
                  Your transaction will revert if the price changes by more than this percentage
                </div>
              </div>
            </div>

            {/* Preset Buttons */}
            <div className="flex gap-2 mb-4">
              {presets.map((value) => (
                <button
                  key={value}
                  onClick={() => handlePresetClick(value)}
                  className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${
                    slippage === value && !isCustom
                      ? 'bg-[#1fc7d4] text-[#08060B] shadow-lg shadow-[#1fc7d4]/20'
                      : 'bg-[#27262c] text-[#b8add2] hover:bg-[#372f47] border border-[#383241]'
                  }`}
                >
                  {value}%
                </button>
              ))}
            </div>

            {/* Custom Input */}
            <div className="relative">
              <input
                type="number"
                placeholder="Custom"
                value={customValue}
                onChange={handleCustomChange}
                onFocus={() => setIsCustom(true)}
                className={`w-full bg-[#27262c] border rounded-xl px-4 py-3 pr-12 text-[#f4eeff] font-bold placeholder-[#6b617b] focus:outline-none transition-all ${
                  isCustom && customValue
                    ? 'border-[#1fc7d4] ring-1 ring-[#1fc7d4]/30'
                    : 'border-[#383241] focus:border-[#1fc7d4]'
                }`}
                min="0.01"
                max="50"
                step="0.1"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#b8add2] font-bold">%</span>
            </div>

            {/* Warnings */}
            {isHighSlippage && (
              <div className="flex items-center gap-2 mt-3 p-3 bg-[#ED4B9E]/10 border border-[#ED4B9E]/30 rounded-xl">
                <AlertTriangle size={18} className="text-[#ED4B9E] shrink-0" />
                <p className="text-[#ED4B9E] text-sm font-medium">
                  High slippage increases the risk of front-running attacks
                </p>
              </div>
            )}
            
            {isLowSlippage && (
              <div className="flex items-center gap-2 mt-3 p-3 bg-[#ffb237]/10 border border-[#ffb237]/30 rounded-xl">
                <AlertTriangle size={18} className="text-[#ffb237] shrink-0" />
                <p className="text-[#ffb237] text-sm font-medium">
                  Low slippage may cause your transaction to fail
                </p>
              </div>
            )}
          </div>

          {/* Current Value Display */}
          <div className="bg-[#27262c] rounded-xl p-4 border border-[#383241]">
            <div className="flex justify-between items-center">
              <span className="text-[#b8add2] text-sm">Current slippage:</span>
              <span className={`font-bold text-lg ${
                isInvalidSlippage ? 'text-red-500' :
                isHighSlippage ? 'text-[#ED4B9E]' :
                isLowSlippage ? 'text-[#ffb237]' :
                'text-[#1fc7d4]'
              }`}>
                {slippage}%
              </span>
            </div>
          </div>

          {/* Transaction Deadline (Future feature placeholder) */}
          <div className="opacity-50">
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-[#f4eeff] font-bold">Transaction Deadline</h3>
              <span className="text-[10px] bg-[#372f47] text-[#b8add2] px-2 py-0.5 rounded-full uppercase font-bold">Coming Soon</span>
            </div>
            <div className="flex gap-2 items-center">
              <input
                type="number"
                disabled
                placeholder="30"
                className="flex-1 bg-[#27262c] border border-[#383241] rounded-xl px-4 py-3 text-[#6b617b] cursor-not-allowed"
              />
              <span className="text-[#6b617b] font-medium">minutes</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 pt-0">
          <button
            onClick={onClose}
            className="w-full bg-[#1fc7d4] hover:bg-[#19b0bb] text-[#08060B] font-bold py-4 rounded-2xl transition-all shadow-lg shadow-[#1fc7d4]/20 active:scale-[0.98]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default SlippageSettings;
