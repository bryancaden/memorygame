import React, { useState } from 'react';
import { SpacedCard } from '../types';
import { BookOpen, Check, HelpCircle, RefreshCw, AlertCircle, Plus, Eye, Award } from 'lucide-react';

interface SpacedRepetitionViewProps {
  spacedCards: SpacedCard[];
  setSpacedCards: React.Dispatch<React.SetStateAction<SpacedCard[]>>;
  onBricksEarned: (count: number) => void;
}

export default function SpacedRepetitionView({
  spacedCards,
  setSpacedCards,
  onBricksEarned
}: SpacedRepetitionViewProps) {
  const [filterMode, setFilterMode] = useState<'all' | 'due'>('due');
  const [activeSession, setActiveSession] = useState<boolean>(false);
  const [currentSessionIndex, setCurrentSessionIndex] = useState<number>(0);
  const [revealAnswer, setRevealAnswer] = useState<boolean>(false);
  const [sessionCards, setSessionCards] = useState<SpacedCard[]>([]);

  // New Card Form state
  const [showAddCardModal, setShowAddCardModal] = useState<boolean>(false);
  const [cardFront, setCardFront] = useState<string>('');
  const [cardBack, setCardBack] = useState<string>('');

  // Get due cards
  const today = new Date();
  const getDueCards = () => {
    return spacedCards.filter(card => {
      const reviewDate = new Date(card.nextReviewDate);
      return reviewDate <= today;
    });
  };

  const dueCards = getDueCards();
  const displayedCards = filterMode === 'due' ? dueCards : spacedCards;

  const handleAddCard = () => {
    if (!cardFront || !cardBack) return;
    const newCard: SpacedCard = {
      id: `card_${Date.now()}`,
      front: cardFront,
      back: cardBack,
      interval: 1,
      easeFactor: 2.5,
      repetitions: 0,
      nextReviewDate: new Date().toISOString()
    };
    setSpacedCards([...spacedCards, newCard]);
    setCardFront('');
    setCardBack('');
    setShowAddCardModal(false);
    onBricksEarned(2); // Award 2 bricks for adding cards
  };

  // SM2 algorithm implementation
  const handleRateCard = (cardId: string, score: number) => {
    const updatedCards = spacedCards.map(card => {
      if (card.id === cardId) {
        let { interval, easeFactor, repetitions } = card;

        if (score >= 4) { // Correct responses
          if (repetitions === 0) {
            interval = 1; // 1 day
          } else if (repetitions === 1) {
            interval = 3; // 3 days
          } else {
            interval = Math.round(interval * easeFactor);
          }
          repetitions += 1;
        } else { // Incorrect responses (Again / Hard)
          repetitions = 0;
          interval = 1;
        }

        // Adjust Ease Factor based on rating (score 3-5)
        // EF' = EF + (0.1 - (5 - score) * (0.08 + (5 - score) * 0.02))
        easeFactor = easeFactor + (0.1 - (5 - score) * (0.08 + (5 - score) * 0.02));
        if (easeFactor < 1.3) easeFactor = 1.3;

        // Calculate next review date
        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + interval);

        return {
          ...card,
          interval,
          easeFactor,
          repetitions,
          nextReviewDate: nextDate.toISOString()
        };
      }
      return card;
    });

    setSpacedCards(updatedCards);
    onBricksEarned(1); // Earn 1 brick per card reviewed!

    // Proceed to next card in session
    setRevealAnswer(false);
    if (currentSessionIndex < sessionCards.length - 1) {
      setCurrentSessionIndex(currentSessionIndex + 1);
    } else {
      setActiveSession(false);
      setCurrentSessionIndex(0);
      setSessionCards([]);
      alert('🎉 恭喜！您已完成今日份的所有間隔重複複習！Caden 為您豎起大拇指！');
    }
  };

  const handleStartSession = () => {
    if (dueCards.length === 0) return;
    setSessionCards([...dueCards]);
    setCurrentSessionIndex(0);
    setRevealAnswer(false);
    setActiveSession(true);
  };

  return (
    <div id="spaced-repetition-tab" className="space-y-6">
      {/* Introduction */}
      <div className="bg-white p-5 rounded-2xl border-4 border-slate-900 shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 bg-indigo-600 text-white rounded-full text-xs font-bold uppercase tracking-wider">
              學員：Caden 的記憶規劃表
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            間隔重複卡牌大師
          </h2>
          <p className="text-sm text-slate-500">
            基於科學艾賓浩斯記憶遺忘曲線，結合 SuperMemo-2 (SM-2) 演算法。在遺忘臨界點提醒您複習，讓記憶深植大腦！
          </p>
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          <button
            id="btn-add-card-modal"
            onClick={() => setShowAddCardModal(true)}
            className="flex-1 md:flex-initial px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl border-b-4 border-indigo-800 transition flex items-center justify-center gap-1.5 text-sm"
          >
            <Plus className="w-4 h-4" /> 自訂記憶卡
          </button>
        </div>
      </div>

      {activeSession && sessionCards.length > 0 ? (
        /* Active review session card layout */
        <div id="spaced-review-session" className="max-w-2xl mx-auto space-y-6">
          <div className="bg-amber-100 border-2 border-amber-400 p-3 rounded-xl flex justify-between items-center text-xs text-amber-900 font-bold">
            <span>📚 進行中的樂高複習戰隊 ({currentSessionIndex + 1} / {sessionCards.length})</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/30">關卡：Caden 護送中</span>
          </div>

          <div className="bg-white rounded-2xl border-4 border-slate-900 shadow-2xl overflow-hidden">
            {/* Front of Card */}
            <div className="p-8 border-b-2 border-dashed border-slate-200 min-h-[160px] flex flex-col justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-indigo-500" /> 卡片正面 / 記憶問題
              </span>
              <div className="my-4 text-center">
                <p className="text-lg font-bold text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {sessionCards[currentSessionIndex]?.front}
                </p>
              </div>
              <div className="text-[10px] text-slate-400 font-mono text-right">
                難易係數: {sessionCards[currentSessionIndex]?.easeFactor.toFixed(1)}x | 已複習: {sessionCards[currentSessionIndex]?.repetitions}次
              </div>
            </div>

            {/* Back of Card / Reveal actions */}
            {!revealAnswer ? (
              <div className="p-6 bg-slate-50 text-center">
                <button
                  id="btn-reveal-answer"
                  onClick={() => setRevealAnswer(true)}
                  className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl border-b-4 border-indigo-900 shadow hover:scale-105 transition duration-150"
                >
                  顯示 Bryan & Caden 聯想答案 👀
                </button>
              </div>
            ) : (
              <div className="p-6 bg-indigo-50/50 space-y-6 animate-fade-in">
                <div className="p-4 bg-white rounded-xl border-2 border-indigo-200">
                  <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider block mb-2">
                    🔑 答案 / 記憶聯想線索
                  </span>
                  <p className="text-sm text-slate-700 font-medium whitespace-pre-wrap leading-relaxed">
                    {sessionCards[currentSessionIndex]?.back}
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-black text-slate-500 text-center">
                    請誠實給自己的大腦回憶程度評分 (會自動調整下次出現時間)：
                  </p>
                  
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { val: 1, label: '忘記了 🔴', desc: '再次學習', color: 'bg-rose-500 border-rose-700 text-white' },
                      { val: 3, label: '極困難 🟡', desc: '勉強想出', color: 'bg-amber-500 border-amber-700 text-slate-950' },
                      { val: 4, label: '良好 🟢', desc: '正常想出', color: 'bg-emerald-500 border-emerald-700 text-white' },
                      { val: 5, label: '簡單 🔵', desc: '過目難忘', color: 'bg-blue-500 border-blue-700 text-white' }
                    ].map(btn => (
                      <button
                        key={btn.val}
                        id={`btn-rate-${btn.val}`}
                        onClick={() => handleRateCard(sessionCards[currentSessionIndex].id, btn.val)}
                        className={`p-2.5 rounded-xl border-b-4 font-bold flex flex-col items-center justify-center transition active:scale-95 ${btn.color}`}
                      >
                        <span className="text-xs">{btn.label}</span>
                        <span className="text-[8px] opacity-80 mt-0.5">{btn.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="text-center">
            <button
              id="btn-quit-session"
              onClick={() => setActiveSession(false)}
              className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700"
            >
              中途退出本次複習
            </button>
          </div>
        </div>
      ) : (
        /* Regular deck listing and dashboard */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Due list summary and start training button */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white p-5 rounded-2xl border-2 border-slate-200 shadow-sm text-center space-y-4">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto border-2 border-indigo-200">
                <BookOpen className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-md font-bold text-slate-800">今日複習任務</h3>
                <p className="text-xs text-slate-500 mt-1">積累的科學重複次數</p>
              </div>

              <div className="flex justify-center items-baseline gap-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-3xl font-black text-indigo-600">{dueCards.length}</span>
                <span className="text-xs text-slate-400">張待複習卡片</span>
              </div>

              <button
                id="btn-start-review"
                onClick={handleStartSession}
                disabled={dueCards.length === 0}
                className="w-full py-3 bg-red-500 hover:bg-red-600 disabled:bg-slate-200 text-white font-black rounded-xl border-b-4 border-red-700 transition flex items-center justify-center gap-1.5 shadow"
              >
                <Award className="w-5 h-5 animate-bounce" /> 啟動樂高間隔練習
              </button>

              {dueCards.length === 0 && (
                <p className="text-[10px] text-emerald-600 font-bold bg-emerald-50 py-1 px-2 rounded">
                  ✨ 超棒！今日待複習卡牌已全部歸零！明天見！
                </p>
              )}
            </div>

            <div className="bg-white p-4 rounded-xl border-2 border-slate-200 shadow-sm space-y-2 text-xs">
              <h4 className="font-bold text-slate-700">💡 間隔重複原理：</h4>
              <p className="text-slate-500 leading-relaxed">
                每次您評分為「簡單」或「良好」，下一次見到這張卡片的時間會呈倍數延長（如 1天 ➔ 3天 ➔ 8天 ➔ 20天）。如果按了「忘記了」，則會重頭排起，直到完全熟悉。這能以最短的複習時間將記憶化為永久記憶。
              </p>
            </div>
          </div>

          {/* Cards listing */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white p-4 rounded-xl border-2 border-slate-200 flex justify-between items-center">
              <div className="flex gap-2">
                <button
                  onClick={() => setFilterMode('due')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                    filterMode === 'due'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  今日待複習 ({dueCards.length})
                </button>
                <button
                  onClick={() => setFilterMode('all')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                    filterMode === 'all'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  全部卡片盒 ({spacedCards.length})
                </button>
              </div>

              <span className="text-[10px] text-slate-400 font-bold">總記憶量: {spacedCards.length}</span>
            </div>

            <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
              {displayedCards.length === 0 ? (
                <div className="bg-white p-12 rounded-xl border-2 border-slate-200 text-center text-slate-400 text-xs">
                  {filterMode === 'due' ? '🎉 目前沒有過期的卡片。你做得太棒了！' : '🗂️ 這裡還沒有任何卡牌。請手動新增卡片，或從記憶宮殿中同步過來！'}
                </div>
              ) : (
                displayedCards.map(card => {
                  const isDue = new Date(card.nextReviewDate) <= today;
                  return (
                    <div key={card.id} className="bg-white p-4 rounded-xl border border-slate-200 hover:border-indigo-400 transition flex justify-between items-start gap-4">
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[9px] font-black uppercase text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                            {card.palaceItemId ? '宮殿連線' : '獨立自建'}
                          </span>
                          {isDue ? (
                            <span className="text-[9px] font-black text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">待複習</span>
                          ) : (
                            <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                              {Math.max(0, Math.round((new Date(card.nextReviewDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)))} 天後到期
                            </span>
                          )}
                        </div>
                        <h4 className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug">{card.front}</h4>
                        <p className="text-[10px] text-slate-500 line-clamp-2 mt-1 leading-normal bg-slate-50 p-2 rounded">{card.back}</p>
                      </div>

                      <div className="text-[9px] text-slate-400 font-mono text-right shrink-0 space-y-1">
                        <div>已複習: {card.repetitions}次</div>
                        <div>複習間隔: {card.interval}天</div>
                        <div>係數: {card.easeFactor.toFixed(1)}x</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Card Modal */}
      {showAddCardModal && (
        <div id="add-card-modal" className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border-4 border-slate-900 shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-black text-slate-900 border-b-2 border-slate-100 pb-3 flex items-center gap-1.5">
              <Plus className="w-5 h-5 text-indigo-500" /> 建立全新記憶字卡
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  卡片正面 (提問、單字、概念)
                </label>
                <textarea
                  id="card-front-input"
                  value={cardFront}
                  onChange={(e) => setCardFront(e.target.value)}
                  placeholder="例：托福單字 - Benevolent"
                  rows={2}
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:outline-none focus:border-indigo-400 text-xs text-slate-800 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  卡片背面 (答案、釋義、聯想口訣)
                </label>
                <textarea
                  id="card-back-input"
                  value={cardBack}
                  onChange={(e) => setCardBack(e.target.value)}
                  placeholder="例：意思：仁慈的、善良的。&#10;樂高聯想：Caden 在積木城鎮中抱起一隻受傷的小狗，眼神好善良（benevolent）。"
                  rows={3}
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:outline-none focus:border-indigo-400 text-xs text-slate-800 resize-none"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t-2 border-slate-100">
              <button
                id="btn-add-card-cancel"
                onClick={() => setShowAddCardModal(false)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition text-xs border border-slate-300"
              >
                取消
              </button>
              <button
                id="btn-add-card-confirm"
                onClick={handleAddCard}
                disabled={!cardFront || !cardBack}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white font-bold rounded-xl transition text-xs"
              >
                建造字卡
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
