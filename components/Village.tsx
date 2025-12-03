
import React from 'react';
import { VillageItem, VillageItemType } from '../types';
import { Home, LampFloor, Trees, Bean, Armchair, Lock, Hammer } from 'lucide-react';

interface VillageProps {
  items: VillageItem[];
  points: number;
  onRestore: (item: VillageItem) => void;
}

export const Village: React.FC<VillageProps> = ({ items, points, onRestore }) => {
  
  const getIcon = (type: VillageItemType, isRestored: boolean, size: number) => {
    const className = `transition-all duration-1000 ${isRestored ? 'text-pastel-coral drop-shadow-md animate-bounce-gentle' : 'text-gray-300'}`;
    const props = { size, className };
    
    switch (type) {
      case 'house': return <Home {...props} fill={isRestored ? "#FFCCBC" : "none"} />;
      case 'lamp': return <LampFloor {...props} className={`${className} ${isRestored ? 'animate-pulse' : ''}`} />;
      case 'tree': return <Trees {...props} fill={isRestored ? "#A7D7C5" : "none"} />;
      case 'bridge': return <Bean {...props} />; 
      case 'bench': return <Armchair {...props} fill={isRestored ? "#FFF9C4" : "none"} />;
      default: return <Home {...props} />;
    }
  };

  return (
    <div className="relative w-full h-80 bg-gradient-to-b from-blue-50 to-green-50 rounded-3xl overflow-hidden shadow-inner border-4 border-white select-none">
      {/* Sky Decorations */}
      <div className="absolute top-4 right-8 w-16 h-16 bg-yellow-100 rounded-full blur-2xl opacity-60"></div>
      
      {/* HUD */}
      <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur px-3 py-1.5 rounded-full shadow-sm flex items-center gap-2">
        <span className="text-xs font-bold text-gray-500">보유 포인트</span>
        <span className="text-sm font-extrabold text-green-600">{points} P</span>
      </div>

      {/* Render Village Items */}
      {items.map((item) => {
        const canAfford = points >= item.cost;
        const isInteractable = !item.isRestored && canAfford;
        
        return (
          <div
            key={item.id}
            className={`absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group
              ${isInteractable ? 'cursor-pointer z-20' : 'z-10'}
            `}
            style={{ left: `${item.x}%`, top: `${item.y}%` }}
            onClick={(e) => {
              e.stopPropagation();
              onRestore(item);
            }}
          >
            {/* Action Indicator (Badge) for interactable items */}
            {isInteractable && (
              <div className="absolute -top-10 animate-bounce bg-pastel-coral text-white px-2 py-1 rounded-lg text-[10px] font-bold shadow-md whitespace-nowrap z-30 flex items-center gap-1">
                <Hammer className="w-3 h-3" />
                <span>복구 {item.cost}P</span>
              </div>
            )}

            {/* Icon */}
            <div className={`
              relative transition-transform duration-500 p-2 rounded-full
              ${isInteractable ? 'scale-110 bg-white/30 backdrop-blur-sm ring-2 ring-pastel-coral/50' : ''}
              ${!item.isRestored && !canAfford ? 'opacity-70 grayscale' : ''}
            `}>
               {getIcon(item.type, item.isRestored, 40)}
               
               {item.isRestored && (
                 <div className="absolute -top-2 -right-2 w-2 h-2 bg-yellow-400 rounded-full animate-ping" />
               )}
            </div>
            
            {/* Label (Always visible if not restored to show price) */}
            {!item.isRestored && !isInteractable && (
               <div className="mt-1 bg-black/5 px-2 py-0.5 rounded text-[10px] text-gray-400 font-medium">
                 {item.cost}P
               </div>
            )}
            
            {/* Ground Shadow */}
            <div className="w-8 h-1 bg-black/10 rounded-full mt-1 blur-sm"></div>
          </div>
        );
      })}

      {/* Message if empty */}
      {items.every(i => !i.isRestored) && (
        <div className="absolute bottom-4 left-0 w-full text-center pointer-events-none">
          <p className="text-sm text-gray-500 bg-white/60 inline-block px-4 py-2 rounded-full backdrop-blur-sm font-medium shadow-sm">
            복구할 수 있는 건물에 표시가 나타나요!
          </p>
        </div>
      )}
    </div>
  );
};
