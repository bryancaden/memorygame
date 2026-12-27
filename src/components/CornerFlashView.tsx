import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameSession, DifficultyPreference } from '../types';
import { CUTE_DRAWINGS, CuteDrawing, CuteDrawingItem } from './CuteDrawings';
import {
  Play,
  RotateCw,
  Check,
  X,
  Volume2,
  VolumeX,
  Award,
  Zap,
  ChevronRight,
  ArrowLeft,
  Star,
} from 'lucide-react';

interface CornerFlashViewProps {
  onGameComplete: (session: GameSession) => void;
  onBricksEarned?: (count: number) => void;
  onClose?: () => void;
  defaultSoundEnabled?: boolean;
  defaultDifficulty?: DifficultyPreference;
}

type CornerKey = 'tl' | 'tr' | 'bl' | 'br';

const CORNER_META: Record<CornerKey, { label: string; short: string }> = {
  tl: { label: '左上角', short: '左上' },
  tr: { label: '右上角', short: '右上' },
  bl: { label: '左下角', short: '左下' },
  br: { label: '右下角', short: '右下' },
};

const CORNER_KEYS: CornerKey[] = ['tl', 'tr', 'bl', 'br'];

interface LevelConfig {
  level: number;
  title: string;
  flashMs: number;
  spanLabel: string;
  insetXPercent: number;
  insetYPercent: number;
  baseBricks: number;
}

const TOTAL_QUESTIONS = 10;

// 10 levels strictly progressing from under 1 second (0.95s) down to 0.40s
const LEVEL_CONFIGS: LevelConfig[] = [
  { level: 1, title: '基礎凝視', flashMs: 950, spanLabel: '內縮視幅', insetXPercent: 15, insetYPercent: 14, baseBricks: 3 },
  { level: 2, title: '餘光初探', flashMs: 880, spanLabel: '內縮視幅', insetXPercent: 13, insetYPercent: 13, baseBricks: 4 },
  { level: 3, title: '視幅展開', flashMs: 820, spanLabel: '標準視幅', insetXPercent: 11, insetYPercent: 11, baseBricks: 5 },
  { level: 4, title: '四角兼顧', flashMs: 760, spanLabel: '標準視幅', insetXPercent: 9.5, insetYPercent: 10, baseBricks: 6 },
  { level: 5, title: '瞬眼捕捉', flashMs: 700, spanLabel: '標準視幅', insetXPercent: 8, insetYPercent: 9, baseBricks: 7 },
  { level: 6, title: '廣角追蹤', flashMs: 640, spanLabel: '廣角視幅', insetXPercent: 6.5, insetYPercent: 8, baseBricks: 8 },
  { level: 7, title: '極速定位', flashMs: 580, spanLabel: '廣角視幅', insetXPercent: 5.5, insetYPercent: 7, baseBricks: 9 },
  { level: 8, title: '鷹眼餘光', flashMs: 520, spanLabel: '超廣視幅', insetXPercent: 4.5, insetYPercent: 6, baseBricks: 10 },
  { level: 9, title: '閃電全覽', flashMs: 460, spanLabel: '超廣視幅', insetXPercent: 3.5, insetYPercent: 5, baseBricks: 12 },
  { level: 10, title: '照相視幅', flashMs: 400, spanLabel: '極限廣角', insetXPercent: 2.5, insetYPercent: 4, baseBricks: 15 },
];

interface CornerQuestion {
  index: number;
  corners: Record<CornerKey, CuteDrawingItem>;
  targetCorner: CornerKey;
  options: CuteDrawingItem[];
}

interface AnswerRecord {
  questionIndex: number;
  targetCorner: CornerKey;
  correctDrawing: CuteDrawingItem;
  selectedDrawingId: string;
  isCorrect: boolean;
  responseMs: number;
}

type GamePhase = 'config' | 'ready' | 'flash' | 'answer' | 'feedback' | 'result';

