'use client';
import { createContext, useEffect, useState, type ReactNode } from 'react';
import { LANDMARKS_DATA } from '@/content/landmarks';
import { FOODS_DATA } from '@/content/foods';
import { currentFoods } from '@/lib/food-progress';
import { NOTIFICATION_COPY, TOKENS } from '@/content/story';
import { addToken, currentTokens } from '@/lib/quest-state';
import { progressPercent } from '@/lib/layers';
// ==========================================
// 2. CONTEXT & PERSISTENT STATE
// ==========================================
type QuestState = {
  isNightMode: boolean;
  setIsNightMode: (night: boolean) => void;
  collectedLandmarks: string[];
  collectedFoods: string[];
  collectedTokens: string[];
  toggleLandmark: (id: string, name: string) => void;
  toggleFood: (id: string, name: string) => void;
  unlockToken: (id: string, name: string) => void;
  resetAllProgress: () => void;
  completionPct: number;
  toastMsg: string | null;
  showNotification: (msg: string) => void;
};
const QuestContext = createContext<QuestState>(null!);

const QuestProvider = ({ children }: { children: ReactNode }) => {
  const [isNightMode, setIsNightMode] = useState(false);
  const [collectedLandmarks, setCollectedLandmarks] = useState(['hoan_kiem']);
  const [collectedFoods, setCollectedFoods] = useState(['pho_bo']);
  const [collectedTokens, setCollectedTokens] = useState<string[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedL = localStorage.getItem('hpq_landmarks_v3');
      const savedF = localStorage.getItem('hpq_foods_v3');
      const savedT = localStorage.getItem('hpq_tokens_v3');
      if (savedL) setCollectedLandmarks(JSON.parse(savedL));
      if (savedF) setCollectedFoods(currentFoods(JSON.parse(savedF)));
      if (savedT) setCollectedTokens(currentTokens(JSON.parse(savedT)));
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('hpq_landmarks_v3', JSON.stringify(collectedLandmarks));
      localStorage.setItem('hpq_foods_v3', JSON.stringify(collectedFoods));
      localStorage.setItem('hpq_tokens_v3', JSON.stringify(collectedTokens));
    } catch (e) {
console.error(e);
    }
  }, [collectedLandmarks, collectedFoods, collectedTokens]);

  const showNotification = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const toggleLandmark = (id, name) => {
    if (!collectedLandmarks.includes(id)) {
      setCollectedLandmarks((prev) => [...prev, id]);
      showNotification(NOTIFICATION_COPY.landmark(name));
    }
  };

  const toggleFood = (id, name) => {
    if (collectedFoods.includes(id)) {
      setCollectedFoods((prev) => prev.filter((item) => item !== id));
      showNotification(NOTIFICATION_COPY.foodRemoved(name));
    } else {
      setCollectedFoods((prev) => [...prev, id]);
      showNotification(NOTIFICATION_COPY.foodAdded(name));
    }
  };

  const unlockToken = (id, name) => {
    if (!collectedTokens.includes(id)) {
      setCollectedTokens((prev) => addToken(prev, id));
      showNotification(NOTIFICATION_COPY.token(name));
    }
  };

  const resetAllProgress = () => {
    setCollectedLandmarks([]);
    setCollectedFoods([]);
    setCollectedTokens([]);
    localStorage.removeItem('hpq_landmarks_v3');
    localStorage.removeItem('hpq_foods_v3');
    localStorage.removeItem('hpq_tokens_v3');
    showNotification(NOTIFICATION_COPY.reset);
  };

  const availableIds = [
    ...LANDMARKS_DATA.map((landmark) => landmark.id),
    ...FOODS_DATA.map((food) => food.id),
    ...TOKENS.map((token) => token.id),
  ];
  const completionPct = progressPercent([...collectedLandmarks, ...collectedFoods, ...collectedTokens], availableIds);

  return (
    <QuestContext.Provider
      value={{
        isNightMode,
        setIsNightMode,
        collectedLandmarks,
        collectedFoods,
        collectedTokens,
        toggleLandmark,
        toggleFood,
        unlockToken,
        resetAllProgress,
        completionPct,
        toastMsg,
        showNotification,
      }}
    >
      {children}
    </QuestContext.Provider>
  );
};


export { QuestContext, QuestProvider };
