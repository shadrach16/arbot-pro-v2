// src/components/swap/TokenInput.jsx
import React from 'react';
import { ChevronDown } from 'lucide-react';

const TokenInput = ({
  label,
  value,
  onChange,
  token,
  balance,
  onTokenSelect,
  onMaxClick,
  readOnly = false,
  showMax = false,
  hideBalance = false,
}) => {
  const handleInputChange = (e) => {
    if (readOnly) return;
    const inputValue = e.target.value;
    if (inputValue === '') {
      onChange({ target: { value: '' } });
      return;
    }
    // Only allow numbers and decimal point
    const regex = /^[0-9]*\.?[0-9]*$/;
    if (regex.test(inputValue)) {
      onChange({ target: { value: inputValue } });
    }
  };

  return (
    <div className="bg-[#191326] p-4 rounded-[24px] border border-[#383241] hover:border-[#1fc7d4]/40 transition-all group">
      <div className="flex justify-between text-[#b8add2] text-xs font-bold mb-2 uppercase tracking-tight">
        <span>{label}</span>
        {/* Conditional Balance Display */}
        {!hideBalance && (
          <span className="flex items-center gap-1">
             Balance: <span className="text-[#1fc7d4]">{balance || "0.00"}</span>
          </span>
        )}
      </div>
      
      <div className="flex items-center gap-3">
        <input 
          type="text"
          inputMode="decimal"
          placeholder="0.0" 
          className="bg-transparent text-[#f4eeff] text-3xl font-bold w-full outline-none placeholder-[#5c546b]"
          value={value}
          onChange={handleInputChange}
          readOnly={readOnly}
        />
        
        <button 
          onClick={onTokenSelect}
          className="flex items-center gap-2 bg-[#27262c] hover:bg-[#3c3742] pl-2 pr-3 py-1.5 rounded-2xl border border-[#383241] transition-all shrink-0 active:scale-95"
        >
          <img src={token.icon} className="w-6 h-6 rounded-full" alt={token.symbol} />
          <span className="text-white font-bold">{token.symbol}</span>
          <ChevronDown size={18} className="text-[#b8add2]" />
        </button>
      </div>
      
      {showMax && onMaxClick && (
        <button 
          onClick={onMaxClick} 
          className="mt-2 text-[#1fc7d4] text-[10px] font-black hover:opacity-80 transition-opacity uppercase"
        >
          Max Amount
        </button>
      )}
    </div>
  );
};

export default TokenInput;