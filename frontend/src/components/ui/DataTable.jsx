import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

/**
 * Responsive DataTable
 * 
 * Column props:
 * - key: string - data key
 * - title: string - header title
 * - priority: 1 | 2 | 3 - visibility priority (1 = always show, 3 = hide on mobile)
 * - render: (row) => ReactNode - custom render
 * - className: string - header className
 * - cellClassName: string - cell className
 * - hideOnMobile: boolean - explicit hide on mobile
 */
const DataTable = ({ 
  columns, 
  data, 
  className = '',
  cardView = false, // Force card view on mobile
  expandable = false, // Enable expandable rows
  emptyMessage = 'No data available',
  loading = false,
  onRowClick,
}) => {
  const [expandedRows, setExpandedRows] = useState(new Set());

  const toggleRow = (idx) => {
    setExpandedRows(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  // Filter columns by priority for responsive display
  const visibleColumns = useMemo(() => ({
    desktop: columns,
    tablet: columns.filter(c => (c.priority || 1) <= 2),
    mobile: columns.filter(c => (c.priority || 1) === 1),
  }), [columns]);

  if (loading) {
    return (
      <div className={`space-y-3 ${className}`}>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-12 bg-gray-800 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="text-center py-8 text-gray-400">
        {emptyMessage}
      </div>
    );
  }

  // Card view for mobile
  if (cardView) {
    return (
      <div className={`space-y-3 md:hidden ${className}`}>
        {data.map((row, idx) => (
          <div 
            key={idx} 
            className="bg-gray-900/70 border border-gray-800 rounded-xl p-4 space-y-2"
            onClick={() => onRowClick?.(row, idx)}
          >
            {columns.map((col) => (
              <div key={col.key} className="flex justify-between items-center">
                <span className="text-gray-400 text-sm">{col.title}</span>
                <span className="text-white font-medium">
                  {col.render ? col.render(row) : row[col.key]}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      {/* Card view on mobile */}
      <div className="md:hidden space-y-3">
        {data.map((row, idx) => (
          <div 
            key={idx} 
            className="bg-gray-900/70 border border-gray-800 rounded-xl overflow-hidden"
          >
            {/* Visible summary */}
            <div 
              className={`p-4 ${expandable ? 'cursor-pointer' : ''}`}
              onClick={() => expandable && toggleRow(idx)}
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  {visibleColumns.mobile.slice(0, 2).map((col) => (
                    <div key={col.key}>
                      {col.render ? col.render(row) : (
                        <span className={col.key === columns[0]?.key ? 'text-white font-semibold' : 'text-gray-300'}>
                          {row[col.key]}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                {expandable && (
                  <button className="text-gray-400 p-1" aria-label="Expand row">
                    {expandedRows.has(idx) ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                )}
              </div>
            </div>
            {/* Expanded details */}
            {expandable && expandedRows.has(idx) && (
              <div className="px-4 pb-4 pt-2 border-t border-gray-800 space-y-2">
                {columns.slice(2).map((col) => (
                  <div key={col.key} className="flex justify-between text-sm">
                    <span className="text-gray-400">{col.title}</span>
                    <span className="text-gray-200">
                      {col.render ? col.render(row) : row[col.key]}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Table view on tablet/desktop */}
      <div className={`hidden md:block overflow-x-auto scrollbar-thin scrollbar-thumb-gray-700 ${className}`}>
        <table className="min-w-full w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-800">
              {columns.map((col) => (
                <th 
                  key={col.key} 
                  className={`p-4 font-medium whitespace-nowrap 
                    ${col.priority === 3 ? 'hidden lg:table-cell' : ''}
                    ${col.priority === 2 ? 'hidden md:table-cell' : ''}
                    ${col.className || ''}`}
                >
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr 
                key={idx} 
                className={`border-b border-gray-800 hover:bg-gray-900/60 transition ${onRowClick ? 'cursor-pointer' : ''}`}
                onClick={() => onRowClick?.(row, idx)}
              >
                {columns.map((col) => (
                  <td 
                    key={col.key} 
                    className={`p-4 
                      ${col.priority === 3 ? 'hidden lg:table-cell' : ''}
                      ${col.priority === 2 ? 'hidden md:table-cell' : ''}
                      ${col.cellClassName || ''}`}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default DataTable;
