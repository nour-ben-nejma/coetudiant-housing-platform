import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X, Trash2, Maximize2 } from 'lucide-react';

interface ImageSliderProps {
    images: string[];
    isAdmin?: boolean;
    onDelete?: (index: number) => void;
}

export default function ImageSlider({ images, isAdmin = false, onDelete }: ImageSliderProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFullScreen, setIsFullScreen] = useState(false);

    if (!images || images.length === 0) {
        return (
            <div className="aspect-[16/9] w-full bg-slate-100 rounded-3xl flex items-center justify-center border border-slate-200">
                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Aucune image disponible</p>
            </div>
        );
    }

    const handleNext = (e: React.MouseEvent) => {
        e.stopPropagation();
        setCurrentIndex((prev) => (prev + 1) % images.length);
    };

    const handlePrev = (e: React.MouseEvent) => {
        e.stopPropagation();
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    const handleDelete = (e: React.MouseEvent, index: number) => {
        e.stopPropagation();
        if (onDelete) onDelete(index);
        if (currentIndex >= images.length - 1 && currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
        }
    };

    return (
        <div className="relative group">
            {/* Main Image Container */}
            <div
                className={`relative overflow-hidden rounded-3xl shadow-2xl border border-white/10 bg-slate-900 transition-all duration-500 ${isFullScreen ? 'fixed inset-0 z-[1000] rounded-none' : 'aspect-[16/9]'}`}
                onClick={() => setIsFullScreen(!isFullScreen)}
            >
                <img
                    src={images[currentIndex]}
                    alt={`Image ${currentIndex + 1}`}
                    className={`w-full h-full transition-transform duration-700 ${isFullScreen ? 'object-contain' : 'object-cover group-hover:scale-105'}`}
                />

                {/* Overlay Gradients */}
                {!isFullScreen && (
                    <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                )}

                {/* Controls */}
                {images.length > 1 && (
                    <>
                        <button
                            onClick={handlePrev}
                            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 backdrop-blur-md hover:bg-white/20 text-white rounded-2xl border border-white/20 transition-all active:scale-90"
                        >
                            <ChevronLeft size={24} />
                        </button>
                        <button
                            onClick={handleNext}
                            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 backdrop-blur-md hover:bg-white/20 text-white rounded-2xl border border-white/20 transition-all active:scale-90"
                        >
                            <ChevronRight size={24} />
                        </button>
                    </>
                )}

                {/* Top Actions */}
                <div className="absolute top-4 right-4 flex gap-2">
                    {isAdmin && onDelete && images.length > 1 && (
                        <button
                            onClick={(e) => handleDelete(e, currentIndex)}
                            className="p-3 bg-rose-500/80 backdrop-blur-md hover:bg-rose-500 text-white rounded-2xl border border-rose-400/30 transition-all active:scale-90 shadow-xl"
                            title="Supprimer cette image"
                        >
                            <Trash2 size={18} />
                        </button>
                    )}
                    <button
                        onClick={(e) => { e.stopPropagation(); setIsFullScreen(!isFullScreen); }}
                        className="p-3 bg-white/10 backdrop-blur-md hover:bg-white/20 text-white rounded-2xl border border-white/20 transition-all active:scale-90"
                    >
                        {isFullScreen ? <X size={20} /> : <Maximize2 size={20} />}
                    </button>
                </div>

                {/* Index Indicator */}
                <div className="absolute bottom-6 left-6 flex items-center gap-2">
                    <div className="px-3 py-1.5 bg-black/40 backdrop-blur-xl rounded-xl border border-white/10 text-[10px] font-black text-white uppercase tracking-widest">
                        {currentIndex + 1} / {images.length}
                    </div>
                    {isAdmin && (
                        <div className="px-3 py-1.5 bg-airbnb-gold/80 backdrop-blur-xl rounded-xl border border-airbnb-gold/20 text-[10px] font-black text-white uppercase tracking-widest shadow-lg">
                            Mode Édition
                        </div>
                    )}
                </div>
            </div>

            {/* Thumbnails */}
            {images.length > 1 && !isFullScreen && (
                <div className="flex gap-3 mt-4 overflow-x-auto pb-2 scrollbar-hide no-scrollbar">
                    {images.map((img, idx) => (
                        <button
                            key={idx}
                            onClick={() => setCurrentIndex(idx)}
                            className={`relative flex-shrink-0 w-24 aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all ${currentIndex === idx ? 'border-airbnb-green scale-105 shadow-lg shadow-airbnb-green/20' : 'border-transparent opacity-60 hover:opacity-100'}`}
                        >
                            <img src={img} className="w-full h-full object-cover" alt="" />
                            {currentIndex === idx && (
                                <div className="absolute inset-0 bg-airbnb-green/10" />
                            )}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
