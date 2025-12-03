
import React from 'react';

interface StudyRoomProps {
  userCount: number;
}

export const StudyRoom: React.FC<StudyRoomProps> = ({ userCount }) => {
  // Generate random positions for silhouettes to simulate a room
  const silhouettes = Array.from({ length: 6 }).map((_, i) => ({
    id: i,
    opacity: Math.random() * 0.3 + 0.1, // Very faint opacity
    scale: Math.random() * 0.2 + 0.8,
  }));

  return (
    <div className="p-6 bg-white rounded-3xl shadow-sm border border-pastel-mint/30 h-full">
      <div className="flex justify-between items-center mb-6">
        <div>
           <h2 className="text-xl font-bold text-pastel-text">여행자들의 쉼터</h2>
           <p className="text-xs text-gray-400">서로의 그림자가 되어주는 곳</p>
        </div>
        <span className="text-xs font-bold px-3 py-1 bg-pastel-mint/30 text-teal-700 rounded-full border border-pastel-mint">
          {userCount + 1}명의 여행자
        </span>
      </div>
      
      <div className="bg-gradient-to-b from-blue-50 to-indigo-50/30 rounded-3xl p-6 mb-6">
        <p className="text-sm text-gray-600 mb-2 leading-relaxed text-center">
          "지금 이 순간에도,<br/>누군가 당신과 함께 마을을 밝히고 있어요."
        </p>
        <p className="text-xs text-gray-400 text-center">
          말하지 않아도 전해지는 온기를 느껴보세요.
        </p>
      </div>

      <div className="h-64 bg-slate-50 rounded-3xl relative overflow-hidden flex items-end justify-center border border-gray-100">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-yellow-50/50 to-transparent opacity-50"></div>

        {/* Abstract representation of others */}
        {silhouettes.map((s, idx) => (
          <div
            key={s.id}
            className="absolute transition-all duration-[5000ms]"
            style={{
              left: `${10 + (idx * 15)}%`,
              bottom: '15%',
              opacity: s.opacity,
              transform: `scale(${s.scale})`
            }}
          >
            <div className="w-12 h-16 bg-slate-300 rounded-t-full mx-auto animate-pulse" style={{ animationDuration: `${3 + idx}s` }} />
            <div className="w-16 h-2 bg-black/5 rounded-full mt-[-4px] mx-auto blur-sm"></div>
          </div>
        ))}
        
        {/* User Representation */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10 flex flex-col items-center">
             <div className="w-2 h-2 bg-yellow-200 rounded-full mb-2 animate-float shadow-[0_0_10px_rgba(253,224,71,0.5)]"></div>
             <div className="w-14 h-16 bg-pastel-coral rounded-t-full shadow-lg" />
             <div className="w-20 h-2 bg-black/10 rounded-full mt-[-4px] blur-sm"></div>
             <span className="text-xs font-bold text-pastel-coral mt-2 bg-white/80 px-2 py-0.5 rounded-full">나</span>
        </div>
      </div>
      
      <div className="mt-6 flex justify-center">
        <button className="text-xs text-gray-400 underline decoration-gray-300 underline-offset-4 hover:text-gray-600">
          방해 금지 모드 켜기
        </button>
      </div>
    </div>
  );
};
