import React, { useMemo } from 'react';
import { Plant } from '../types';
import { Flower, Sprout, Trees, Leaf } from 'lucide-react';

interface GardenProps {
  plants: Plant[];
}

export const Garden: React.FC<GardenProps> = ({ plants }) => {
  // Generate a static grid for the garden background
  const gridSpots = useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      x: (i % 4) * 25 + 12.5,
      y: Math.floor(i / 4) * 30 + 15
    }));
  }, []);

  const getPlantIcon = (type: string, size: number, color: string) => {
    const props = { size, color, className: "animate-grow" };
    switch (type) {
      case 'flower': return <Flower {...props} />;
      case 'tree': return <Trees {...props} />;
      case 'grass': return <Leaf {...props} />;
      default: return <Sprout {...props} />;
    }
  };

  return (
    <div className="relative w-full h-64 bg-pastel-green/20 rounded-3xl overflow-hidden shadow-inner border-4 border-white/50">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
        <div className="absolute top-4 left-4 w-12 h-12 bg-yellow-200 rounded-full blur-xl"></div>
      </div>

      <div className="absolute bottom-2 left-4 text-sm text-pastel-text/60 font-bold">
        나만의 작은 숲 🌿
      </div>

      {/* Render Plants */}
      {plants.map((plant, index) => (
        <div
          key={plant.id}
          className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-1000"
          style={{
            left: `${plant.x}%`,
            top: `${plant.y}%`,
          }}
        >
          {getPlantIcon(plant.type, 32 + (plant.stage * 8), plant.color)}
        </div>
      ))}

      {/* Empty Spots Hint */}
      {plants.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center text-pastel-text/50">
          <p>아직은 빈 땅이에요.<br/>작은 공부로 씨앗을 심어보세요.</p>
        </div>
      )}
    </div>
  );
};
