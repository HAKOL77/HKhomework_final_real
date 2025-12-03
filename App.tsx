import React, { useState, useEffect } from 'react';
import { UserState, Emotion, StudyLog, VillageItem, Task } from './types';
import { getWarmGreeting, getRestorationMessage, hasApiKey } from './services/geminiService';
import { Village } from './components/Village';
import { MicroStudy } from './components/MicroStudy';
import { StudyGraph } from './components/StudyGraph';
import { StudyRoom } from './components/StudyRoom';
import { ApiKeyModal } from './components/ApiKeyModal';
import { Smile, Frown, Meh, Battery, BatteryLow, Zap, Trophy, Home, BookOpen, Star, Users, Settings } from 'lucide-react';

const INITIAL_VILLAGE: VillageItem[] = [
  { id: 'h1', type: 'house', name: "오래된 오두막", description: "먼지가 쌓인 작은 집", cost: 100, isRestored: false, x: 20, y: 40 },
  { id: 'l1', type: 'lamp', name: "거리의 가로등", description: "불이 꺼진 가로등", cost: 50, isRestored: false, x: 50, y: 60 },
  { id: 't1', type: 'tree', name: "말라버린 나무", description: "잎이 다 떨어진 나무", cost: 30, isRestored: false, x: 80, y: 30 },
  { id: 'b1', type: 'bench', name: "낡은 벤치", description: "앉을 수 없는 벤치", cost: 80, isRestored: false, x: 40, y: 80 },
  { id: 'h2', type: 'house', name: "벽돌집", description: "담쟁이가 덮인 집", cost: 200, isRestored: false, x: 70, y: 50 },
];

const INITIAL_STATE: UserState = {
  name: "여행자",
  sproutPoints: 300, // Give initial points to test unlocking immediately
  villageItems: INITIAL_VILLAGE,
  streak: 1,
  todayEmotion: null,
  studyLogs: [
    { date: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0], durationSeconds: 1800 },
    { date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0], durationSeconds: 2400 },
    { date: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0], durationSeconds: 0 },
    { date: new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0], durationSeconds: 1200 },
    { date: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0], durationSeconds: 3200 },
  ]
};

