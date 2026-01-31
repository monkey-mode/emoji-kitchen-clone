"use client";

import { CATEGORIES, EMOJIS } from '@/lib/emojis';
import { cn, stripVS16 } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { useState } from 'react';

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  selected: string | null;
  side: 'left' | 'right';
  validOptions?: string[] | null;
}

export function EmojiPicker({ onSelect, selected, side, validOptions }: EmojiPickerProps) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');

  const currentEmojis = EMOJIS[activeCategory as keyof typeof EMOJIS] || [];
  
  // Simple search filter across all categories if search is present
  const displayedEmojis = search 
    ? Object.values(EMOJIS).flat().filter(e => e.includes(search)) // Very basic emoji search won't work well with text, but fine for now. 
    // Ideally we'd map emoji names. For now, rely on category browsing.
    : currentEmojis;

  return (
    <div className={cn(
      "flex flex-col h-[500px] w-full glass-card rounded-2xl overflow-hidden border-2 transition-colors duration-300",
      side === 'left' ? "border-brand-primary/30" : "border-brand-secondary/30"
    )}>
        {/* Search & Tabs */}
        <div className="p-4 bg-black/20 space-y-3">
             <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                   type="text" 
                   placeholder="Search (coming soon...)" 
                   disabled
                   className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-white/20 text-gray-400 cursor-not-allowed"
                />
             </div>
             <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                {CATEGORIES.map(cat => (
                    <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={cn(
                            "px-3 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap",
                            activeCategory === cat.id 
                                ? "bg-white/20 text-white shadow-lg backdrop-blur-md" 
                                : "text-gray-400 hover:text-white hover:bg-white/5"
                        )}
                    >
                        {cat.icon} {cat.name}
                    </button>
                ))}
             </div>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            <div className="grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-1">
                {displayedEmojis.map((emoji, idx) => {
                    // Robust check: normalize both sides
                    const cleanEmoji = stripVS16(emoji);
                    const isValid = !validOptions || validOptions.some(opt => stripVS16(opt) === cleanEmoji);
                    
                    return (
                        <motion.button
                            key={`${emoji}-${idx}`}
                            whileHover={isValid ? { scale: 1.2 } : {}}
                            whileTap={isValid ? { scale: 0.9 } : {}}
                            onClick={() => isValid && onSelect(emoji)}
                            disabled={!isValid}
                            className={cn(
                                "aspect-square flex items-center justify-center text-3xl rounded-xl transition-all noto-color-emoji-regular",
                                selected === emoji  
                                    ? "bg-white/20 shadow-inner ring-2 ring-white/30" 
                                    : isValid 
                                        ? "hover:bg-white/5" 
                                        : "opacity-20 cursor-not-allowed grayscale"
                            )}
                        >
                            {emoji}
                        </motion.button>
                    );
                })}
            </div>
            {displayedEmojis.length === 0 && (
                <div className="text-center text-gray-500 mt-10">
                    No emojis found
                </div>
            )}
        </div>
    </div>
  );
}
