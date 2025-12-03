
import React, { useMemo } from 'react';
import { StudyLog } from '../types';

interface StudyGraphProps {
  logs: StudyLog[];
}

export const StudyGraph: React.FC<StudyGraphProps> = ({ logs }) => {
  const chartData = useMemo(() => {
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    const today = new Date();
    const data = [];

    // Get last 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = days[d.getDay()];

      const totalSeconds = logs
        .filter(log => log.date === dateStr)
        .reduce((acc, curr) => acc + curr.durationSeconds, 0);

      data.push({
        day: dayName,
        minutes: Math.round(totalSeconds / 60),
        fullDate: dateStr,
        isToday: i === 0
      });
    }
    return data;
  }, [logs]);

  const maxMinutes = Math.max(...chartData.map(d => d.minutes), 10); 

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm mb-6 border border-pastel-mint/20">
      <h3 className="font-bold text-gray-700 mb-6 flex items-center gap-2 text-sm">
        <span className="w-2 h-2 bg-pastel-coral rounded-full"></span>
        지난 7일간의 기록
      </h3>

      <div className="flex items-end justify-between h-32 gap-3">
        {chartData.map((item, index) => {
          const heightPercentage = Math.min((item.minutes / maxMinutes) * 100, 100);
          
          return (
            <div key={index} className="flex flex-col items-center flex-1 gap-2 group cursor-pointer">
              <div className="text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity absolute -mt-8 bg-pastel-text/80 px-2 py-1 rounded-lg backdrop-blur-sm z-10">
                {item.minutes}분
              </div>
              
              <div className="w-full h-full flex items-end justify-center bg-gray-50 rounded-t-lg overflow-hidden relative">
                <div 
                  className={`w-full rounded-t-lg transition-all duration-1000 ease-out ${item.isToday ? 'bg-pastel-coral' : 'bg-pastel-green/60'}`}
                  style={{ height: `${heightPercentage}%`, minHeight: heightPercentage > 0 ? '4px' : '0' }}
                ></div>
              </div>
              
              <span className={`text-[10px] font-bold ${item.isToday ? 'text-pastel-text' : 'text-gray-300'}`}>
                {item.day}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
