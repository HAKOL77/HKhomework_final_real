import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Square, History } from 'lucide-react';

interface TimerProps {
  onSaveTime: (seconds: number) => void;
}

export const Timer: React.FC<TimerProps> = ({ onSaveTime }) => {
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else if (!isActive && intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const stopTimer = () => {
    setIsActive(false);
    if (seconds > 0) {
      onSaveTime(seconds);
      setSeconds(0);
    }
  };

  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-white p-6 rounded-3xl shadow-sm border border-indigo-100 flex flex-col items-center justify-center mb-6">
      <div className="flex items-center gap-2 mb-4 text-indigo-400">
        <History className="w-4 h-4" />
        <span className="text-xs font-bold tracking-wider uppercase">Focus Timer</span>
      </div>

      <div className="text-5xl font-extrabold text-indigo-900 font-mono mb-6 tracking-widest">
        {formatTime(seconds)}
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={toggleTimer}
          className={`
            w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all transform hover:scale-105 active:scale-95
            ${isActive 
              ? 'bg-white text-indigo-500 border-2 border-indigo-100' 
              : 'bg-indigo-500 text-white'}
          `}
        >
          {isActive ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
        </button>

        {seconds > 0 && !isActive && (
          <button
            onClick={stopTimer}
            className="w-16 h-16 rounded-full bg-pastel-coral text-white flex items-center justify-center shadow-lg transition-all transform hover:scale-105 active:scale-95 animate-grow"
          >
            <Square className="w-5 h-5 fill-current" />
          </button>
        )}
      </div>

      <p className="mt-4 text-sm text-gray-400">
        {isActive ? "당신의 시간을 차곡차곡 모으고 있어요." : "시작 버튼을 눌러 집중해볼까요?"}
      </p>
    </div>
  );
};