function shuffleArray<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildStageQuestions(): CornerQuestion[] {
  const questions: CornerQuestion[] = [];
  // Ensure balanced coverage of all 4 corners across the 10 questions
  const cornerPool: CornerKey[] = shuffleArray([
    'tl', 'tr', 'bl', 'br',
    'tl', 'tr', 'bl', 'br',
    CORNER_KEYS[Math.floor(Math.random() * 4)],
    CORNER_KEYS[Math.floor(Math.random() * 4)],
  ]);

  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
    const picked = shuffleArray(CUTE_DRAWINGS);
    // 4 distinct drawings for the 4 corners
    const corners: Record<CornerKey, CuteDrawingItem> = {
      tl: picked[0],
      tr: picked[1],
      bl: picked[2],
      br: picked[3],
    };

    const targetCorner = cornerPool[i];
    const correctDrawing = corners[targetCorner];

    // MC distractors: 2 other corners from the same flash + 1 unseen drawing
    const otherCorners = shuffleArray(
      CORNER_KEYS.filter((k) => k !== targetCorner).map((k) => corners[k])
    ).slice(0, 2);
    const unseen = picked[4];

    const options = shuffleArray([correctDrawing, ...otherCorners, unseen]);

    questions.push({
      index: i,
      corners,
      targetCorner,
      options,
    });
  }

  return questions;
}

function playTone(type: 'flash' | 'correct' | 'wrong' | 'finish', enabled: boolean) {
  if (!enabled) return;
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const beep = (freq: number, start: number, duration: number, oscType: OscillatorType = 'sine', gainVal = 0.14) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = oscType;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(gainVal, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration);
    };

    if (type === 'flash') {
      beep(720, now, 0.055, 'sine', 0.07);
    } else if (type === 'correct') {
      beep(587.33, now, 0.1, 'sine', 0.14);
      beep(880, now + 0.08, 0.16, 'sine', 0.14);
    } else if (type === 'wrong') {
      beep(240, now, 0.16, 'triangle', 0.14);
      beep(190, now + 0.1, 0.18, 'triangle', 0.12);
    } else if (type === 'finish') {
      beep(523.25, now, 0.12, 'sine', 0.14);
      beep(659.25, now + 0.1, 0.12, 'sine', 0.14);
      beep(783.99, now + 0.2, 0.14, 'sine', 0.14);
      beep(1046.5, now + 0.32, 0.25, 'sine', 0.16);
    }
  } catch {
    // Ignore audio errors
  }
}

