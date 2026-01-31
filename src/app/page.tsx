"use client";

import { EmojiPicker } from '@/components/EmojiPicker';
import { Mixer } from '@/components/Mixer';
import { VALID_COMBINATIONS } from '@/lib/emojis';
import { Dice5, Github, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Home() {
  const [leftEmoji, setLeftEmoji] = useState<string | null>(null);
  const [rightEmoji, setRightEmoji] = useState<string | null>(null);
  
  // Use canonical keys directly
  const rightOptionsRaw = leftEmoji ? VALID_COMBINATIONS[leftEmoji] : null;
  const rightOptions = leftEmoji && rightOptionsRaw
      ? [...rightOptionsRaw, leftEmoji] 
      : null;

  // Use canonical keys directly
  const leftOptionsRaw = rightEmoji ? VALID_COMBINATIONS[rightEmoji] : null;
  const leftOptions = rightEmoji && leftOptionsRaw
      ? [...leftOptionsRaw, rightEmoji]
      : null;

  const handleClear = () => {
    setLeftEmoji(null);
    setRightEmoji(null);
  };

  const handleRandom = () => {
    const keys = Object.keys(VALID_COMBINATIONS);
    const randomLeft = keys[Math.floor(Math.random() * keys.length)];
    const partners = VALID_COMBINATIONS[randomLeft];
    
    // Add self to partners if not present (though usually is)
    const validRight = [...partners, randomLeft];
    const randomRight = validRight[Math.floor(Math.random() * validRight.length)];
    
    setLeftEmoji(randomLeft);
    setRightEmoji(randomRight);
  };

  const handleRandomLeft = () => {
    const keys = Object.keys(VALID_COMBINATIONS);
    const randomLeft = keys[Math.floor(Math.random() * keys.length)];
    setLeftEmoji(randomLeft);
  };

  const handleRandomRight = () => {
    if (leftEmoji) {
        // Pick valid partner for current left
        const partners = VALID_COMBINATIONS[leftEmoji] || [];
        const validOptions = [...partners, leftEmoji];
        const randomRight = validOptions[Math.floor(Math.random() * validOptions.length)];
        setRightEmoji(randomRight);
    } else {
        // Pick random globally
        const keys = Object.keys(VALID_COMBINATIONS);
        const randomLeft = keys[Math.floor(Math.random() * keys.length)];
        const partners = VALID_COMBINATIONS[randomLeft];
        const validRight = [...partners, randomLeft];
        const randomRight = validRight[Math.floor(Math.random() * validRight.length)];
        setRightEmoji(randomRight);
    }
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-900 via-[#0a0a0a] to-black text-white p-4 md:p-8">
      {/* Header */}
      <header className="max-w-6xl mx-auto mb-12 flex items-center justify-between">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-brand-primary to-brand-secondary rounded-xl">
                <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">
              Emoji <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-primary to-brand-secondary">Kitchen</span>
            </h1>
        </div>
        
        <div className="flex items-center gap-3">
            <button 
                onClick={handleRandom}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 transition-all font-medium text-sm"
            >
                <Dice5 className="w-4 h-4" />
                Random
            </button>
            <button 
                onClick={handleClear}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all font-medium text-sm"
            >
                <Trash2 className="w-4 h-4" />
                Clear
            </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-8 items-start relative">
        
        {/* Mobile: Mixer is on top, but in Desktop it's middle? 
            Actually sticking to a layout where the mixer is top on mobile, 
            or maybe side-by-side pickers with mixer in middle on desktop.
        */}

        {/* Mixer Area (Center on desktop order-2, Top on mobile order-1) */}
        <div className="lg:order-2 lg:col-span-1 flex justify-center sticky top-8 z-10">
            <Mixer leftEmoji={leftEmoji} rightEmoji={rightEmoji} />
        </div>

        {/* Left Picker (order-2 on mobile) */}
        <div className="lg:order-1 flex flex-col gap-4">
            <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-medium text-brand-primary/80 flex items-center gap-2">
                    Base Emoji
                </h2>
                <button 
                    onClick={handleRandomLeft}
                    className="p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                    title="Random Base Emoji"
                >
                    <Dice5 className="w-5 h-5" />
                </button>
            </div>
            <EmojiPicker 
                side="left" 
                selected={leftEmoji} 
                onSelect={setLeftEmoji} 
                validOptions={leftOptions} 
            />
        </div>

        {/* Right Picker (order-3) */}
        <div className="lg:order-3 flex flex-col gap-4">
             <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-medium text-brand-secondary/80 flex items-center gap-2">
                    Mixer Emoji
                </h2>
                <button 
                    onClick={handleRandomRight}
                    className="p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                    title="Random Mixer Emoji"
                >
                    <Dice5 className="w-5 h-5" />
                </button>
            </div>
            <EmojiPicker 
                side="right" 
                selected={rightEmoji} 
                onSelect={setRightEmoji} 
                validOptions={rightOptions}
            />
        </div>

      </div>

      <footer className="max-w-6xl mx-auto mt-20 py-8 border-t border-white/5 flex flex-col items-center gap-4 text-gray-600 text-sm">
        <p>Powered by Google's Emoji Kitchen API via Tenor</p>
        <a 
            href="https://github.com/monkey-mode/emoji-kitchen-clone" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-gray-500 hover:text-white transition-colors"
        >
            <Github className="w-4 h-4" />
            View on GitHub
        </a>
      </footer>
    </main>
  );
}
