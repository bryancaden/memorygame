import React, { useState, useEffect } from 'react';
import { GameSession, DifficultyPreference } from '../types';
import { Play, RotateCw, Eye, CheckCircle2, Trophy } from 'lucide-react';

interface CardMemoryViewProps {
  onGameComplete: (session: GameSession) => void;
  onBricksEarned: (count: number) => void;
  onClose?: () => void;
  defaultDifficulty?: DifficultyPreference;
}

interface MemoryCard {
  id: number;
  pairId: number;
  icon: string;
  name: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const cardPool = [
  { icon: '🧱', name: '紅積木' },
  { icon: '🧑‍🚀', name: 'Bryan公仔' },
  { icon: '🧑‍🔧', name: 'Caden公仔' },
  { icon: '👑', name: '金皇冠' },
  { icon: '🚀', name: '太空火箭' },
  { icon: '🏰', name: '智慧城堡' },
  { icon: '🚩', name: '探險小旗' },
  { icon: '🌲', name: '積木松樹' },
  { icon: '🚓', name: '巡邏車' },
  { icon: '🦖', name: '暴龍組裝' }
];

export default function CardMemoryView({ onGameComplete, onBricksEarned, onClose, defaultDifficulty = 'easy' }: CardMemoryViewProps) {
  const [level, setLevel] = useState<'easy' | 'medium'>(() =>
    defaultDifficulty === 'easy' ? 'easy' : 'medium'
  ); // 12 or 16 cards
  const [gameState, setGameState] = useState<'config' | 'playing' | 'result'>('config');
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState<number>(0);
  const [timer, setTimer] = useState<number>(0);
  const [timerActive, setTimerActive] = useState<boolean>(false);

  // Generate shuffled cards
  const handleStartGame = () => {
    const pairCount = level === 'easy' ? 6 : 8; // 3x4 or 4x4
    const selectedPairs = cardPool.slice(0, pairCount);
    
    // Create card array (double them for pairs)
    let tempCards: MemoryCard[] = [];
    selectedPairs.forEach((item, index) => {
      tempCards.push({
        id: index * 2,
        pairId: index,
        icon: item.icon,
        name: item.name,
        isFlipped: false,
        isMatched: false
      });
      tempCards.push({
        id: index * 2 + 1,
        pairId: index,
        icon: item.icon,
        name: item.name,
        isFlipped: false,
        isMatched: false
      });
    });

    // Shuffle cards
    for (let i = tempCards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tempCards[i], tempCards[j]] = [tempCards[j], tempCards[i]];
    }

    setCards(tempCards);
    setFlippedIndices([]);
    setMoves(0);
    setTimer(0);
    setTimerActive(true);
    setGameState('playing');
  };

  // Timer tick
  useEffect(() => {
    let interval: any;
    if (timerActive && gameState === 'playing') {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive, gameState]);

  const handleCardClick = (index: number) => {
    if (gameState !== 'playing' || cards[index].isFlipped || cards[index].isMatched || flippedIndices.length >= 2) return;

    // Flip the clicked card
    const updatedCards = [...cards];
    updatedCards[index].isFlipped = true;
    setCards(updatedCards);

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(prev => prev + 1);
      const [firstIdx, secondIdx] = newFlipped;

      if (cards[firstIdx].pairId === cards[secondIdx].pairId) {
        // MATCH!
        setTimeout(() => {
          const matchedCards = [...cards];
          matchedCards[firstIdx].isMatched = true;
          matchedCards[secondIdx].isMatched = true;
          setCards(matchedCards);
          setFlippedIndices([]);

          // Check for victory
          const allMatched = matchedCards.every(c => c.isMatched);
          if (allMatched) {
            handleVictory();
          }
        }, 500);
      } else {
        // NO MATCH, flip back
        setTimeout(() => {
          const resetCards = [...cards];
          resetCards[firstIdx].isFlipped = false;
          resetCards[secondIdx].isFlipped = false;
          setCards(resetCards);
          setFlippedIndices([]);
        }, 1000);
      }
    }
  };

  const handleVictory = () => {
    setTimerActive(false);
    setGameState('result');

    // Calculate bricks earned
    let bricks = 3; // base
    if (level === 'easy' && moves <= 10) bricks += 2;
    if (level === 'medium' && moves <= 15) bricks += 3;
    onBricksEarned(bricks);

    const score = Math.round((cards.length * 1000) / (moves + timer * 0.1));

    const session: GameSession = {
      id: `card_memory_${Date.now()}`,
      gameType: 'card-memory',
      score: score,
      timeSpent: timer,
      difficulty: level,
      bricksEarned: bricks,
      date: new Date().toISOString()
    };
    onGameComplete(session);
  };

