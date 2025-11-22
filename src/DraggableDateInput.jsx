import React, { useState, useRef, useEffect } from 'react';

export default function DraggableDateInput({ value, onChange, min, max, style }) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, value: '', component: null });
  const [holdTimer, setHoldTimer] = useState(null);
  const inputRef = useRef(null);

  const getDateComponent = (input, clientX) => {
    if (!input || !value) return null;

    const rect = input.getBoundingClientRect();
    const clickX = clientX - rect.left;
    const inputWidth = rect.width;

    // Approximate positions for date components
    // Format is typically: YYYY-MM-DD or MM/DD/YYYY depending on browser
    const relativeX = clickX / inputWidth;

    // Detect which component was clicked based on position
    if (relativeX < 0.33) return 'year';
    if (relativeX < 0.66) return 'month';
    return 'day';
  };

  const adjustDateComponent = (dateStr, component, delta) => {
    const date = new Date(dateStr);
    const newDate = new Date(date);

    switch (component) {
      case 'year':
        newDate.setFullYear(date.getFullYear() + delta);
        break;
      case 'month':
        newDate.setMonth(date.getMonth() + delta);
        break;
      case 'day':
        newDate.setDate(date.getDate() + delta);
        break;
      default:
        return dateStr;
    }

    const newDateString = newDate.toISOString().split('T')[0];

    // Check bounds
    if (min && newDateString < min) return dateStr;
    if (max && newDateString > max) return dateStr;

    return newDateString;
  };

  const handleMouseDown = (e) => {
    const input = inputRef.current;
    if (!input || !value) return;

    const component = getDateComponent(input, e.clientX);

    // Set a timer to detect if this is a hold (200ms threshold)
    const timer = setTimeout(() => {
      setIsDragging(true);
      setDragStart({
        x: e.clientX,
        y: e.clientY,
        value: value,
        component: component
      });
      e.preventDefault();
    }, 200);

    setHoldTimer(timer);
  };

  const handleMouseUp = () => {
    // Clear the hold timer if mouse is released before 200ms
    if (holdTimer) {
      clearTimeout(holdTimer);
      setHoldTimer(null);
    }
    setIsDragging(false);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;

    const deltaY = dragStart.y - e.clientY; // Positive when moving up
    const deltaX = e.clientX - dragStart.x; // Positive when moving right
    const delta = Math.abs(deltaY) > Math.abs(deltaX) ? deltaY : deltaX;

    // Change by 1 unit per 10 pixels
    const unitDelta = Math.floor(delta / 10);

    if (unitDelta === 0) return;

    const newDateString = adjustDateComponent(dragStart.value, dragStart.component, unitDelta);

    if (newDateString !== value) {
      onChange({ target: { value: newDateString } });
      setDragStart({ ...dragStart, value: newDateString });
    }
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragStart]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (holdTimer) clearTimeout(holdTimer);
    };
  }, [holdTimer]);

  return (
    <input
      ref={inputRef}
      type="date"
      value={value}
      onChange={onChange}
      min={min}
      max={max}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      style={{
        ...style,
        cursor: isDragging ? 'ns-resize' : 'text',
        userSelect: isDragging ? 'none' : 'auto'
      }}
    />
  );
}
