
import React, { useState } from 'react';
import { Task, Emotion } from '../types';
import { breakDownGoal } from '../services/geminiService';
import { CheckCircle2, Circle, Loader2, Plus, Zap, BookOpen } from 'lucide-react';
import { Timer } from './Timer';

interface MicroStudyProps {
  onTaskComplete: (task: Task) => void;
  onTimeSave: (seconds: number) => void;
  currentEmotion: Emotion | null;
}

export const MicroStudy: React.FC<MicroStudyProps> = ({ onTaskComplete, onTimeSave, currentEmotion }) => {
  const [goalInput, setGoalInput] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'todo' | 'timer'>('timer'); // 타이머를 기본값으로 변경 요청 고려했으나, 사용자가 둘 다 찾기 쉬워야 함

  const handleCreatePlan = async () => {
    if (!goalInput.trim()) return;
    setLoading(true);
    const brokenDown = await breakDownGoal(goalInput);

    const newTasks: Task[] = brokenDown.map((title, idx) => ({
      id: Date.now().toString() + idx,
      title,
      isCompleted: false,
      difficulty: 'easy',
      durationSeconds: 60 // Default 1 min micro task
    }));

    setTasks(newTasks);
    setLoading(false);
    setGoalInput('');
  };

  const completeTask = (task: Task) => {
    if (task.isCompleted) return;
    const updatedTasks = tasks.map(t => t.id === task.id ? { ...t, isCompleted: true } : t);
    setTasks(updatedTasks);
    onTaskComplete(task);
    onTimeSave(60); 
  };

  const addInstantTask = (title: string, seconds: number) => {
    const newTask: Task = {
        id: Date.now().toString(),
        title: title,
        isCompleted: false,
        difficulty: 'easy',
        durationSeconds: seconds
    };
    setTasks(prev => [newTask, ...prev]);
  };

  return (
    <div className="p-6 bg-white rounded-3xl shadow-sm border border-pastel-mint/30">
      {/* Mode Switcher */}
      <div className="flex bg-gray-50 p-1 rounded-2xl mb-6">
        <button
          onClick={() => setMode('timer')}
          className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${mode === 'timer' ? 'bg-white shadow text-teal-700' : 'text-gray-400'}`}
        >
          ⏱️ 타이머 (자유 공부)
        </button>
        <button
          onClick={() => setMode('todo')}
          className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${mode === 'todo' ? 'bg-white shadow text-teal-700' : 'text-gray-400'}`}
        >
          📝 미션 리스트
        </button>
      </div>

      {mode === 'timer' ? (
        <Timer onSaveTime={onTimeSave} />
      ) : (
        <>
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-700 mb-2">무엇이든 괜찮아요</h2>
            <p className="text-sm text-gray-400 mb-4">아주 작게 시작해도 포인트는 쌓이니까요.</p>
            
            {/* Quick Actions for low energy */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                <button 
                    onClick={() => addInstantTask("눈 감고 10초 명상", 10)}
                    className="flex-shrink-0 px-4 py-2 bg-yellow-50 text-yellow-700 rounded-xl text-xs font-bold border border-yellow-100 hover:bg-yellow-100"
                >
                    ⚡️ 10초만 집중하기
                </button>
                <button 
                    onClick={() => addInstantTask("책 한 문장 읽기", 30)}
                    className="flex-shrink-0 px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold border border-blue-100 hover:bg-blue-100"
                >
                    📖 딱 한 문장 읽기
                </button>
                <button 
                    onClick={() => addInstantTask("책상에 앉기", 10)}
                    className="flex-shrink-0 px-4 py-2 bg-green-50 text-green-700 rounded-xl text-xs font-bold border border-green-100 hover:bg-green-100"
                >
                    🪑 그냥 앉아보기
                </button>
            </div>
          </div>

          {/* Input */}
          <div className="relative mb-6">
            <input 
              type="text"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              placeholder="공부할 내용 입력 (예: 영어 단어)"
              className="w-full p-4 pr-12 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-pastel-green outline-none text-gray-600 placeholder-gray-400 transition-shadow"
              onKeyDown={(e) => e.key === 'Enter' && handleCreatePlan()}
            />
            <button 
              onClick={handleCreatePlan}
              disabled={loading}
              className="absolute right-2 top-2 p-2 bg-pastel-green text-white rounded-xl hover:bg-teal-400 transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Plus className="w-5 h-5" />}
            </button>
          </div>

          {/* Task List */}
          <div className="space-y-3">
            {tasks.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-300 text-sm">
                  목표를 적거나<br/>위의 버튼을 눌러보세요.
                </p>
              </div>
            )}
            {tasks.map(task => (
              <div 
                key={task.id}
                onClick={() => completeTask(task)}
                className={`
                  group p-4 rounded-2xl flex items-center gap-3 cursor-pointer transition-all duration-300 border border-transparent
                  ${task.isCompleted ? 'bg-gray-50 opacity-60' : 'bg-white shadow-sm hover:border-pastel-green hover:shadow-md'}
                `}
              >
                <div className={`text-pastel-text ${task.isCompleted ? 'text-gray-300' : 'text-pastel-green'}`}>
                  {task.isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                </div>
                <div className="flex-1">
                  <span className={`font-medium ${task.isCompleted ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                    {task.title}
                  </span>
                  {!task.isCompleted && (
                     <p className="text-[10px] text-pastel-coral font-bold mt-1">완료 시 포인트 지급</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
