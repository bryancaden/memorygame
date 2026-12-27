import React from 'react';

export interface CuteDrawingItem {
  id: string;
  name: string;
  unit: string;
  accentBg: string;
  accentBorder: string;
}

export const CUTE_DRAWINGS: CuteDrawingItem[] = [
  { id: 'shiba', name: '小柴犬', unit: '隻', accentBg: 'bg-amber-50', accentBorder: 'border-amber-300' },
  { id: 'bear', name: '小棕熊', unit: '隻', accentBg: 'bg-orange-50', accentBorder: 'border-orange-300' },
  { id: 'bunny', name: '小白兔', unit: '隻', accentBg: 'bg-pink-50', accentBorder: 'border-pink-300' },
  { id: 'kitty', name: '小橘貓', unit: '隻', accentBg: 'bg-yellow-50', accentBorder: 'border-yellow-300' },
  { id: 'panda', name: '小熊貓', unit: '隻', accentBg: 'bg-emerald-50', accentBorder: 'border-emerald-300' },
  { id: 'apple', name: '紅蘋果', unit: '顆', accentBg: 'bg-rose-50', accentBorder: 'border-rose-300' },
  { id: 'cupcake', name: '草莓蛋糕', unit: '個', accentBg: 'bg-fuchsia-50', accentBorder: 'border-fuchsia-300' },
  { id: 'star', name: '微笑星星', unit: '顆', accentBg: 'bg-sky-50', accentBorder: 'border-sky-300' },
  { id: 'rocket', name: '小火箭', unit: '架', accentBg: 'bg-indigo-50', accentBorder: 'border-indigo-300' },
  { id: 'duck', name: '小黃鴨', unit: '隻', accentBg: 'bg-cyan-50', accentBorder: 'border-cyan-300' },
  { id: 'dino', name: '恐龍寶寶', unit: '隻', accentBg: 'bg-lime-50', accentBorder: 'border-lime-300' },
  { id: 'whale', name: '藍鯨魚', unit: '條', accentBg: 'bg-blue-50', accentBorder: 'border-blue-300' },
  { id: 'penguin', name: '小企鵝', unit: '隻', accentBg: 'bg-slate-50', accentBorder: 'border-slate-300' },
  { id: 'bee', name: '小蜜蜂', unit: '隻', accentBg: 'bg-amber-50', accentBorder: 'border-amber-300' },
  { id: 'strawberry', name: '紅草莓', unit: '顆', accentBg: 'bg-rose-50', accentBorder: 'border-rose-300' },
  { id: 'car', name: '小汽車', unit: '輛', accentBg: 'bg-red-50', accentBorder: 'border-red-300' },
];

interface CuteDrawingProps {
  id: string;
  size?: number;
  className?: string;
}

