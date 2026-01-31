"use client";

import { EmojiPicker } from '@/components/EmojiPicker';
import { Mixer } from '@/components/Mixer';
import { VALID_COMBINATIONS } from '@/lib/emojis';
import { stripVS16 } from '@/lib/utils';
import { Sparkles } from 'lucide-react';
import { useState } from 'react';

export default function Home() {
  const [leftEmoji, setLeftEmoji] = useState<string | null>(null);
  const [rightEmoji, setRightEmoji] = useState<string | null>(null);
  
  // Normalize key for lookup
  const cleanLeft = leftEmoji ? stripVS16(leftEmoji) : null;
  const rawOptions = cleanLeft ? VALID_COMBINATIONS[cleanLeft] : null;

  // Symmetrized graph from protobuf + explicit self-mix allowed
  const rightOptions = leftEmoji && cleanLeft
    ? (rawOptions ? [...rawOptions, cleanLeft] : [cleanLeft])
    : null;

  // Auto-select random emojis on first load could be a nice touch, but let's keep it simple for now.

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
        <div className="text-sm text-gray-500">
           Clone by Antigravity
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
            <h2 className="text-xl font-medium text-brand-primary/80 px-2 flex items-center gap-2">
                Base Emoji
            </h2>
            <EmojiPicker 
                side="left" 
                selected={leftEmoji} 
                onSelect={setLeftEmoji} 
            />
        </div>

        {/* Right Picker (order-3) */}
        <div className="lg:order-3 flex flex-col gap-4">
            <h2 className="text-xl font-medium text-brand-secondary/80 px-2 flex items-center gap-2">
                Mixer Emoji
            </h2>
            <EmojiPicker 
                side="right" 
                selected={rightEmoji} 
                onSelect={setRightEmoji} 
                validOptions={rightOptions}
            />
        </div>

      </div>

      <footer className="max-w-6xl mx-auto mt-20 py-8 border-t border-white/5 text-center text-gray-600 text-sm">
        Powered by Google's Emoji Kitchen API via Tenor
      </footer>
    </main>
  );
}