  return (
    <div id="card-memory-game" className="max-w-xl mx-auto bg-white p-6 rounded-2xl border-4 border-slate-900 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b-2 border-slate-100">
        <div>
          <span className="text-[10px] bg-red-500 text-white font-bold px-2.5 py-0.5 rounded-full uppercase">
            關卡 5：卡片記憶力遊戲 (Card Match)
          </span>
          <h2 className="text-xl font-black text-slate-800 mt-1">樂高配對雙胞胎</h2>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400 font-bold">主題推薦：視覺聯合聯想與工作存留</p>
        </div>
      </div>

      {gameState === 'config' && (
        <div className="space-y-6 text-center py-6">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-500 leading-relaxed text-left space-y-2">
            <p className="font-bold text-slate-700">🎮 玩法說明：</p>
            <p>1. 遊戲開始後，中央會生成隨機打亂、**背面朝上的樂高特色卡片**。</p>
            <p>2. 點擊卡片將其翻面，每次可翻開兩張。</p>
            <p>3. 如果兩張卡片圖案**完全一致，則成功配對並保持翻開**；若不同則自動扣回背面。</p>
            <p>4. 記住被翻開過卡片的位置，在最少步數與時間內配對全場卡片解鎖積木！</p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-black text-slate-700">選擇卡片難度規格：</p>
            <div className="flex justify-center gap-3">
              {[
                { key: 'easy', label: '基礎版 (3x4 = 12 卡) 🧱', diff: '簡易' },
                { key: 'medium', label: '收藏版 (4x4 = 16 卡) 🏰', diff: '中等' }
              ].map(opt => (
                <button
                  key={opt.key}
                  onClick={() => setLevel(opt.key as any)}
                  className={`px-4 py-3 rounded-xl border-2 font-bold flex flex-col items-center transition ${
                    level === opt.key
                      ? 'border-slate-800 bg-amber-400 text-slate-900 shadow-md scale-105'
                      : 'border-slate-200 bg-slate-50 text-slate-500 text-xs hover:bg-slate-100'
                  }`}
                >
                  <span className="text-xs">{opt.label}</span>
                  <span className="text-[10px] opacity-75 mt-0.5">{opt.diff}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            id="btn-cards-play"
            onClick={handleStartGame}
            className="w-full max-w-xs py-3.5 bg-red-500 hover:bg-red-600 text-white font-black rounded-xl border-b-4 border-red-700 shadow-lg hover:shadow-xl transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2 text-md mx-auto"
          >
            <Play className="w-5 h-5 fill-white" /> 開始配對
          </button>
        </div>
      )}

      {gameState === 'playing' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-700 text-xs">
            <div>
              <span>已翻卡次數：</span>
              <span className="text-red-500 text-sm font-black">{moves} 步</span>
            </div>
            
            <div>
              <span>累計計時：</span>
              <span className="font-mono text-sm text-slate-800 font-black">{timer}s</span>
            </div>
          </div>

          {/* Cards Grid */}
          <div 
            id="cards-game-grid"
            className="grid gap-3 bg-slate-100 p-3 rounded-xl border-2 border-slate-200 max-w-[360px] mx-auto aspect-square select-none"
            style={{ 
              gridTemplateColumns: level === 'easy' ? 'repeat(3, minmax(0, 1fr))' : 'repeat(4, minmax(0, 1fr))',
              gridTemplateRows: level === 'easy' ? 'repeat(4, minmax(0, 1fr))' : 'repeat(4, minmax(0, 1fr))'
            }}
          >
            {cards.map((card, index) => {
              const isOpen = card.isFlipped || card.isMatched;
              return (
                <button
                  key={card.id}
                  onClick={() => handleCardClick(index)}
                  className={`aspect-square rounded-xl border-2 transition-all duration-300 relative flex flex-col items-center justify-center ${
                    isOpen
                      ? 'bg-white border-slate-300 shadow-inner scale-95'
                      : 'bg-red-500 border-red-600 hover:bg-red-600 shadow-md active:scale-95'
                  }`}
                >
                  {isOpen ? (
                    <div className="flex flex-col items-center justify-center">
                      <span className="text-2xl">{card.icon}</span>
                      <span className="text-[8px] font-black text-slate-400 mt-1">{card.name}</span>
                    </div>
                  ) : (
                    /* Lego card back logo look */
                    <div className="flex flex-col items-center">
                      <div className="w-4 h-4 rounded-full bg-red-400 border border-slate-900 flex items-center justify-center mb-1">
                        <span className="text-[5px] text-white font-mono scale-75">L</span>
                      </div>
                      <span className="text-[8px] font-black text-white uppercase tracking-wider scale-90">Bros</span>
                    </div>
                  )}

                  {card.isMatched && (
                    <span className="absolute top-1 right-1 text-emerald-500">
                      <CheckCircle2 className="w-4 h-4 fill-emerald-100" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="text-center">
            <button
              id="btn-cards-abort"
              onClick={() => {
                setGameState('config');
              }}
              className="text-slate-400 hover:text-slate-600 text-xs font-bold"
            >
              中斷遊戲重選
            </button>
          </div>
        </div>
      )}

      {gameState === 'result' && (
        <div className="space-y-6 text-center py-6 animate-fade-in">
          <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto border-4 border-red-300">
            <Trophy className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-black text-slate-800">🎉 卡片全部配對成功！</h3>
            <p className="text-xs text-slate-500">您的大腦聯想連結被完美梳理了一遍</p>
          </div>

          <div className="max-w-xs mx-auto bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm space-y-2 text-left">
            <div className="flex justify-between font-medium">
              <span className="text-slate-500">消耗步數:</span>
              <span className="font-bold text-slate-800">{moves} 步</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-slate-500">花費時間:</span>
              <span className="font-bold text-slate-800">{timer} 秒</span>
            </div>
            <div className="flex justify-between font-medium border-t border-slate-200 pt-2">
              <span className="text-slate-500">解鎖獲得積木:</span>
              <span className="font-bold text-amber-500">
                🧱 + {3 + (level === 'easy' && moves <= 10 ? 2 : level === 'medium' && moves <= 15 ? 3 : 0)} 塊
              </span>
            </div>
          </div>

          <div className="flex gap-2 justify-center">
            <button
              id="btn-cards-retry"
              onClick={() => {
                setGameState('config');
              }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition text-xs border border-slate-300 flex items-center gap-1"
            >
              <RotateCw className="w-3.5 h-3.5" /> 重新設定
            </button>

            <button
              id="btn-cards-back"
              onClick={() => {
                setGameState('config');
                if (onClose) onClose();
              }}
              className="px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white font-black rounded-xl border-b-4 border-red-700 transition text-xs flex items-center gap-1 shadow"
            >
              返回大廳
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