export default function CornerFlashView({
  onGameComplete,
  onClose,
  defaultSoundEnabled = true,
  defaultDifficulty = 'easy',
}: CornerFlashViewProps) {
  const [selectedLevel, setSelectedLevel] = useState<number>(() =>
    defaultDifficulty === 'hard' ? 7 : defaultDifficulty === 'medium' ? 4 : 1
  );
  const [phase, setPhase] = useState<GamePhase>('config');
  const [questions, setQuestions] = useState<CornerQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(defaultSoundEnabled);
  const [clearedLevels, setClearedLevels] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('corner_flash_cleared_levels');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [finalSummary, setFinalSummary] = useState<{
    correctCount: number;
    score: number;
    bricksEarned: number;
    totalSeconds: number;
    avgResponseSec: number;
    passed: boolean;
  } | null>(null);

  const timerRef = useRef<number | null>(null);
  const answerStartRef = useRef<number>(0);
  const stageStartRef = useRef<number>(0);

  const levelConfig = LEVEL_CONFIGS[selectedLevel - 1] || LEVEL_CONFIGS[0];
  const currentQuestion = questions[currentIdx] || null;

  const clearActiveTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearActiveTimer();
  }, [clearActiveTimer]);

  const startQuestionFlow = useCallback(
    (qIndex: number, activeConfig: LevelConfig) => {
      clearActiveTimer();
      setCurrentIdx(qIndex);
      setSelectedChoiceId(null);
      setPhase('ready');

      // Give player 750ms to lock eyes strictly on the center black dot
      timerRef.current = window.setTimeout(() => {
        setPhase('flash');
        playTone('flash', soundEnabled);

        timerRef.current = window.setTimeout(() => {
          setPhase('answer');
          answerStartRef.current = performance.now();
        }, activeConfig.flashMs);
      }, 750);
    },
    [clearActiveTimer, soundEnabled]
  );

  const handleStartLevel = (lvl: number = selectedLevel) => {
    const config = LEVEL_CONFIGS[lvl - 1] || LEVEL_CONFIGS[0];
    setSelectedLevel(lvl);
    const stageQuestions = buildStageQuestions();
    setQuestions(stageQuestions);
    setRecords([]);
    setFinalSummary(null);
    stageStartRef.current = performance.now();
    startQuestionFlow(0, config);
  };

  const finishStage = useCallback(
    (allRecords: AnswerRecord[]) => {
      clearActiveTimer();
      const correctCount = allRecords.filter((r) => r.isCorrect).length;
      const totalMs = Math.max(1000, performance.now() - stageStartRef.current);
      const totalSeconds = Math.round(totalMs / 1000);
      const avgResponseMs =
        allRecords.length > 0
          ? allRecords.reduce((sum, r) => sum + r.responseMs, 0) / allRecords.length
          : 0;
      const avgResponseSec = Number((avgResponseMs / 1000).toFixed(2));
      const passed = correctCount >= 8;

      const accuracyScore = correctCount * 100;
      const levelBonus = selectedLevel * 25;
      const speedBonus = Math.max(0, Math.round(150 - avgResponseSec * 25));
      const score = correctCount === 0 ? 0 : accuracyScore + levelBonus + speedBonus;

      let bricksEarned = 1;
      if (correctCount === TOTAL_QUESTIONS) {
        bricksEarned = levelConfig.baseBricks + 3;
      } else if (passed) {
        bricksEarned = levelConfig.baseBricks;
      } else if (correctCount >= 5) {
        bricksEarned = Math.max(2, Math.floor(levelConfig.baseBricks / 2));
      }

      if (passed) {
        setClearedLevels((prev) => {
          if (prev.includes(selectedLevel)) return prev;
          const next = [...prev, selectedLevel].sort((a, b) => a - b);
          try {
            localStorage.setItem('corner_flash_cleared_levels', JSON.stringify(next));
          } catch {
            // ignore storage error
          }
          return next;
        });
      }

      setFinalSummary({
        correctCount,
        score,
        bricksEarned,
        totalSeconds,
        avgResponseSec,
        passed,
      });
      setPhase('result');
      playTone('finish', soundEnabled);

      const session: GameSession = {
        id: `corner_flash_${Date.now()}`,
        gameType: 'corner-flash',
        score,
        timeSpent: totalSeconds,
        difficulty: `Lv.${selectedLevel}`,
        bricksEarned,
        date: new Date().toISOString(),
      };
      onGameComplete(session);
    },
    [clearActiveTimer, levelConfig.baseBricks, onGameComplete, selectedLevel, soundEnabled]
  );

  const advanceNext = useCallback(
    (latestRecords: AnswerRecord[]) => {
      clearActiveTimer();
      if (currentIdx + 1 < TOTAL_QUESTIONS) {
        startQuestionFlow(currentIdx + 1, levelConfig);
      } else {
        finishStage(latestRecords);
      }
    },
    [clearActiveTimer, currentIdx, finishStage, levelConfig, startQuestionFlow]
  );

  const handleSelectOption = useCallback(
    (drawingId: string) => {
      if (phase !== 'answer' || !currentQuestion) return;
      const responseMs = Math.max(100, performance.now() - answerStartRef.current);
      const correctDrawing = currentQuestion.corners[currentQuestion.targetCorner];
      const isCorrect = drawingId === correctDrawing.id;

      setSelectedChoiceId(drawingId);
      playTone(isCorrect ? 'correct' : 'wrong', soundEnabled);

      const newRecord: AnswerRecord = {
        questionIndex: currentIdx,
        targetCorner: currentQuestion.targetCorner,
        correctDrawing,
        selectedDrawingId: drawingId,
        isCorrect,
        responseMs,
      };
      const updatedRecords = [...records, newRecord];
      setRecords(updatedRecords);
      setPhase('feedback');

      clearActiveTimer();
      timerRef.current = window.setTimeout(() => {
        advanceNext(updatedRecords);
      }, 1350);
    },
    [advanceNext, clearActiveTimer, currentIdx, currentQuestion, phase, records, soundEnabled]
  );

  // Keyboard support: 1-4 or A-D to select MC option, Enter/Space to advance during feedback
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'answer' && currentQuestion) {
        const keyMap: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          a: 0,
          b: 1,
          c: 2,
          d: 3,
        };
        const idx = keyMap[e.key.toLowerCase()];
        if (idx !== undefined && currentQuestion.options[idx]) {
          e.preventDefault();
          handleSelectOption(currentQuestion.options[idx].id);
        }
      } else if (phase === 'feedback' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        advanceNext(records);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advanceNext, currentQuestion, handleSelectOption, phase, records]);

  const correctSoFar = records.filter((r) => r.isCorrect).length;
  const choiceLetters = ['A', 'B', 'C', 'D'];

  const getCornerPositionStyle = (corner: CornerKey): React.CSSProperties => {
    const x = `${levelConfig.insetXPercent}%`;
    const y = `${levelConfig.insetYPercent}%`;
    switch (corner) {
      case 'tl':
        return { top: y, left: x };
      case 'tr':
        return { top: y, right: x };
      case 'bl':
        return { bottom: y, left: x };
      case 'br':
        return { bottom: y, right: x };
    }
  };

  return (
    <div
      id="corner-flash-container"
      className="max-w-3xl mx-auto bg-white p-6 rounded-2xl border-4 border-slate-900 shadow-xl space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 pb-4 border-b-2 border-slate-100">
        <div>
          <p className="text-xs font-bold text-[#00852B] tracking-wide">
            關卡 7 · 四角餘光閃視訓練 · 共 10 關
          </p>
          <h2 className="text-2xl font-black text-slate-900 mt-0.5">
            Bryan &amp; Caden 廣角瞬視挑戰
          </h2>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center">
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            已通關 {clearedLevels.length} / 10 關
          </span>
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            title={soundEnabled ? '關閉音效' : '開啟音效'}
            aria-label={soundEnabled ? '關閉音效' : '開啟音效'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* CONFIG / 10-LEVEL SELECTION */}
      {phase === 'config' && (
        <div className="space-y-6">
          {/* Concise visual explanation */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 text-xs text-slate-600 leading-relaxed">
              <p className="font-black text-slate-800 text-sm">玩法與視幅訓練重點</p>
              <p>
                雙眼保持凝視畫面<strong className="text-slate-950">正中央的黑點</strong>，切勿轉動眼球。四個角落會在{' '}
                <strong className="text-[#D0021B]">0.95 秒至 0.40 秒</strong>內同時閃出 4 幅不同的可愛圖像，閃完後快速選出指定角落的圖像！每關共 10 題，答對 8 題即過關。
              </p>
            </div>

            {/* Mini visual schematic of 4 corners + center black dot */}
            <div className="w-32 h-24 shrink-0 bg-white rounded-xl border-2 border-slate-300 relative mx-auto sm:mx-0">
              <div className="absolute top-1.5 left-1.5">
                <CuteDrawing id="shiba" size={24} />
              </div>
              <div className="absolute top-1.5 right-1.5">
                <CuteDrawing id="penguin" size={24} />
              </div>
              <div className="absolute bottom-1.5 left-1.5">
                <CuteDrawing id="bee" size={24} />
              </div>
              <div className="absolute bottom-1.5 right-1.5">
                <CuteDrawing id="car" size={24} />
              </div>
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-slate-950" />
            </div>
          </div>

          {/* 10-Level Selector */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-slate-800">選擇關卡（第 1 關至第 10 關）</h3>
              <span className="text-xs text-slate-500 tabular-nums">
                目前選擇：Lv.{levelConfig.level} {levelConfig.title} · 閃視 {(levelConfig.flashMs / 1000).toFixed(2)} 秒 ·{' '}
                {levelConfig.spanLabel}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {LEVEL_CONFIGS.map((cfg) => {
                const isSelected = selectedLevel === cfg.level;
                const isCleared = clearedLevels.includes(cfg.level);
                return (
                  <button
                    key={cfg.level}
                    type="button"
                    onClick={() => setSelectedLevel(cfg.level)}
                    className={`p-3 rounded-xl border-2 text-left transition-all duration-150 cursor-pointer flex flex-col justify-between min-h-[92px] ${
                      isSelected
                        ? 'border-slate-900 bg-[#F5BB00] text-slate-950 shadow-md -translate-y-0.5'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-sm font-black tabular-nums">第 {cfg.level} 關</span>
                      {isCleared && (
                        <Star
                          className={`w-4 h-4 ${
                            isSelected ? 'text-slate-950 fill-slate-950' : 'text-amber-500 fill-amber-400'
                          }`}
                        />
                      )}
                    </div>
                    <div className="mt-1">
                      <p className="text-xs font-black truncate">{cfg.title}</p>
                      <p
                        className={`text-[11px] tabular-nums mt-0.5 ${
                          isSelected ? 'text-slate-900 font-bold' : 'text-slate-500'
                        }`}
                      >
                        {(cfg.flashMs / 1000).toFixed(2)}s · {cfg.spanLabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Start Button */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="text-xs text-slate-500 tabular-nums">
              過關獎勵：<strong className="text-amber-600">+{levelConfig.baseBricks} 塊積木</strong>（滿分 10/10 額外 +3 塊）
            </div>
            <button
              id="btn-corner-flash-start"
              type="button"
              onClick={() => handleStartLevel(selectedLevel)}
              className="w-full sm:w-auto px-8 py-3 bg-[#00852B] hover:bg-[#00a134] text-white font-black rounded-xl border-b-4 border-[#005c1e] shadow-md transition-all duration-150 active:translate-y-0.5 flex items-center justify-center gap-2 text-sm cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-white" />
              開始第 {levelConfig.level} 關（{(levelConfig.flashMs / 1000).toFixed(2)} 秒閃視）
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE PLAY SCREEN */}
      {(phase === 'ready' || phase === 'flash' || phase === 'answer' || phase === 'feedback') &&
        currentQuestion && (
          <div className="space-y-5">
            {/* Compact HUD */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-600 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200 tabular-nums">
              <div className="flex items-center gap-2">
                <span className="font-black text-slate-900">
                  第 {levelConfig.level} 關 · {levelConfig.title}
                </span>
                <span aria-hidden="true">·</span>
                <span>閃視 {(levelConfig.flashMs / 1000).toFixed(2)} 秒</span>
                <span aria-hidden="true">·</span>
                <span>{levelConfig.spanLabel}</span>
              </div>
              <div className="flex items-center gap-3">
                <span>
                  第 <strong className="text-slate-900">{currentIdx + 1}</strong> / {TOTAL_QUESTIONS} 題
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700">答對 {correctSoFar} 題</span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#00852B] transition-all duration-200"
                style={{ width: `${((currentIdx + (phase === 'feedback' ? 1 : 0)) / TOTAL_QUESTIONS) * 100}%` }}
              />
            </div>

            {/* 4-Corner Peripheral Vision Canvas with Center Black Fixation Dot */}
            <div className="relative w-full h-[320px] sm:h-[360px] rounded-2xl border-4 border-slate-900 bg-white overflow-hidden select-none shadow-inner">
              {/* Subtle corner guide ticks so player perceives the 4-corner frame */}
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-100" />
                <div className="absolute top-1/2 left-0 right-0 h-px bg-slate-100" />
              </div>

              {/* FOUR CORNERS */}
              {CORNER_KEYS.map((corner) => {
                const drawing = currentQuestion.corners[corner];
                const isTarget = currentQuestion.targetCorner === corner;
                const posStyle = getCornerPositionStyle(corner);

                if (phase === 'ready') {
                  return (
                    <div
                      key={corner}
                      style={posStyle}
                      className="absolute w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 flex items-center justify-center"
                    >
                      <span className="text-[11px] font-bold text-slate-300">
                        {CORNER_META[corner].short}
                      </span>
                    </div>
                  );
                }

                if (phase === 'flash') {
                  return (
                    <div
                      key={corner}
                      style={posStyle}
                      className={`absolute w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 ${drawing.accentBg} ${drawing.accentBorder} flex items-center justify-center shadow-sm`}
                    >
                      <CuteDrawing id={drawing.id} size={64} />
                    </div>
                  );
                }

                if (phase === 'answer') {
                  return (
                    <div
                      key={corner}
                      style={posStyle}
                      className={`absolute w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-3 flex flex-col items-center justify-center transition-all duration-150 ${
                        isTarget
                          ? 'bg-[#F5BB00] border-slate-900 text-slate-950 shadow-lg scale-105'
                          : 'bg-slate-100 border-slate-200 text-slate-400'
                      }`}
                    >
                      <span className="text-xl font-black">{isTarget ? '？' : '·'}</span>
                      <span className="text-[11px] font-black mt-0.5">{CORNER_META[corner].label}</span>
                    </div>
                  );
                }

                // phase === 'feedback'
                const wasCorrect =
                  selectedChoiceId === currentQuestion.corners[currentQuestion.targetCorner].id;

                return (
                  <div
                    key={corner}
                    style={posStyle}
                    className={`absolute w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-3 flex flex-col items-center justify-center transition-all ${
                      isTarget
                        ? wasCorrect
                          ? 'bg-emerald-50 border-emerald-600 shadow-md scale-105'
                          : 'bg-rose-50 border-[#D0021B] shadow-md scale-105'
                        : `${drawing.accentBg} ${drawing.accentBorder} opacity-75`
                    }`}
                  >
                    <CuteDrawing id={drawing.id} size={52} />
                    <span className="text-[10px] font-black text-slate-700 leading-none mt-0.5">
                      {drawing.name}
                    </span>
                    {isTarget && (
                      <span
                        className={`absolute -top-2 -right-2 w-6 h-6 rounded-full text-white flex items-center justify-center shadow ${
                          wasCorrect ? 'bg-emerald-600' : 'bg-[#D0021B]'
                        }`}
                      >
                        {wasCorrect ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                      </span>
                    )}
                  </div>
                );
              })}

              {/* CENTRAL BLACK FIXATION DOT (Always anchored dead-center) */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center pointer-events-none z-20">
                <div
                  className={`relative flex items-center justify-center rounded-full transition-transform duration-150 ${
                    phase === 'ready' ? 'w-11 h-11 border-2 border-slate-900/25' : 'w-8 h-8'
                  }`}
                >
                  <div className="w-5 h-5 rounded-full bg-slate-950 shadow-sm ring-2 ring-white" />
                </div>

                {phase === 'ready' && (
                  <p className="mt-2 px-3 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-black whitespace-nowrap shadow">
                    盯緊中間黑點 · 準備閃視！
                  </p>
                )}

                {phase === 'answer' && (
                  <p className="mt-2 px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-black whitespace-nowrap shadow">
                    剛才「{CORNER_META[currentQuestion.targetCorner].label}」是哪一幅圖？
                  </p>
                )}

                {phase === 'feedback' && (
                  <div
                    className={`mt-2 px-3.5 py-1.5 rounded-lg text-white text-xs font-black whitespace-nowrap shadow flex items-center gap-1.5 ${
                      selectedChoiceId === currentQuestion.corners[currentQuestion.targetCorner].id
                        ? 'bg-emerald-600'
                        : 'bg-[#D0021B]'
                    }`}
                  >
                    {selectedChoiceId === currentQuestion.corners[currentQuestion.targetCorner].id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>
                          答對！{CORNER_META[currentQuestion.targetCorner].label}是
                          {currentQuestion.corners[currentQuestion.targetCorner].name}
                        </span>
                      </>
                    ) : (
                      <>
                        <X className="w-3.5 h-3.5" />
                        <span>
                          正確答案：{CORNER_META[currentQuestion.targetCorner].label}是
                          {currentQuestion.corners[currentQuestion.targetCorner].name}
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* MC 4-Choice Image Cards */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {currentQuestion.options.map((opt, idx) => {
                  const correctId = currentQuestion.corners[currentQuestion.targetCorner].id;
                  const isChosen = selectedChoiceId === opt.id;
                  const isCorrectOpt = opt.id === correctId;

                  let btnStyle =
                    'bg-white border-slate-300 text-slate-900 hover:border-[#00852B] hover:bg-emerald-50/40';

                  if (phase === 'ready' || phase === 'flash') {
                    btnStyle = 'bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed';
                  } else if (phase === 'feedback') {
                    if (isCorrectOpt) {
                      btnStyle = 'bg-emerald-500 border-emerald-700 text-white shadow-md';
                    } else if (isChosen && !isCorrectOpt) {
                      btnStyle = 'bg-[#D0021B] border-red-900 text-white';
                    } else {
                      btnStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={phase !== 'answer'}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`min-h-[86px] px-3 py-2.5 rounded-xl border-2 border-b-4 font-black transition-all duration-150 flex flex-col items-center justify-center gap-1 cursor-pointer active:translate-y-0.5 relative ${btnStyle}`}
                    >
                      <span className="absolute top-1.5 left-2 text-[11px] font-mono opacity-65">
                        {choiceLetters[idx]}
                      </span>
                      {phase === 'ready' || phase === 'flash' ? (
                        <span className="text-xl font-black opacity-40">？</span>
                      ) : (
                        <>
                          <CuteDrawing id={opt.id} size={44} />
                          <span className="text-xs font-black">{opt.name}</span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Bottom utility row */}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => {
                    clearActiveTimer();
                    setPhase('config');
                  }}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  中止並重選關卡
                </button>

                {phase === 'feedback' && (
                  <button
                    type="button"
                    onClick={() => advanceNext(records)}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    {currentIdx + 1 < TOTAL_QUESTIONS ? '立即下一題' : '查看總成績'}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

      {/* RESULT SCREEN (NEVER AUTO-REDIRECTS) */}
      {phase === 'result' && finalSummary && (
        <div className="space-y-6 py-2">
          <div className="text-center space-y-2">
            <div
              className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center border-4 ${
                finalSummary.passed
                  ? 'bg-amber-100 border-[#F5BB00] text-amber-700'
                  : 'bg-slate-100 border-slate-300 text-slate-600'
              }`}
            >
              {finalSummary.passed ? <Award className="w-9 h-9" /> : <Zap className="w-9 h-9" />}
            </div>

            <h3 className="text-2xl font-black text-slate-900">
              {finalSummary.correctCount === TOTAL_QUESTIONS
                ? `滿分通關！第 ${levelConfig.level} 關超廣角神眼！`
                : finalSummary.passed
                  ? `挑戰成功！通過第 ${levelConfig.level} 關 · ${levelConfig.title}`
                  : `完成第 ${levelConfig.level} 關練習，再試一次！`}
            </h3>
            <p className="text-xs text-slate-500">
              {finalSummary.passed
                ? `Bryan 與 Caden 拍手叫好！在 ${(levelConfig.flashMs / 1000).toFixed(2)} 秒極速閃視下，四個角落都能一眼鎖定！`
                : '小秘訣：眼睛放鬆盯住黑點中央，用整體餘光感受四個角，答對 8 題即可點亮星星！'}
            </p>
          </div>

          {/* 4 Key Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
              <p className="text-[11px] font-bold text-slate-500">答對題數</p>
              <p className="text-xl font-black text-slate-900 tabular-nums mt-0.5">
                {finalSummary.correctCount} / {TOTAL_QUESTIONS}
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
              <p className="text-[11px] font-bold text-slate-500">本關得分</p>
              <p className="text-xl font-black text-[#00852B] tabular-nums mt-0.5">{finalSummary.score}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
              <p className="text-[11px] font-bold text-slate-500">平均作答</p>
              <p className="text-xl font-black text-slate-900 tabular-nums mt-0.5">
                {finalSummary.avgResponseSec}s
              </p>
            </div>
            <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 text-center">
              <p className="text-[11px] font-bold text-amber-800">獲得積木</p>
              <p className="text-xl font-black text-amber-600 tabular-nums mt-0.5">
                🧱 +{finalSummary.bricksEarned}
              </p>
            </div>
          </div>

          {/* 10-Question Visual Breakdown */}
          <div className="space-y-2">
            <p className="text-xs font-black text-slate-700">本關 10 題作答紀錄</p>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {records.map((rec, i) => (
                <div
                  key={i}
                  className={`p-2 rounded-xl border-2 flex flex-col items-center justify-center gap-1 ${
                    rec.isCorrect
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-rose-50 border-rose-300'
                  }`}
                  title={`第 ${i + 1} 題（${CORNER_META[rec.targetCorner].label}）：${rec.correctDrawing.name}`}
                >
                  <span className="text-[10px] font-black text-slate-500">
                    {CORNER_META[rec.targetCorner].short}
                  </span>
                  <CuteDrawing id={rec.correctDrawing.id} size={28} />
                  <span
                    className={`text-[10px] font-black ${
                      rec.isCorrect ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {rec.isCorrect ? '✓' : '✗'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Explicit User Navigation Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2 border-t border-slate-100">
            <button
              id="btn-corner-retry"
              type="button"
              onClick={() => handleStartLevel(selectedLevel)}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl border border-slate-300 text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCw className="w-3.5 h-3.5" />
              再玩第 {selectedLevel} 關
            </button>

            {selectedLevel < 10 && (
              <button
                id="btn-corner-next"
                type="button"
                onClick={() => handleStartLevel(selectedLevel + 1)}
                className="px-5 py-2.5 bg-[#F5BB00] hover:bg-[#ffc812] text-slate-950 font-black rounded-xl border-b-4 border-[#c49600] text-xs flex items-center gap-1.5 shadow transition-all active:translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                挑戰第 {selectedLevel + 1} 關（{(LEVEL_CONFIGS[selectedLevel].flashMs / 1000).toFixed(2)}s）
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            <button
              id="btn-corner-levels"
              type="button"
              onClick={() => setPhase('config')}
              className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-xl border border-slate-300 text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              選擇其他關卡
            </button>

            <button
              id="btn-corner-back"
              type="button"
              onClick={() => {
                setPhase('config');
                if (onClose) onClose();
              }}
              className="px-6 py-2.5 bg-[#00852B] hover:bg-[#00a134] text-white font-black rounded-xl border-b-4 border-[#005c1e] text-xs shadow transition-all active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              返回大廳
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