export const CuteDrawing: React.FC<CuteDrawingProps> = ({ id, size = 56, className = '' }) => {
  const renderArt = () => {
    switch (id) {
      case 'shiba':
        return (
          <>
            {/* Ears */}
            <path d="M16 26 L12 8 L28 18 Z" fill="#E89B3C" stroke="#4A2E14" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M16 22 L15 13 L24 19 Z" fill="#FDE6C4" />
            <path d="M48 26 L52 8 L36 18 Z" fill="#E89B3C" stroke="#4A2E14" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M48 22 L49 13 L40 19 Z" fill="#FDE6C4" />
            {/* Face */}
            <ellipse cx="32" cy="36" rx="21" ry="18" fill="#F2A949" stroke="#4A2E14" strokeWidth="2.5" />
            {/* White cheeks / muzzle */}
            <path d="M14 40 C16 32, 26 32, 32 37 C38 32, 48 32, 50 40 C48 50, 38 54, 32 54 C26 54, 16 50, 14 40 Z" fill="#FFF7EB" />
            {/* Eyebrows */}
            <ellipse cx="24" cy="28" rx="2.4" ry="1.5" fill="#FFF7EB" />
            <ellipse cx="40" cy="28" rx="2.4" ry="1.5" fill="#FFF7EB" />
            {/* Eyes */}
            <circle cx="24" cy="34" r="2.8" fill="#2D1B0E" />
            <circle cx="23" cy="33" r="1" fill="#FFFFFF" />
            <circle cx="40" cy="34" r="2.8" fill="#2D1B0E" />
            <circle cx="39" cy="33" r="1" fill="#FFFFFF" />
            {/* Rosy cheeks */}
            <ellipse cx="18" cy="40" rx="3.2" ry="1.8" fill="#FF9AA2" opacity="0.75" />
            <ellipse cx="46" cy="40" rx="3.2" ry="1.8" fill="#FF9AA2" opacity="0.75" />
            {/* Nose & smile */}
            <ellipse cx="32" cy="39" rx="3.2" ry="2.2" fill="#2D1B0E" />
            <path d="M27 43 Q32 47 37 43" fill="none" stroke="#4A2E14" strokeWidth="2.2" strokeLinecap="round" />
          </>
        );

      case 'bear':
        return (
          <>
            {/* Ears */}
            <circle cx="16" cy="18" r="8" fill="#B8733E" stroke="#4A2B13" strokeWidth="2.5" />
            <circle cx="16" cy="18" r="4" fill="#F6CCA6" />
            <circle cx="48" cy="18" r="8" fill="#B8733E" stroke="#4A2B13" strokeWidth="2.5" />
            <circle cx="48" cy="18" r="4" fill="#F6CCA6" />
            {/* Head */}
            <ellipse cx="32" cy="36" rx="21" ry="19" fill="#C98249" stroke="#4A2B13" strokeWidth="2.5" />
            {/* Muzzle */}
            <ellipse cx="32" cy="42" rx="9" ry="7" fill="#FDE4C8" />
            {/* Eyes */}
            <circle cx="23" cy="33" r="2.8" fill="#2D1B0E" />
            <circle cx="22" cy="32" r="1" fill="#FFFFFF" />
            <circle cx="41" cy="33" r="2.8" fill="#2D1B0E" />
            <circle cx="40" cy="32" r="1" fill="#FFFFFF" />
            {/* Cheeks */}
            <ellipse cx="17" cy="39" rx="3.4" ry="2" fill="#FF8FA3" opacity="0.7" />
            <ellipse cx="47" cy="39" rx="3.4" ry="2" fill="#FF8FA3" opacity="0.7" />
            {/* Nose & mouth */}
            <ellipse cx="32" cy="39" rx="3.2" ry="2.2" fill="#3D2210" />
            <path d="M28 43 Q32 46.5 36 43" fill="none" stroke="#3D2210" strokeWidth="2.2" strokeLinecap="round" />
          </>
        );

      case 'bunny':
        return (
          <>
            {/* Long ears */}
            <ellipse cx="22" cy="17" rx="5.5" ry="13" transform="rotate(-10 22 17)" fill="#FFFFFF" stroke="#475569" strokeWidth="2.5" />
            <ellipse cx="22" cy="18" rx="2.6" ry="8.5" transform="rotate(-10 22 18)" fill="#FDA4AF" />
            <ellipse cx="42" cy="17" rx="5.5" ry="13" transform="rotate(10 42 17)" fill="#FFFFFF" stroke="#475569" strokeWidth="2.5" />
            <ellipse cx="42" cy="18" rx="2.6" ry="8.5" transform="rotate(10 42 18)" fill="#FDA4AF" />
            {/* Head */}
            <ellipse cx="32" cy="40" rx="19" ry="16" fill="#FFFFFF" stroke="#475569" strokeWidth="2.5" />
            {/* Eyes */}
            <circle cx="24" cy="38" r="2.8" fill="#1E293B" />
            <circle cx="23" cy="37" r="1" fill="#FFFFFF" />
            <circle cx="40" cy="38" r="2.8" fill="#1E293B" />
            <circle cx="39" cy="37" r="1" fill="#FFFFFF" />
            {/* Rosy cheeks */}
            <ellipse cx="18" cy="43" rx="3.5" ry="2" fill="#FB7185" opacity="0.65" />
            <ellipse cx="46" cy="43" rx="3.5" ry="2" fill="#FB7185" opacity="0.65" />
            {/* Nose & mouth */}
            <polygon points="32,43 29.5,40.5 34.5,40.5" fill="#F43F5E" />
            <path d="M28 45.5 Q32 48.5 36 45.5" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case 'kitty':
        return (
          <>
            {/* Ears */}
            <path d="M14 27 L11 10 L27 19 Z" fill="#FFB347" stroke="#5C3310" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M15 23 L14 15 L23 20 Z" fill="#FFC1CC" />
            <path d="M50 27 L53 10 L37 19 Z" fill="#FFB347" stroke="#5C3310" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M49 23 L50 15 L41 20 Z" fill="#FFC1CC" />
            {/* Head */}
            <ellipse cx="32" cy="37" rx="20" ry="17" fill="#FFBE5C" stroke="#5C3310" strokeWidth="2.5" />
            {/* Forehead stripes */}
            <path d="M32 20 L32 26 M26 21 L27 26 M38 21 L37 26" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
            {/* Whiskers */}
            <path d="M8 36 L17 37 M8 42 L17 41 M56 36 L47 37 M56 42 L47 41" stroke="#5C3310" strokeWidth="1.8" strokeLinecap="round" />
            {/* Eyes */}
            <circle cx="23" cy="36" r="2.8" fill="#2D1B0E" />
            <circle cx="22" cy="35" r="1" fill="#FFFFFF" />
            <circle cx="41" cy="36" r="2.8" fill="#2D1B0E" />
            <circle cx="40" cy="35" r="1" fill="#FFFFFF" />
            {/* Cheeks */}
            <ellipse cx="18" cy="41" rx="3" ry="1.8" fill="#FF8FA3" opacity="0.75" />
            <ellipse cx="46" cy="41" rx="3" ry="1.8" fill="#FF8FA3" opacity="0.75" />
            {/* Cute cat mouth */}
            <polygon points="32,41 29.8,39 34.2,39" fill="#F43F5E" />
            <path d="M27 43.5 Q29.5 46 32 43.5 Q34.5 46 37 43.5" fill="none" stroke="#5C3310" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case 'panda':
        return (
          <>
            {/* Black ears */}
            <circle cx="16" cy="18" r="7.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
            <circle cx="48" cy="18" r="7.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
            {/* White head */}
            <ellipse cx="32" cy="36" rx="21" ry="18" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
            {/* Eye patches */}
            <ellipse cx="22" cy="35" rx="6.2" ry="5" transform="rotate(-18 22 35)" fill="#1E293B" />
            <ellipse cx="42" cy="35" rx="6.2" ry="5" transform="rotate(18 42 35)" fill="#1E293B" />
            {/* Eyes */}
            <circle cx="23" cy="34.5" r="2" fill="#FFFFFF" />
            <circle cx="23.5" cy="34.5" r="1" fill="#0F172A" />
            <circle cx="41" cy="34.5" r="2" fill="#FFFFFF" />
            <circle cx="40.5" cy="34.5" r="1" fill="#0F172A" />
            {/* Cheeks */}
            <ellipse cx="16" cy="42" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.8" />
            <ellipse cx="48" cy="42" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.8" />
            {/* Nose & mouth */}
            <ellipse cx="32" cy="40" rx="3" ry="2" fill="#1E293B" />
            <path d="M28 44 Q32 47 36 44" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case 'apple':
        return (
          <>
            {/* Stem & Leaf */}
            <path d="M32 18 Q33 10 36 8" fill="none" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
            <path d="M34 14 Q44 6 48 14 Q41 20 34 14 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2" strokeLinejoin="round" />
            {/* Apple body */}
            <path d="M32 20 C22 15, 11 22, 12 36 C13 49, 23 56, 32 53 C41 56, 51 49, 52 36 C53 22, 42 15, 32 20 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
            {/* Gloss */}
            <ellipse cx="20" cy="28" rx="3.5" ry="6" transform="rotate(20 20 28)" fill="#FCA5A5" opacity="0.7" />
            {/* Cute face */}
            <circle cx="24" cy="36" r="2.6" fill="#2D0A0A" />
            <circle cx="23.2" cy="35" r="0.9" fill="#FFFFFF" />
            <circle cx="40" cy="36" r="2.6" fill="#2D0A0A" />
            <circle cx="39.2" cy="35" r="0.9" fill="#FFFFFF" />
            <ellipse cx="19" cy="41" rx="2.8" ry="1.5" fill="#FECACA" opacity="0.7" />
            <ellipse cx="45" cy="41" rx="2.8" ry="1.5" fill="#FECACA" opacity="0.7" />
            <path d="M28 41 Q32 45 36 41" fill="none" stroke="#2D0A0A" strokeWidth="2.2" strokeLinecap="round" />
          </>
        );

      case 'cupcake':
        return (
          <>
            {/* Wrapper */}
            <path d="M16 36 L48 36 L44 55 L20 55 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M24 37 L26 54 M32 37 L32 54 M40 37 L38 54" stroke="#B45309" strokeWidth="1.8" />
            {/* Frosting cloud */}
            <path d="M13 37 C11 28, 19 23, 24 23 C25 16, 39 16, 40 23 C45 23, 53 28, 51 37 Z" fill="#F9A8D4" stroke="#831843" strokeWidth="2.5" strokeLinejoin="round" />
            {/* Cherry */}
            <circle cx="32" cy="15" r="5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
            <circle cx="30.5" cy="13.5" r="1.3" fill="#FFFFFF" />
            {/* Cute face on frosting */}
            <circle cx="25" cy="30" r="2.2" fill="#4A044E" />
            <circle cx="39" cy="30" r="2.2" fill="#4A044E" />
            <path d="M29 32.5 Q32 35 35 32.5" fill="none" stroke="#4A044E" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case 'star':
        return (
          <>
            <path
              d="M32 7 L39.5 22 L56 24.5 L44 36 L47 53 L32 45 L17 53 L20 36 L8 24.5 L24.5 22 Z"
              fill="#FACC15"
              stroke="#854D0E"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="25" cy="32" r="2.5" fill="#422006" />
            <circle cx="24.2" cy="31" r="0.9" fill="#FFFFFF" />
            <circle cx="39" cy="32" r="2.5" fill="#422006" />
            <circle cx="38.2" cy="31" r="0.9" fill="#FFFFFF" />
            <ellipse cx="21" cy="36" rx="2.6" ry="1.4" fill="#FB7185" opacity="0.7" />
            <ellipse cx="43" cy="36" rx="2.6" ry="1.4" fill="#FB7185" opacity="0.7" />
            <path d="M28.5 36.5 Q32 40 35.5 36.5" fill="none" stroke="#422006" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case 'rocket':
        return (
          <>
            {/* Flame */}
            <path d="M26 48 Q32 61 38 48 Z" fill="#F97316" />
            <path d="M29 48 Q32 56 35 48 Z" fill="#FDE047" />
            {/* Fins */}
            <path d="M20 35 L11 47 L22 45 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M44 35 L53 47 L42 45 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
            {/* Body */}
            <path d="M32 7 C22 15, 20 28, 21 47 L43 47 C44 28, 42 15, 32 7 Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.5" strokeLinejoin="round" />
            {/* Nose cone */}
            <path d="M32 7 C27 11, 24 16, 23 20 L41 20 C40 16, 37 11, 32 7 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
            {/* Window */}
            <circle cx="32" cy="31" r="7" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.2" />
            <circle cx="30" cy="29" r="2" fill="#E0F2FE" />
          </>
        );

      case 'duck':
        return (
          <>
            {/* Body */}
            <ellipse cx="34" cy="43" rx="18" ry="12" fill="#FDE047" stroke="#854D0E" strokeWidth="2.5" />
            {/* Head */}
            <circle cx="26" cy="25" r="13" fill="#FDE047" stroke="#854D0E" strokeWidth="2.5" />
            {/* Little hair tuft */}
            <path d="M24 12 Q26 7 29 12" fill="none" stroke="#854D0E" strokeWidth="2.2" strokeLinecap="round" />
            {/* Wing */}
            <path d="M30 39 Q43 37 45 45 Q36 50 30 44 Z" fill="#FACC15" stroke="#854D0E" strokeWidth="2" />
            {/* Beak */}
            <ellipse cx="14" cy="28" rx="6" ry="3.6" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
            {/* Eye */}
            <circle cx="23" cy="23" r="2.7" fill="#1E293B" />
            <circle cx="22.2" cy="22" r="0.9" fill="#FFFFFF" />
            {/* Blush */}
            <ellipse cx="28" cy="28" rx="3" ry="1.8" fill="#FB7185" opacity="0.7" />
          </>
        );

      case 'dino':
        return (
          <>
            {/* Back spikes */}
            <polygon points="44,18 51,16 47,23" fill="#FACC15" stroke="#14532D" strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="47,27 54,27 49,33" fill="#FACC15" stroke="#14532D" strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="48,37 55,39 48,43" fill="#FACC15" stroke="#14532D" strokeWidth="1.8" strokeLinejoin="round" />
            {/* Body & head */}
            <path
              d="M15 26 C15 15, 28 12, 38 16 C46 19, 49 30, 48 44 C48 51, 42 54, 34 54 L24 54 C18 54, 15 48, 17 42 C18 39, 22 38, 22 35 C17 34, 15 31, 15 26 Z"
              fill="#4ADE80"
              stroke="#14532D"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Belly */}
            <path d="M22 40 C28 40, 32 45, 31 53 L23 53 C19 53, 18 44, 22 40 Z" fill="#FEF08A" />
            {/* Eye */}
            <circle cx="26" cy="24" r="2.8" fill="#14532D" />
            <circle cx="25.2" cy="23" r="1" fill="#FFFFFF" />
            {/* Cheek & Smile */}
            <ellipse cx="31" cy="28" rx="3" ry="1.8" fill="#FB7185" opacity="0.7" />
            <path d="M18 31 Q23 34 28 31" fill="none" stroke="#14532D" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case 'penguin':
        return (
          <>
            {/* Feet */}
            <ellipse cx="23" cy="54" rx="6" ry="3.2" fill="#F97316" stroke="#7C2D12" strokeWidth="2" />
            <ellipse cx="41" cy="54" rx="6" ry="3.2" fill="#F97316" stroke="#7C2D12" strokeWidth="2" />
            {/* Flippers */}
            <ellipse cx="13" cy="37" rx="4.5" ry="10" transform="rotate(18 13 37)" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
            <ellipse cx="51" cy="37" rx="4.5" ry="10" transform="rotate(-18 51 37)" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
            {/* Body */}
            <ellipse cx="32" cy="34" rx="18" ry="21" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
            {/* White belly & face */}
            <path d="M20 26 C20 18, 28 18, 32 23 C36 18, 44 18, 44 26 C46 39, 43 51, 32 51 C21 51, 18 39, 20 26 Z" fill="#FFFFFF" />
            {/* Eyes */}
            <circle cx="24" cy="27" r="2.6" fill="#0F172A" />
            <circle cx="23.2" cy="26.2" r="0.9" fill="#FFFFFF" />
            <circle cx="40" cy="27" r="2.6" fill="#0F172A" />
            <circle cx="39.2" cy="26.2" r="0.9" fill="#FFFFFF" />
            {/* Cheeks & Beak */}
            <ellipse cx="19.5" cy="31.5" rx="2.8" ry="1.6" fill="#FDA4AF" opacity="0.8" />
            <ellipse cx="44.5" cy="31.5" rx="2.8" ry="1.6" fill="#FDA4AF" opacity="0.8" />
            <polygon points="32,35 27,29.5 37,29.5" fill="#FB923C" stroke="#9A3412" strokeWidth="1.8" strokeLinejoin="round" />
          </>
        );

      case 'bee':
        return (
          <>
            {/* Wings */}
            <ellipse cx="24" cy="20" rx="8" ry="10" transform="rotate(-22 24 20)" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
            <ellipse cx="40" cy="20" rx="8" ry="10" transform="rotate(22 40 20)" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
            {/* Antennae */}
            <path d="M18 26 Q14 17 11 19 M23 24 Q22 15 18 16" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
            {/* Body */}
            <ellipse cx="34" cy="38" rx="19" ry="14" fill="#FACC15" stroke="#1E293B" strokeWidth="2.5" />
            {/* Stripes */}
            <path d="M31 24.5 L31 51.5 M40 25.5 L40 50.5" stroke="#1E293B" strokeWidth="4.5" />
            {/* Stinger */}
            <polygon points="53,38 59,38 53,42" fill="#1E293B" />
            {/* Cute face */}
            <circle cx="22" cy="36" r="2.6" fill="#1E293B" />
            <circle cx="21.2" cy="35.2" r="0.9" fill="#FFFFFF" />
            <ellipse cx="25.5" cy="40.5" rx="2.8" ry="1.6" fill="#FB7185" opacity="0.75" />
            <path d="M17 41 Q20 44 23 41" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case 'strawberry':
        return (
          <>
            {/* Leaf crown */}
            <path d="M18 21 L26 14 L32 19 L38 14 L46 21 L39 24 L32 21 L25 24 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2" strokeLinejoin="round" />
            <path d="M32 17 L32 10" stroke="#15803D" strokeWidth="2.8" strokeLinecap="round" />
            {/* Berry body */}
            <path d="M16 24 C14 36, 22 54, 32 55 C42 54, 50 36, 48 24 C44 19, 20 19, 16 24 Z" fill="#F43F5E" stroke="#881337" strokeWidth="2.5" />
            {/* Seeds */}
            <circle cx="22" cy="29" r="1.2" fill="#FEF08A" />
            <circle cx="42" cy="29" r="1.2" fill="#FEF08A" />
            <circle cx="25" cy="46" r="1.2" fill="#FEF08A" />
            <circle cx="39" cy="46" r="1.2" fill="#FEF08A" />
            <circle cx="32" cy="49" r="1.2" fill="#FEF08A" />
            {/* Cute face */}
            <circle cx="25" cy="35" r="2.5" fill="#2D0A14" />
            <circle cx="24.2" cy="34.2" r="0.9" fill="#FFFFFF" />
            <circle cx="39" cy="35" r="2.5" fill="#2D0A14" />
            <circle cx="38.2" cy="34.2" r="0.9" fill="#FFFFFF" />
            <path d="M29 39.5 Q32 42.5 35 39.5" fill="none" stroke="#2D0A14" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case 'car':
        return (
          <>
            {/* Car roof */}
            <path d="M18 33 L24 19 L42 19 L48 33 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" strokeLinejoin="round" />
            {/* Windows */}
            <path d="M22 32 L26 22 L32 22 L32 32 Z" fill="#BAE6FD" stroke="#1E3A8A" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M35 32 L35 22 L40 22 L44 32 Z" fill="#BAE6FD" stroke="#1E3A8A" strokeWidth="1.8" strokeLinejoin="round" />
            {/* Car body */}
            <rect x="9" y="32" width="46" height="15" rx="6" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
            {/* Headlight */}
            <circle cx="51" cy="38" r="2.8" fill="#FEF08A" stroke="#854D0E" strokeWidth="1.5" />
            {/* Wheels */}
            <circle cx="20" cy="48" r="7" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
            <circle cx="20" cy="48" r="2.8" fill="#E2E8F0" />
            <circle cx="44" cy="48" r="7" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
            <circle cx="44" cy="48" r="2.8" fill="#E2E8F0" />
          </>
        );

      case 'whale':
      default:
        return (
          <>
            {/* Water spout */}
            <path d="M31 19 L31 11 M31 11 Q25 6 22 11 M31 11 Q37 6 40 11" fill="none" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" />
            {/* Tail */}
            <path d="M47 38 C53 33, 57 29, 55 25 C51 25, 48 29, 46 33 C51 34, 56 38, 57 42 C53 44, 49 42, 47 38 Z" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.2" strokeLinejoin="round" />
            {/* Body */}
            <path d="M10 38 C10 24, 21 19, 34 20 C44 21, 50 30, 49 41 C48 49, 39 52, 26 52 C14 52, 10 46, 10 38 Z" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="2.5" />
            {/* Belly */}
            <path d="M11 41 C18 41, 28 42, 34 51 C22 52, 12 49, 11 41 Z" fill="#E0F2FE" />
            {/* Eye */}
            <circle cx="21" cy="34" r="2.7" fill="#1E293B" />
            <circle cx="20.2" cy="33" r="1" fill="#FFFFFF" />
            {/* Rosy cheek & smile */}
            <ellipse cx="27" cy="38" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.8" />
            <path d="M14 40 Q19 43 24 40" fill="none" stroke="#1E3A8A" strokeWidth="2" strokeLinecap="round" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`select-none ${className}`}
      aria-hidden="true"
    >
      {renderArt()}
    </svg>
  );
};