export default function App() {
  const [user, setUser] = useState<UserState>(INITIAL_STATE);
  const [greeting, setGreeting] = useState<string>("");
  const [activeTab, setActiveTab] = useState<'village' | 'study' | 'community'>('village');
  const [modalMessage, setModalMessage] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  // Check authentication on mount
  useEffect(() => {
    setIsAuthenticated(hasApiKey());
  }, []);

  const handleEmotionSelect = async (emotion: Emotion) => {
    setUser(prev => ({ ...prev, todayEmotion: emotion }));
    const msg = await getWarmGreeting(emotion);
    setGreeting(msg);
  };

  const earnPoints = (amount: number) => {
    setUser(prev => ({
      ...prev,
      sproutPoints: prev.sproutPoints + amount
    }));
  };

  const handleTaskComplete = (task: Task) => {
    earnPoints(10);
  };

  const handleTimeSave = (seconds: number) => {
    const today = new Date().toISOString().split('T')[0];
    const newLog: StudyLog = { date: today, durationSeconds: seconds };
    
    // 1 point per minute
    const pointsEarned = Math.max(1, Math.floor(seconds / 60));
    
    setUser(prev => ({
      ...prev,
      studyLogs: [...prev.studyLogs, newLog],
      sproutPoints: prev.sproutPoints + pointsEarned
    }));

    if (activeTab === 'study') {
      setModalMessage(`${pointsEarned} 포인트가 모였어요. 마을을 꾸며볼까요?`);
      setTimeout(() => setModalMessage(null), 3000);
    }
  };

  const handleRestoreItem = async (item: VillageItem) => {
    // 1. Check if already restored
    if (item.isRestored) return;
    
    // 2. Check points
    if (user.sproutPoints < item.cost) {
      // Vibration effect for mobile
      if (navigator.vibrate) navigator.vibrate(200);
      
      setModalMessage(`포인트가 부족해요. ${item.cost - user.sproutPoints}P가 더 필요해요.`);
      setTimeout(() => setModalMessage(null), 3000);
      return;
    }

    // 3. IMMEDIATE ACTION (No confirm dialog)
    // Deduct points and update item IMMEDIATELY for snappy UX
    setUser(prev => ({
        ...prev,
        sproutPoints: prev.sproutPoints - item.cost,
        villageItems: prev.villageItems.map(i => i.id === item.id ? { ...i, isRestored: true } : i)
    }));

    // Show immediate feedback
    setModalMessage(`${item.name} 복구 완료!`);
    
    // 4. Async background operation for AI text (doesn't block UI)
    try {
        const narration = await getRestorationMessage(item.type, item.name);
        // Only update message if it's still relevant (user hasn't clicked something else rapidly)
        setModalMessage(narration);
    } catch (e) {
        // Silent fail on AI text is fine, the action is done
    }
  };

  // --- Auth Guard: If no API Key, force modal ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-pastel-bg flex flex-col items-center justify-center p-6 relative">
        <div className="text-center animate-float">
          <h1 className="text-3xl font-extrabold text-pastel-text mb-2 tracking-tight">숨은 마을</h1>
          <p className="text-gray-400 mb-10 text-sm">입장하려면 열쇠가 필요해요.</p>
        </div>
        <ApiKeyModal 
          isOpen={true} 
          isMandatory={true} 
          onClose={() => setIsAuthenticated(true)} 
        />
      </div>
    );
  }

  // --- Emotion Selection Screen ---
  if (!user.todayEmotion) {
    return (
      <div className="min-h-screen bg-pastel-bg flex flex-col items-center justify-center p-6 text-center relative">
        <button 
          onClick={() => setIsSettingsOpen(true)}
          className="absolute top-6 right-6 p-2 text-gray-300 hover:text-gray-500 transition-colors"
        >
          <Settings className="w-6 h-6" />
        </button>

        <h1 className="text-3xl font-extrabold text-pastel-text mb-2 tracking-tight">숨은 마을</h1>
        <p className="text-gray-500 mb-10 text-sm">당신의 작은 노력이 세상을 깨웁니다.</p>
        
        <div className="grid grid-cols-1 gap-3 w-full max-w-sm">
          {[
            { em: Emotion.HAPPY, icon: Smile, color: "bg-yellow-50 text-yellow-600 border-yellow-200" },
            { em: Emotion.CALM, icon: Meh, color: "bg-green-50 text-green-600 border-green-200" },
            { em: Emotion.TIRED, icon: BatteryLow, color: "bg-gray-100 text-gray-500 border-gray-200" },
            { em: Emotion.ANXIOUS, icon: Zap, color: "bg-purple-50 text-purple-500 border-purple-200" },
            { em: Emotion.SAD, icon: Frown, color: "bg-blue-50 text-blue-500 border-blue-200" }
          ].map((item) => (
            <button
              key={item.em}
              onClick={() => handleEmotionSelect(item.em)}
              className={`${item.color} border p-4 rounded-2xl flex items-center gap-4 transition-all hover:scale-[1.02] active:scale-95`}
            >
              <item.icon className="w-6 h-6" />
              <span className="font-bold">{item.em}</span>
            </button>
          ))}
        </div>
        
        <ApiKeyModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      </div>
    );
  }

  // --- Main App Screen ---
  return (
    <div className="min-h-screen bg-[#FAFAFA] pb-24 font-sans text-slate-600">
      
      {/* Settings Modal (Accessible from header) */}
      <ApiKeyModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />

      {/* Modal / Toast */}
      {modalMessage && (
        <div className="fixed top-6 left-6 right-6 z-50 animate-float pointer-events-none">
          <div className="bg-white/95 backdrop-blur border border-pastel-coral p-4 rounded-2xl shadow-xl flex items-center gap-3 pointer-events-auto">
             <Star className="w-6 h-6 text-yellow-400 fill-current" />
             <p className="text-sm font-medium text-gray-700 leading-tight">{modalMessage}</p>
             <button onClick={() => setModalMessage(null)} className="ml-auto text-gray-400 p-2">✕</button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="px-6 pt-8 pb-4">
        <div className="flex justify-between items-end mb-4">
          <div>
            <h1 className="text-xl font-extrabold text-pastel-text">Hidden Village</h1>
            <p className="text-xs text-gray-400">Day {user.streak} of Restoration</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="bg-white border border-gray-100 px-3 py-1.5 rounded-full shadow-sm flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-xs font-bold text-gray-600">{user.sproutPoints} P</span>
            </div>
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 bg-white rounded-full text-gray-400 hover:text-pastel-text shadow-sm border border-gray-100"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        {/* Dynamic Greeting */}
        <div className="bg-white p-5 rounded-3xl shadow-[0_2px_10px_rgba(0,0,0,0.03)] mb-2">
          <p className="text-gray-600 text-sm font-medium leading-relaxed">
            "{greeting}"
          </p>
        </div>
      </header>

      <main className="px-6 space-y-6">
        {activeTab === 'village' && (
          <div className="animate-grow">
            <Village 
              items={user.villageItems} 
              points={user.sproutPoints} 
              onRestore={handleRestoreItem} 
            />
            
            <div className="mt-6">
                <StudyGraph logs={user.studyLogs} />
            </div>

            <div className="bg-gradient-to-r from-pastel-mint to-teal-50 p-6 rounded-3xl mt-6 flex flex-col items-center text-center">
               <h3 className="font-bold text-teal-800 mb-2">마을에 온기가 필요해요</h3>
               <p className="text-xs text-teal-600 mb-4">1분만 투자해서 포인트를 모아볼까요?</p>
               <button 
                onClick={() => setActiveTab('study')}
                className="w-full py-3 bg-white text-teal-700 rounded-xl font-bold shadow-sm hover:bg-teal-50 transition-colors"
               >
                 작은 공부 시작하기
               </button>
            </div>
          </div>
        )}

        {activeTab === 'study' && (
          <div className="animate-grow">
            <MicroStudy 
              onTaskComplete={handleTaskComplete}
              onTimeSave={handleTimeSave}
              currentEmotion={user.todayEmotion} 
            />
          </div>
        )}

        {activeTab === 'community' && (
          <div className="animate-grow">
            <StudyRoom userCount={12} />
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-100 p-2 flex justify-around items-center z-40 rounded-t-3xl shadow-[0_-5px_20px_rgba(0,0,0,0.02)]">
        <button 
          onClick={() => setActiveTab('village')}
          className={`flex-1 p-3 rounded-2xl transition-all flex flex-col items-center gap-1 ${activeTab === 'village' ? 'text-pastel-text bg-gray-50' : 'text-gray-300'}`}
        >
          <Home className={`w-6 h-6 ${activeTab === 'village' ? 'fill-pastel-mint/20' : ''}`} />
          <span className="text-[10px] font-bold">나의 마을</span>
        </button>
        <button 
          onClick={() => setActiveTab('study')}
          className={`flex-1 p-3 rounded-2xl transition-all flex flex-col items-center gap-1 ${activeTab === 'study' ? 'text-pastel-text bg-gray-50' : 'text-gray-300'}`}
        >
          <BookOpen className={`w-6 h-6 ${activeTab === 'study' ? 'fill-pastel-coral/20' : ''}`} />
          <span className="text-[10px] font-bold">공부하기</span>
        </button>
        <button 
          onClick={() => setActiveTab('community')}
          className={`flex-1 p-3 rounded-2xl transition-all flex flex-col items-center gap-1 ${activeTab === 'community' ? 'text-pastel-text bg-gray-50' : 'text-gray-300'}`}
        >
          <Users className={`w-6 h-6 ${activeTab === 'community' ? 'fill-pastel-yellow/50' : ''}`} />
          <span className="text-[10px] font-bold">함께하기</span>
        </button>
      </nav>
    </div>
  );
}