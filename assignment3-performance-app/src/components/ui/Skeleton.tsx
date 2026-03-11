import React from 'react';

interface SkeletonProps {
  rows?: number;
  columns?: number;
}

const Skeleton: React.FC<SkeletonProps> = ({ rows = 10, columns = 5 }) => {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Loading inventory data">
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div key={rowIdx} className="flex gap-4 py-3 px-4 border-b border-gray-100">
          {Array.from({ length: columns }).map((_, colIdx) => (
            <div
              key={colIdx}
              className="h-4 bg-gray-200 rounded flex-1"
              style={{ maxWidth: colIdx === 0 ? '100px' : '200px' }}
            />
          ))}
        </div>
      ))}
    </div>
  );
};

export default Skeleton;
