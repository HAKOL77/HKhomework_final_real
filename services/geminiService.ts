import { GoogleGenAI } from "@google/genai";
import { Emotion, VillageItemType } from "../types";

const STORAGE_KEY = "hidden_village_secret_key";

// --- API Key Management ---

export const saveApiKey = (key: string) => {
  if (!key) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  // Simple client-side obfuscation (not military-grade encryption)
  // to prevent casual reading of local storage.
  const encrypted = btoa(key);
  localStorage.setItem(STORAGE_KEY, encrypted);
};

export const getApiKey = (): string | null => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;
  try {
    return atob(stored);
  } catch (e) {
    return null;
  }
};

export const hasApiKey = (): boolean => {
  return !!getApiKey();
};

export const testGeminiConnection = async (key: string): Promise<boolean> => {
  try {
    const ai = new GoogleGenAI({ apiKey: key });
    await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Test connection',
    });
    return true;
  } catch (error) {
    console.error("Connection Test Failed:", error);
    return false;
  }
};

// --- AI Service ---

// Helper to get AI instance safely
const getAi = () => {
  const apiKey = getApiKey();
  // If no key is found, return null to trigger mock responses
  if (!apiKey) {
    // console.warn("No API Key found in local storage.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const getWarmGreeting = async (emotion: Emotion): Promise<string> => {
  const ai = getAi();
  if (!ai) {
    return "당신의 작은 발걸음이 마을을 깨웁니다.";
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `User feels ${emotion}. Write a very short, poetic, healing 1-sentence greeting in Korean suitable for a "Hidden Village" theme. 
      The village is currently quiet and waiting for the user to wake it up. 
      Tone: Mystical, warm, comforting, safe.`,
    });
    return response.text || "오늘도 당신의 빛으로 마을이 조금 더 따뜻해집니다.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "오늘도 당신의 빛으로 마을이 조금 더 따뜻해집니다.";
  }
};

export const getRestorationMessage = async (itemType: VillageItemType, itemName: string): Promise<string> => {
  const ai = getAi();
  if (!ai) {
    return `${itemName}에 따뜻한 불빛이 들어왔어요.`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        The user has just restored a "${itemType}" named "${itemName}" in their imaginary "Hidden Village" by studying.
        Write a very short (1-2 sentences), touching narration in Korean about how this change brings life back to the desolate village.
        Metaphor: "My effort = World restoration".
        Tone: Healing, fairy-tale like, rewarding.
      `,
    });
    return response.text || `${itemName}의 시간이 다시 흐르기 시작했습니다. 당신의 노력 덕분이에요.`;
  } catch (error) {
    return `${itemName}의 시간이 다시 흐르기 시작했습니다. 당신의 노력 덕분이에요.`;
  }
};

export const breakDownGoal = async (goal: string): Promise<string[]> => {
  const ai = getAi();
  if (!ai) {
    return [
      `${goal} - 책 펴기`,
      `${goal} - 1문장 읽기`,
      `${goal} - 1문제 풀기`
    ];
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        Analyze this study goal: "${goal}".
        Break it down into 3 extremely small, micro-tasks that take less than 5 minutes each.
        The user is socially anxious and needs very low entry barriers.
        Examples: "Read just one title", "Solve 1 easy problem", "Open the book".
        Return ONLY a JSON array of strings.
      `,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) return [`${goal} 관련 책 펴기`];
    return JSON.parse(text) as string[];
  } catch (error) {
    console.error("Gemini Error:", error);
    return [`${goal} 관련 책 펴기`, `${goal} 한 문장 읽기`];
  }
};