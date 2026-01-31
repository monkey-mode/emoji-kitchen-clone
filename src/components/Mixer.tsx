"use client";

import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, Download, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

interface MixerProps {
    leftEmoji: string | null;
    rightEmoji: string | null;
}

export function Mixer({ leftEmoji, rightEmoji }: MixerProps) {
    const [resultUrl, setResultUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!leftEmoji || !rightEmoji) {
            setResultUrl(null);
            return;
        }

        const fetchCombination = async () => {
            setLoading(true);
            setError(false);
            try {
                const res = await fetch(`/api/kitchen?left=${leftEmoji}&right=${rightEmoji}`);
                const data = await res.json();
                
                if (data.is_valid && data.url) {
                    setResultUrl(data.url);
                } else {
                    setResultUrl(null);
                    setError(true);
                }
            } catch (e) {
                console.error(e);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        // Debounce slightly to avoid rapid firing
        const timer = setTimeout(fetchCombination, 300);
        return () => clearTimeout(timer);

    }, [leftEmoji, rightEmoji]);

    return (
        <div className="flex flex-col items-center justify-center min-h-[300px] py-8">
            <div className="flex items-center gap-8 md:gap-12 relative">
                {/* Left Preview */}
                <EmojiPreview emoji={leftEmoji} label="Left" />

                {/* Plus Sign */}
                <div className="text-4xl font-bold text-white/30">+</div>

                {/* Right Preview */}
                <EmojiPreview emoji={rightEmoji} label="Right" />
            </div>

            {/* Result Area */}
            <div className="mt-12 relative w-64 h-64 flex items-center justify-center">
                 <AnimatePresence mode="wait">
                    {loading ? (
                        <motion.div 
                            key="loader"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="absolute inset-0 flex items-center justify-center"
                        >
                            <Loader2 className="w-12 h-12 animate-spin text-brand-primary" />
                        </motion.div>
                    ) : resultUrl ? (
                         <motion.div
                            key="result"
                            initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            exit={{ opacity: 0, scale: 0.5, rotate: 20 }}
                            transition={{ type: "spring", stiffness: 200, damping: 15 }}
                            className="relative group"
                         >
                            <img src={resultUrl} alt="Result" className="w-64 h-64 drop-shadow-2xl filter" />
                            
                            {/* Actions Overlay */}
                            <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={() => window.open(resultUrl, '_blank')}
                                    className="p-2 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition-colors"
                                    title="Open new tab"
                                >
                                    <Download className="w-5 h-5" />
                                </button>
                                <button 
                                   onClick={() => {
                                       navigator.clipboard.write([new ClipboardItem({ 'image/png': fetch(resultUrl).then(r => r.blob()) })]);
                                   }}
                                    className="p-2 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition-colors"
                                    title="Copy Image"
                                >
                                    <Copy className="w-5 h-5" />
                                </button>
                            </div>
                         </motion.div>
                    ) : error ? (
                        <motion.div
                            key="error"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center text-white/50"
                        >
                            <p className="text-2xl mb-2">🤷‍♂️</p>
                            <p className="text-sm">No combo found</p>
                        </motion.div>
                    ) : (
                         <motion.div
                            key="empty"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="w-48 h-48 rounded-full border-4 border-dashed border-white/10 flex items-center justify-center text-white/20"
                        >
                            Select emojis
                        </motion.div>
                    )}
                 </AnimatePresence>
            </div>
            
            {resultUrl && (
                <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-primary to-brand-secondary"
                >
                    Mashup Created!
                </motion.div>
            )}
        </div>
    );
}

function EmojiPreview({ emoji, label }: { emoji: string | null, label: string }) {
    return (
        <div className="flex flex-col items-center gap-2">
            <div className={cn(
                "w-20 h-20 rounded-2xl flex items-center justify-center text-5xl bg-white/5 border border-white/10 shadow-lg transition-transform duration-300 noto-color-emoji-regular",
                emoji ? "scale-110 border-brand-primary/50" : "opacity-50"
            )}>
                {emoji || "?"}
            </div>
            <span className="text-xs text-uppercase tracking-widest text-white/30">{label}</span>
        </div>
    );
}
