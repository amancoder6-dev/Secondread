'use client';

import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const { theme, toggleTheme, mounted } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle Dark/Light Mode"
      className="p-2 rounded-[6px] text-[#5C6663] hover:text-[#1C2321] dark:text-[#A3B2AE] dark:hover:text-white hover:bg-[#F0EFE9] dark:hover:bg-[#2A3431] transition-colors cursor-pointer"
    >
      {!mounted ? (
        <Moon className="w-4 h-4 text-[#1C2321]" />
      ) : theme === 'dark' ? (
        <Sun className="w-4 h-4 text-amber-400" />
      ) : (
        <Moon className="w-4 h-4 text-[#1C2321]" />
      )}
    </button>
  );
}

