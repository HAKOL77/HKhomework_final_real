import React, { useState, useEffect } from 'react';
import { Key, CheckCircle2, XCircle, Loader2, ShieldCheck, ExternalLink } from 'lucide-react';
import { saveApiKey, getApiKey, testGeminiConnection } from '../services/geminiService';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  isMandatory?: boolean; // New prop to force entry
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, isMandatory = false }) => {
  const [apiKey, setApiKey] = useState('');
  const [status, setStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      const currentKey = getApiKey();
      setApiKey(currentKey || '');
      setStatus('idle');
      setMessage('');
    }
  }, [isOpen]);

  const handleTestAndSave = async () => {
    if (!apiKey.trim()) {
      if (!isMandatory) {
        saveApiKey(''); // Clear key if empty (only if not mandatory)
        setStatus('idle');
        setMessage('API 키가 삭제되었습니다.');
      } else {
        setStatus('error');
        setMessage('API 키를 입력해주세요.');
      }
      return;
    }

    setStatus('testing');
    setMessage('연결을 확인하고 있어요...');

    const isValid = await testGeminiConnection(apiKey);

    if (isValid) {
      saveApiKey(apiKey);
      setStatus('success');
      setMessage('연결 성공! 키가 안전하게 저장되었습니다.');
      setTimeout(() => {
        onClose();
      }, 1500);
    } else {
      setStatus('error');
      setMessage('연결 실패. API 키를 다시 확인해주세요.');
    }
  };

  const handleClose = () => {
    // Prevent closing if mandatory and no key is saved/verified (implicit logic via parent)
    if (isMandatory) return;
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop - blocks clicks if mandatory */}
      <div 
        className={`absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity ${isMandatory ? 'cursor-default' : 'cursor-pointer'}`}
        onClick={handleClose}
      ></div>

      {/* Modal Content */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-grow">
        <div className="bg-gradient-to-r from-pastel-mint to-teal-50 p-6 pb-8">
          <h2 className="text-xl font-bold text-teal-800 flex items-center gap-2">
            <Key className="w-5 h-5" />
            {isMandatory ? '숨은 마을 입장하기' : '마법의 열쇠 설정'}
          </h2>
          <p className="text-xs text-teal-600 mt-2 opacity-80 leading-relaxed">
            마을에 생명을 불어넣기 위해 Gemini API 키가 필요합니다.<br/>
            키는 서버로 전송되지 않고 브라우저에 암호화되어 저장됩니다.
          </p>
        </div>

        <div className="p-6 -mt-4 bg-white rounded-t-3xl">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">Gemini API Key</label>
              <div className="relative">
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    setStatus('idle');
                  }}
                  placeholder="AI Studio에서 발급받은 키를 입력하세요"
                  className="w-full p-4 bg-gray-50 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-pastel-green focus:border-transparent outline-none text-gray-700 font-mono text-sm transition-all"
                />
                <div className="absolute right-3 top-3">
                  {status === 'success' && <CheckCircle2 className="text-green-500 w-5 h-5" />}
                  {status === 'error' && <XCircle className="text-red-400 w-5 h-5" />}
                </div>
              </div>
            </div>

            {/* Status Message */}
            {message && (
              <div className={`text-xs px-3 py-2 rounded-xl flex items-center gap-2 ${
                status === 'success' ? 'bg-green-50 text-green-700' :
                status === 'error' ? 'bg-red-50 text-red-600' :
                'bg-gray-50 text-gray-500'
              }`}>
                {status === 'testing' && <Loader2 className="w-3 h-3 animate-spin" />}
                {message}
              </div>
            )}

            {/* Actions */}
            <button
              onClick={handleTestAndSave}
              disabled={status === 'testing'}
              className={`w-full py-4 rounded-xl font-bold text-white shadow-md flex items-center justify-center gap-2 transition-all transform active:scale-95
                ${status === 'testing' ? 'bg-gray-300' : 'bg-pastel-coral hover:bg-orange-300'}
              `}
            >
              {status === 'testing' ? '확인 중...' : (isMandatory ? '키 입력하고 입장하기' : '연결 테스트 및 저장')}
            </button>
            
            <div className="flex justify-between items-center pt-2">
                <a 
                    href="https://aistudio.google.com/app/apikey" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[10px] text-gray-400 hover:text-teal-600 flex items-center gap-1 transition-colors"
                >
                    <ExternalLink className="w-3 h-3" />
                    키 발급받기 (Google AI Studio)
                </a>
                <div className="flex items-center gap-1 text-[10px] text-gray-300">
                    <ShieldCheck className="w-3 h-3" />
                    Local Secure Storage
                </div>
            </div>
          </div>
        </div>
        
        {/* Only show Close button if NOT mandatory */}
        {!isMandatory && (
          <button 
              onClick={onClose}
              className="absolute top-4 right-4 text-teal-700/50 hover:text-teal-800 p-2"
          >
              ✕
          </button>
        )}
      </div>
    </div>
  );
};