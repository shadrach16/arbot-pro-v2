import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';

/**
 * VirtualizedList - Renders only visible items for performance with large lists
 * 
 * @param {Array} items - Array of items to render
 * @param {Function} renderItem - Function to render each item: (item, index) => ReactNode
 * @param {number} itemHeight - Height of each item in pixels
 * @param {number} overscan - Number of extra items to render above/below visible area
 * @param {string} className - Additional CSS classes
 * @param {Function} getItemKey - Function to get unique key for item: (item, index) => string
 */
const VirtualizedList = ({
  items = [],
  renderItem,
  itemHeight = 60,
  overscan = 5,
  className = '',
  getItemKey = (_, index) => index,
  emptyMessage = 'No items to display',
}) => {
  const containerRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);

  // Update container height on resize
  useEffect(() => {
    if (!containerRef.current) return;
    
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerHeight(entry.contentRect.height);
      }
    });
    
    observer.observe(containerRef.current);
    setContainerHeight(containerRef.current.clientHeight);
    
    return () => observer.disconnect();
  }, []);

  // Handle scroll
  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
  }, []);

  // Calculate visible range
  const { startIndex, endIndex, visibleItems, offsetY } = useMemo(() => {
    if (items.length === 0 || containerHeight === 0) {
      return { startIndex: 0, endIndex: 0, visibleItems: [], offsetY: 0 };
    }

    const totalHeight = items.length * itemHeight;
    const startIdx = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const endIdx = Math.min(
      items.length,
      Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
    );

    return {
      startIndex: startIdx,
      endIndex: endIdx,
      visibleItems: items.slice(startIdx, endIdx),
      offsetY: startIdx * itemHeight,
    };
  }, [items, itemHeight, scrollTop, containerHeight, overscan]);

  // Empty state
  if (items.length === 0) {
    return (
      <div className={`flex items-center justify-center py-12 text-gray-400 ${className}`}>
        {emptyMessage}
      </div>
    );
  }

  const totalHeight = items.length * itemHeight;

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className={`overflow-auto ${className}`}
      role="list"
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            transform: `translateY(${offsetY}px)`,
          }}
        >
          {visibleItems.map((item, idx) => {
            const actualIndex = startIndex + idx;
            return (
              <div
                key={getItemKey(item, actualIndex)}
                style={{ height: itemHeight }}
                role="listitem"
              >
                {renderItem(item, actualIndex)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/**
 * VirtualizedGrid - Virtualized grid layout for cards/tiles
 */
export const VirtualizedGrid = ({
  items = [],
  renderItem,
  itemHeight = 200,
  columns = 3,
  gap = 16,
  overscan = 2,
  className = '',
  getItemKey = (_, index) => index,
  emptyMessage = 'No items to display',
}) => {
  const containerRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);

  // Calculate responsive columns
  const actualColumns = useMemo(() => {
    if (containerWidth < 640) return 1;
    if (containerWidth < 1024) return Math.min(2, columns);
    return columns;
  }, [containerWidth, columns]);

  // Update container dimensions
  useEffect(() => {
    if (!containerRef.current) return;
    
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerHeight(entry.contentRect.height);
        setContainerWidth(entry.contentRect.width);
      }
    });
    
    observer.observe(containerRef.current);
    setContainerHeight(containerRef.current.clientHeight);
    setContainerWidth(containerRef.current.clientWidth);
    
    return () => observer.disconnect();
  }, []);

  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
  }, []);

  const rowHeight = itemHeight + gap;
  const rows = Math.ceil(items.length / actualColumns);
  const totalHeight = rows * rowHeight;

  const { startRow, endRow, visibleRows } = useMemo(() => {
    if (rows === 0 || containerHeight === 0) {
      return { startRow: 0, endRow: 0, visibleRows: [] };
    }

    const startR = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
    const endR = Math.min(rows, Math.ceil((scrollTop + containerHeight) / rowHeight) + overscan);

    const visible = [];
    for (let r = startR; r < endR; r++) {
      const rowItems = [];
      for (let c = 0; c < actualColumns; c++) {
        const idx = r * actualColumns + c;
        if (idx < items.length) {
          rowItems.push({ item: items[idx], index: idx });
        }
      }
      visible.push({ rowIndex: r, items: rowItems });
    }

    return { startRow: startR, endRow: endR, visibleRows: visible };
  }, [items, rows, rowHeight, scrollTop, containerHeight, overscan, actualColumns]);

  if (items.length === 0) {
    return (
      <div className={`flex items-center justify-center py-12 text-gray-400 ${className}`}>
        {emptyMessage}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className={`overflow-auto ${className}`}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        {visibleRows.map(({ rowIndex, items: rowItems }) => (
          <div
            key={rowIndex}
            style={{
              position: 'absolute',
              top: rowIndex * rowHeight,
              left: 0,
              right: 0,
              height: itemHeight,
              display: 'grid',
              gridTemplateColumns: `repeat(${actualColumns}, 1fr)`,
              gap,
            }}
          >
            {rowItems.map(({ item, index }) => (
              <div key={getItemKey(item, index)}>
                {renderItem(item, index)}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default VirtualizedList;
