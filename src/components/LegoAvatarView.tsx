import React from 'react';
import { LegoAvatar } from '../types';

interface LegoAvatarViewProps {
  avatar: LegoAvatar;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export default function LegoAvatarView({ avatar, size = 'md' }: LegoAvatarViewProps) {
  const sizeClasses = {
    sm: { container: 'w-10 h-12', head: 'w-4 h-4', torso: 'w-7 h-5', legs: 'w-6 h-4' },
    md: { container: 'w-16 h-20', head: 'w-6 h-6', torso: 'w-11 h-8', legs: 'w-10 h-6' },
    lg: { container: 'w-24 h-32', head: 'w-9 h-9', torso: 'w-16 h-12', legs: 'w-14 h-9' },
    xl: { container: 'w-36 h-48', head: 'w-14 h-14', torso: 'w-24 h-18', legs: 'w-22 h-13' },
  };

  const currentSize = sizeClasses[size];

  // Map color identifiers to hex or tailwind colors
  const colorMap: Record<string, string> = {
    yellow: '#FCD34D', // Amber 300
    red: '#EF4444',    // Red 500
    blue: '#3B82F6',   // Blue 500
    green: '#10B981',  // Emerald 500
    orange: '#F97316', // Orange 500
    purple: '#8B5CF6', // Purple 500
    black: '#1F2937',  // Gray 800
    white: '#F9FAFB',  // Gray 50
    brown: '#78350F',  // Amber 900
  };

  const getHexColor = (col: string) => colorMap[col] || col;

  return (
    <div id={`lego-avatar-${avatar.head}-${avatar.torso}`} className={`flex flex-col items-center justify-center relative ${currentSize.container} select-none`}>
      {/* Accessory / Hair / Hat */}
      <div className="relative z-30 -mb-1 flex justify-center">
        {avatar.accessory === 'cap' && (
          <svg className={`${size === 'sm' ? 'h-3' : size === 'md' ? 'h-5' : size === 'lg' ? 'h-7' : 'h-10'}`} viewBox="0 0 40 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5 20C5 12 12 6 20 6C28 6 35 12 35 20H5Z" fill="#EF4444" />
            <path d="M15 6C15 2.68629 20 0 20 0C20 0 25 2.68629 25 6H15Z" fill="#DC2626" />
            <rect x="0" y="16" width="30" height="4" rx="2" fill="#EF4444" />
          </svg>
        )}
        {avatar.accessory === 'helmet' && (
          <svg className={`${size === 'sm' ? 'h-4' : size === 'md' ? 'h-6' : size === 'lg' ? 'h-9' : 'h-12'}`} viewBox="0 0 40 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 24C6 12 12 4 20 4C28 4 34 12 34 24H6Z" fill="#10B981" />
            <rect x="12" y="0" width="16" height="5" rx="2" fill="#059669" />
            <path d="M4 18H36V22H4V18Z" fill="#047857" />
          </svg>
        )}
        {avatar.accessory === 'hair' && (
          <svg className={`${size === 'sm' ? 'h-4' : size === 'md' ? 'h-6' : size === 'lg' ? 'h-8' : 'h-12'}`} viewBox="0 0 40 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7 16C5 12 7 4 14 3C21 2 24 5 28 4C32 3 34 8 33 13C31 11 29 11 27 12C26 8 20 7 17 9C15 7 11 8 10 11C9 14 11 16 7 16Z" fill="#78350F" />
            <path d="M26 12C28 14 27 18 24 20C21 22 19 22 17 21C14 20 14 17 15 15" fill="#78350F" />
          </svg>
        )}
        {avatar.accessory === 'none' && (
          <div className={`${size === 'sm' ? 'h-1' : size === 'md' ? 'h-2' : size === 'lg' ? 'h-3' : 'h-4'} w-1/3 bg-[#FBBF24] rounded-t-md`} />
        )}
      </div>

      {/* Head */}
      <div 
        className="rounded-lg border-[1.5px] border-gray-800 flex flex-col items-center justify-center relative z-20 shadow-sm"
        style={{ 
          backgroundColor: getHexColor(avatar.head), 
          width: currentSize.head, 
          height: currentSize.head 
        }}
      >
        {/* Face features */}
        <div className="flex justify-between w-3/5 absolute top-1/4">
          <div className="w-1.5 h-1.5 bg-gray-900 rounded-full" />
          <div className="w-1.5 h-1.5 bg-gray-900 rounded-full" />
        </div>
        <div className="w-1/2 h-1 border-b-2 border-gray-900 rounded-b-full absolute bottom-1/4" />
      </div>

      {/* Neck Connect */}
      <div className="w-1/4 h-1 bg-amber-400 border-x border-gray-800 z-10" />

      {/* Torso */}
      <div 
        className="relative z-10 border-[1.5px] border-gray-800 rounded-t-sm shadow-sm flex flex-col justify-between overflow-hidden"
        style={{ 
          backgroundColor: getHexColor(avatar.torso),
          width: currentSize.torso, 
          height: currentSize.torso,
          clipPath: 'polygon(15% 0%, 85% 0%, 100% 100%, 0% 100%)'
        }}
      >
        {/* Torso print / Decals for a cool Lego look */}
        <div className="w-full flex justify-center mt-1">
          <div className="w-1/2 h-2 border-b border-gray-900/40 rounded-b-full bg-white/20" />
        </div>
        {/* Mini Brick Print */}
        <div className="flex justify-center gap-1 mb-2">
          <div className="w-2 h-2 rounded-full bg-black/10" />
          <div className="w-2 h-2 rounded-full bg-black/10" />
        </div>
      </div>

      {/* Legs & Hips */}
      <div className="flex flex-col items-center relative -mt-[1px] z-20">
        {/* Hip Joint */}
        <div className="w-11/12 h-1.5 bg-gray-700 border-t border-x border-gray-800 rounded-t-sm" />
        {/* Feet/Legs */}
        <div className="flex justify-between gap-[2px]">
          <div 
            className="border-[1.5px] border-gray-800 rounded-sm shadow-sm"
            style={{ 
              backgroundColor: getHexColor(avatar.legs),
              width: `calc(${currentSize.legs} / 2)`, 
              height: currentSize.legs 
            }}
          />
          <div 
            className="border-[1.5px] border-gray-800 rounded-sm shadow-sm"
            style={{ 
              backgroundColor: getHexColor(avatar.legs),
              width: `calc(${currentSize.legs} / 2)`, 
              height: currentSize.legs 
            }}
          />
        </div>
      </div>
    </div>
  );
}
