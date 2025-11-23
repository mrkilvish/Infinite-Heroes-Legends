
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useRef } from 'react';
import { ComicFace, INITIAL_PAGES, GATE_PAGE, ImageQuality } from './types';
import { LoadingFX } from './LoadingFX';

interface PanelProps {
    face?: ComicFace;
    allFaces: ComicFace[]; 
    isDownloading?: boolean;
    isGeneratingVideo?: boolean;
    isGeneratingAudio?: boolean;
    selectedLanguage?: string;
    selectedGenre?: string;
    imageQuality?: ImageQuality;
    isSfxEnabled?: boolean;
    onChoice: (pageIndex: number, choice: string) => void;
    onOpenBook: () => void;
    onDownload: () => void;
    onDownloadZIP: () => void;
    onGenerateTrailer: () => void;
    onGenerateAudio: () => void;
    onReset: () => void;
    onRetry: (pageIndex: number) => void;
    onGeneratePanelVideo: (pageIndex: number) => void;
    onGeneratePanelAudio: (pageIndex: number) => void;
    onGeneratePanelSfx: (pageIndex: number) => void;
}

export const Panel: React.FC<PanelProps> = ({ face, allFaces, isDownloading, isGeneratingVideo, isGeneratingAudio, selectedLanguage, selectedGenre, imageQuality, isSfxEnabled, onChoice, onOpenBook, onDownload, onDownloadZIP, onGenerateTrailer, onGenerateAudio, onReset, onRetry, onGeneratePanelVideo, onGeneratePanelAudio, onGeneratePanelSfx }) => {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        return () => {
            if (isSpeaking) {
                window.speechSynthesis.cancel();
            }
        };
    }, [face]);

    // Auto-play SFX if globally enabled and audio is ready
    useEffect(() => {
        if (isSfxEnabled && face?.sfxUrl && audioRef.current) {
            audioRef.current.play().catch(e => console.log("Auto-play prevented", e));
        }
    }, [isSfxEnabled, face?.sfxUrl]);

    // --- PRICING ALGORITHM FOR INDIA (INR) ---
    const calculatePrice = () => {
        if (!allFaces || allFaces.length === 0) return 0;
        
        // Factors
        const pageCount = allFaces.length;
        const qualityMultiplier = imageQuality === '4K' ? 2.0 : imageQuality === '2K' ? 1.5 : 1.0;
        const genre = selectedGenre || "General";
        
        let basePrice = 49; // Standard Digital Start Price
        let perPageCost = 10;
        
        // Adjust base based on "Market Value" of genre
        if (genre.includes('Movie') || genre.includes('Screenplay')) {
            basePrice = 999; // Professional Asset
            perPageCost = 100;
        } else if (genre.includes('Event') || genre.includes('Wedding')) {
            basePrice = 499; // Bespoke Design
            perPageCost = 50;
        } else if (genre.includes('Newspaper')) {
            basePrice = 5; // Mass Market
            perPageCost = 2;
        } else {
            // Comics / Stories
            basePrice = 99;
            perPageCost = 15;
        }

        const rawPrice = (basePrice + (pageCount * perPageCost)) * qualityMultiplier;
        
        // Round to nearest "Psychological Price" (e.g., 199, 249, 499)
        const rounded = Math.ceil(rawPrice / 50) * 50 - 1;
        return Math.max(rounded, 9); // Min price 9
    };

    const price = calculatePrice();
    const isbn = `978-81-${Math.floor(Math.random() * 90000 + 10000)}-${Math.floor(Math.random() * 9)}`;

    const handleReadAloud = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!face?.narrative) return;

        if (isSpeaking) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            return;
        }

        window.speechSynthesis.cancel(); 

        const textToRead = `${face.narrative.caption ? face.narrative.caption + '. ' : ''}${face.narrative.dialogue || ''}`;
        if (!textToRead.trim()) return;

        const utterance = new SpeechSynthesisUtterance(textToRead);
        
        if (selectedLanguage) {
            utterance.lang = selectedLanguage;
        }

        utterance.rate = 0.9; 
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
    };

    const handleAudioDownload = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (face?.audioUrl && face.pageIndex !== undefined) {
             const link = document.createElement('a');
             link.href = face.audioUrl;
             link.download = `Infinite-Panel-${face.pageIndex}.wav`;
             document.body.appendChild(link);
             link.click();
             document.body.removeChild(link);
        }
    }

    if (!face) return <div className="w-full h-full bg-gray-900" />;
    
    if (face.hasError) {
        return (
            <div className="panel-container flex-col justify-center bg-gray-900 border-4 border-red-600 border-dashed p-4 relative group">
                 <div className="gloss"></div>
                 <p className="font-comic text-red-500 text-4xl mb-2 text-center animate-bounce">GLITCH!</p>
                 <p className="font-comic text-gray-400 text-lg mb-2 text-center leading-tight">The multiverse connection failed for this page.</p>
                 {face.errorMessage && (
                    <div className="bg-red-900/50 text-red-200 p-2 rounded text-xs font-mono mb-4 max-w-full overflow-auto text-center border border-red-800 z-20 relative">
                        {face.errorMessage}
                    </div>
                 )}
                 <button onClick={(e) => { e.stopPropagation(); if(face.pageIndex !== undefined) onRetry(face.pageIndex); }} 
                    className="comic-btn bg-red-600 text-white px-6 py-3 text-xl hover:bg-red-500 z-20">
                    RETRY PAGE
                 </button>
            </div>
        );
    }

    if (face.isLoading && !face.imageUrl) return <LoadingFX />;
    
    const isFullBleed = face.type === 'cover' || face.type === 'back_cover';
    const hasText = face.narrative?.caption || face.narrative?.dialogue;

    const handleSingleDownload = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (face?.imageUrl) {
            const link = document.createElement('a');
            link.href = face.imageUrl;
            
            const mimeType = face.imageUrl.match(/data:([^;]+);/)?.[1] || 'image/png';
            const extension = mimeType === 'image/jpeg' ? 'jpg' : 'png';

            link.download = `Infinite-Heroes-${face.type}-${face.pageIndex ?? 'art'}.${extension}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const handleVideoDownload = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (face?.videoUrl) {
             const link = document.createElement('a');
             link.href = face.videoUrl;
             link.download = `Infinite-Motion-Panel-${face.pageIndex}.mp4`;
             document.body.appendChild(link);
             link.click();
             document.body.removeChild(link);
        }
    }
    
    const toggleSfx = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (face?.sfxUrl && audioRef.current) {
            if (audioRef.current.paused) audioRef.current.play();
            else audioRef.current.pause();
        } else if (!face?.sfxUrl && face?.pageIndex !== undefined) {
            onGeneratePanelSfx(face.pageIndex);
        }
    }

    return (
        <div className={`panel-container relative group overflow-hidden transition-all duration-300 active:scale-[0.99] ${isFullBleed ? '!p-0 !bg-[#0a0a0a]' : ''}`}>
            <div className="gloss opacity-30 group-hover:opacity-50 transition-opacity duration-700 pointer-events-none z-30"></div>
            
            {/* Audio Element for SFX */}
            {face.sfxUrl && (
                <audio ref={audioRef} src={face.sfxUrl} loop={false} />
            )}
            
            {face.videoUrl ? (
                <video src={face.videoUrl} className={`panel-image transition-transform duration-700 ease-out group-hover:scale-105 ${isFullBleed ? '!object-cover' : ''}`} autoPlay loop muted playsInline />
            ) : (
                face.imageUrl && <img src={face.imageUrl} alt="Comic panel" className={`panel-image transition-transform duration-700 ease-out group-hover:scale-105 ${isFullBleed ? '!object-cover' : ''}`} />
            )}
            
            {face.isVideoLoading && (
                <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-30">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-yellow-400 mb-2"></div>
                    <p className="font-comic text-yellow-400 animate-pulse">ANIMATING...</p>
                </div>
            )}

            {/* Subtle Border Highlight on Hover */}
            {!isFullBleed && (
                <div className="absolute inset-0 border-4 border-transparent group-hover:border-white/20 transition-colors duration-500 pointer-events-none z-20"></div>
            )}

            {/* DREAMSTREAM DIRECTOR'S METADATA OVERLAY */}
            {(face.narrative?.camera || face.narrative?.sound) && !isFullBleed && (
                <div className="absolute bottom-2 inset-x-2 bg-black/90 backdrop-blur-md p-2 border border-purple-500/50 z-20 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    {face.narrative.camera && (
                         <div className="flex items-center gap-2">
                             <span className="text-xs text-purple-400 font-mono uppercase">🎥 CAM:</span>
                             <span className="text-xs text-white font-sans">{face.narrative.camera}</span>
                         </div>
                    )}
                    {face.narrative.sound && (
                         <div className="flex items-center gap-2">
                             <span className="text-xs text-purple-400 font-mono uppercase">🎵 SND:</span>
                             <span className="text-xs text-white font-sans">{face.narrative.sound}</span>
                         </div>
                    )}
                </div>
            )}

            {/* --- TEXT OVERLAYS (PROFESSIONAL COMIC STYLE) --- */}
            {!isFullBleed && hasText && (
                <div className="absolute inset-0 pointer-events-none z-20">
                    
                    {/* Caption Box (Narrator) - Top Left, Square, Yellow */}
                    {face.narrative?.caption && (
                        <div className="absolute top-4 left-4 max-w-[65%] md:max-w-[50%] bg-yellow-200 border-[3px] border-black p-2 shadow-[4px_4px_0px_rgba(0,0,0,1)] transform hover:scale-105 transition-transform duration-300">
                            <p className="font-comic text-black text-xs md:text-sm font-bold uppercase tracking-wide leading-snug">
                                {face.narrative.caption}
                            </p>
                        </div>
                    )}
                    
                    {/* Speech Bubble (Dialogue) - Bottom Right (or Top Right if no caption), Round, Dark Mode Bubble */}
                    {face.narrative?.dialogue && (
                        <div className={`absolute ${face.narrative.caption ? 'bottom-16 right-4' : 'top-4 right-4'} max-w-[70%] md:max-w-[60%] bg-gray-800 border-[3px] border-black rounded-[2rem] px-4 py-3 shadow-[5px_5px_0px_rgba(0,0,0,0.5)] bubble-tail transform hover:-translate-y-1 transition-transform duration-300 origin-bottom-right text-white`}>
                             {/* Tail Graphic */}
                             <div className="absolute -bottom-3 right-8 w-4 h-4 bg-gray-800 border-r-[3px] border-b-[3px] border-black transform rotate-45 clip-path-polygon"></div>
                             <p className="font-comic text-white text-sm md:text-base font-bold leading-tight text-center">
                                 {face.narrative.dialogue}
                             </p>
                        </div>
                    )}
                </div>
            )}

            <div className="absolute top-3 right-3 flex flex-col gap-2 z-[100] translate-x-10 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300 delay-100">
                {/* TTS / Speaker Button (Live) */}
                {hasText && !isFullBleed && (
                    <button 
                        onClick={handleReadAloud}
                        className={`bg-gray-800 text-white border-2 border-black p-2 rounded-full shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:scale-110 active:scale-95 transition-all ${isSpeaking ? 'bg-green-600' : ''}`}
                        title="Read Aloud"
                    >
                        {isSpeaking ? (
                           <span className="animate-pulse text-xl">🔇</span>
                        ) : (
                           <span className="text-xl">🗣️</span>
                        )}
                    </button>
                )}
                
                {/* SFX Button */}
                {!isFullBleed && face.narrative?.sfx && (
                    <button 
                        onClick={toggleSfx}
                        disabled={face.isSfxLoading}
                        className={`bg-gray-800 text-white border-2 border-black p-2 rounded-full shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:scale-110 active:scale-95 transition-all ${(face.sfxUrl || isSfxEnabled) ? 'bg-blue-800' : ''}`}
                        title={face.sfxUrl ? "Play Sound Effect" : "Generate Sound Effect"}
                    >
                        {face.isSfxLoading ? (
                           <span className="animate-spin text-xl">⏳</span>
                        ) : (
                           <span className="text-xl">🔊</span>
                        )}
                    </button>
                )}

                {/* AI Audio Download */}
                {hasText && !isFullBleed && (
                    face.audioUrl ? (
                        <button 
                            onClick={handleAudioDownload}
                            className="bg-green-600 text-white border-2 border-black p-2 rounded-full shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:scale-110 active:scale-95 transition-all"
                            title="Download Generated Audio"
                        >
                           <span className="text-xl">🎵</span>
                        </button>
                    ) : (
                        <button 
                            onClick={(e) => { e.stopPropagation(); if (face.pageIndex !== undefined) onGeneratePanelAudio(face.pageIndex); }}
                            disabled={face.isAudioLoading}
                            className={`bg-gray-800 text-white border-2 border-black p-2 rounded-full shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:scale-110 active:scale-95 transition-all ${face.isAudioLoading ? 'opacity-50 cursor-wait' : ''}`}
                            title="Generate High-Quality Narration (Download)"
                        >
                           <span className="text-xl">🎵</span>
                        </button>
                    )
                )}

                {/* Motion / Animate Button */}
                {!isFullBleed && face.imageUrl && (
                    face.videoUrl ? (
                        <button 
                            onClick={handleVideoDownload}
                            className="bg-purple-600 text-white border-2 border-black p-2 rounded-full shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:scale-110 active:scale-95 transition-all"
                            title="Download Motion Video (MP4)"
                        >
                           <span className="text-xl">💾</span>
                        </button>
                    ) : (
                        <button 
                            onClick={(e) => { e.stopPropagation(); if (face.pageIndex !== undefined) onGeneratePanelVideo(face.pageIndex); }}
                            disabled={face.isVideoLoading}
                            className={`bg-gray-800 text-white border-2 border-black p-2 rounded-full shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:scale-110 active:scale-95 transition-all ${face.isVideoLoading ? 'opacity-50 cursor-wait' : ''}`}
                            title="Animate this Panel"
                        >
                           <span className="text-xl">🎬</span>
                        </button>
                    )
                )}

                {/* Single Image Download Button */}
                {face.imageUrl && (
                    <button 
                        onClick={handleSingleDownload}
                        className="bg-gray-800 text-white border-2 border-black p-2 rounded-full shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:scale-110 active:scale-95 transition-all"
                        title="Download this image"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                        </svg>
                    </button>
                )}
            </div>

            {/* Decision Buttons */}
            {face.isDecisionPage && Array.isArray(face.choices) && face.choices.length > 0 && (
                <div className={`absolute bottom-0 inset-x-0 p-6 pb-12 flex flex-col gap-3 items-center justify-end transition-opacity duration-500 ${face.resolvedChoice ? 'opacity-0 pointer-events-none' : 'opacity-100'} bg-gradient-to-t from-black/90 via-black/70 to-transparent z-20`}>
                    <p className="text-white font-comic text-2xl uppercase tracking-widest animate-pulse">What drives you?</p>
                    {face.choices.map((choice, i) => (
                        <button key={i} onClick={(e) => { e.stopPropagation(); if(face.pageIndex) onChoice(face.pageIndex, choice); }}
                          className={`comic-btn w-full py-3 text-xl font-bold tracking-wider border-black ${i===0?'bg-yellow-500 hover:bg-yellow-400 text-black':'bg-blue-600 text-white hover:bg-blue-500'}`}>
                            {choice}
                        </button>
                    ))}
                </div>
            )}

            {/* Cover Action */}
            {face.type === 'cover' && (
                 <div className="absolute bottom-20 inset-x-0 flex justify-center z-20">
                     <button onClick={(e) => { e.stopPropagation(); onOpenBook(); }}
                      disabled={!allFaces.find(f => f.pageIndex === GATE_PAGE)?.imageUrl}
                      className="comic-btn bg-yellow-500 px-10 py-4 text-3xl font-bold hover:scale-105 animate-bounce disabled:animate-none disabled:bg-gray-600 disabled:cursor-wait text-black border-black">
                         {(!allFaces.find(f => f.pageIndex === GATE_PAGE)?.imageUrl) ? `PRINTING... ${allFaces.filter(f => f.type==='story' && f.imageUrl && (f.pageIndex||0) <= GATE_PAGE).length}/${INITIAL_PAGES}` : 'READ ISSUE #1'}
                     </button>
                 </div>
            )}

            {/* Back Cover / Media Studio Dashboard */}
            {face.type === 'back_cover' && (
                <div className="absolute inset-0 z-30 bg-[#111] flex flex-col p-6 overflow-hidden">
                    
                    <div className="text-center mb-4 border-b border-gray-700 pb-2">
                         <h2 className="font-comic text-white text-4xl tracking-wide text-yellow-500">PRODUCTION COMPLETED</h2>
                         <p className="text-gray-400 text-xs font-mono mt-1">
                             {/* Statistics Summary */}
                             {(() => {
                                 const stats = allFaces.reduce((acc, f) => {
                                     const captionWords = f.narrative?.caption ? f.narrative.caption.trim().split(/\s+/).length : 0;
                                     const dialogueWords = f.narrative?.dialogue ? f.narrative.dialogue.trim().split(/\s+/).length : 0;
                                     return { words: acc.words + captionWords + dialogueWords, pages: acc.pages + 1 };
                                 }, { words: 0, pages: 0 });
                                 return `${stats.pages} PAGES • ${stats.words} WORDS GENERATED`;
                             })()}
                         </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 flex-1 mb-2 z-[1000] pointer-events-auto">
                        
                        <button onClick={(e) => { e.stopPropagation(); onDownload(); }} disabled={isDownloading}
                             className="bg-gray-800 border border-gray-600 hover:bg-gray-700 rounded p-3 flex flex-col items-center justify-center group transition-all relative overflow-hidden">
                             <span className="text-4xl mb-2">📄</span>
                             <span className="font-bold text-white text-sm">DIGITAL ISSUE</span>
                             <span className="text-[10px] text-gray-400">PDF FORMAT</span>
                             {isDownloading && <div className="absolute inset-0 bg-blue-600/20 animate-pulse"></div>}
                        </button>

                        <button onClick={(e) => { e.stopPropagation(); onDownloadZIP(); }} disabled={isDownloading}
                             className="bg-gray-800 border border-gray-600 hover:bg-gray-700 rounded p-3 flex flex-col items-center justify-center group transition-all relative overflow-hidden">
                             <span className="text-4xl mb-2">🤐</span>
                             <span className="font-bold text-white text-sm">RAW PANELS</span>
                             <span className="text-[10px] text-gray-400">ZIP ARCHIVE</span>
                        </button>

                        <button onClick={(e) => { e.stopPropagation(); onGenerateTrailer(); }} disabled={isGeneratingVideo}
                             className="bg-gray-800 border border-purple-900/50 hover:bg-purple-900/30 rounded p-3 flex flex-col items-center justify-center group transition-all relative overflow-hidden">
                             <span className="text-4xl mb-2">🎬</span>
                             <span className="font-bold text-white text-sm">TRAILER</span>
                             <span className="text-[10px] text-purple-300">{isGeneratingVideo ? 'RENDERING...' : 'MP4 VIDEO'}</span>
                             {isGeneratingVideo && <div className="absolute inset-0 bg-purple-600/20 animate-pulse"></div>}
                        </button>

                        <button onClick={(e) => { e.stopPropagation(); onGenerateAudio(); }} disabled={isGeneratingAudio}
                             className="bg-gray-800 border border-green-900/50 hover:bg-green-900/30 rounded p-3 flex flex-col items-center justify-center group transition-all relative overflow-hidden">
                             <span className="text-4xl mb-2">🎧</span>
                             <span className="font-bold text-white text-sm">AUDIOBOOK</span>
                             <span className="text-[10px] text-green-300">{isGeneratingAudio ? 'RECORDING...' : 'WAV AUDIO'}</span>
                             {isGeneratingAudio && <div className="absolute inset-0 bg-green-600/20 animate-pulse"></div>}
                        </button>
                    </div>

                    {/* === MARKET PRICING STRIP (NEW) === */}
                    <div className="bg-gray-800 p-2 border-4 border-black flex justify-between items-center relative overflow-hidden mb-2 z-[1000]">
                        <div className="flex flex-col">
                            <span className="text-[10px] font-sans text-gray-400 font-bold">MARKET PRICE</span>
                            <span className="font-comic text-3xl text-white leading-none">₹{price}</span>
                            <span className="text-[8px] text-gray-500 font-mono">INCL. ALL TAXES</span>
                        </div>
                        
                        {/* Barcode */}
                        <div className="flex flex-col items-end">
                            <div className="h-6 w-32 bg-[repeating-linear-gradient(90deg,white,white_2px,transparent_2px,transparent_4px)] mb-1 opacity-80"></div>
                            <span className="font-mono text-[8px] tracking-widest text-gray-400">{isbn}</span>
                        </div>

                        {/* Rating Stamp */}
                        <div className="absolute top-1 right-1/2 translate-x-1/2 border-2 border-white px-1 text-[10px] font-bold bg-gray-700 text-white">
                            RATED U/A
                        </div>
                    </div>

                    <div className="z-[1000]">
                         <button onClick={(e) => { e.stopPropagation(); onReset(); }} className="w-full bg-blue-600 text-white font-bold py-3 rounded hover:bg-blue-500 transition-colors text-sm uppercase tracking-wider border border-black">
                            Start New Production
                         </button>
                         <div className="text-center mt-2">
                             <span className="text-[10px] text-gray-500 font-mono uppercase">
                                 PRODUCED BY {selectedGenre?.includes('News') ? 'BBC MEDIA' : selectedGenre?.includes('Movie') ? 'DREAMSTREAM STUDIOS' : 'INFINITE HEROES PUB.'}
                             </span>
                         </div>
                    </div>
                </div>
            )}
        </div>
    );
}
