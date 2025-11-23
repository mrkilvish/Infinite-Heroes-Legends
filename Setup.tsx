

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';
import { GENRES, LANGUAGES, Persona, MAGAZINE_MODES, SavedComic, ImageQuality, LEGENDS, ZODIAC_SIGNS, Brand } from './types';

interface SetupProps {
    show: boolean;
    isTransitioning: boolean;
    brand: Brand | null;
    hero: Persona | null;
    friend: Persona | null;
    villain: Persona | null; // NEW
    selectedGenre: string;
    selectedLanguage: string;
    customPremise: string;
    richMode: boolean;
    selectedMode: string;
    imageQuality: ImageQuality;
    library: SavedComic[];
    onHeroUpload: (file: File) => void;
    onFriendUpload: (file: File) => void;
    onVillainUpload: (file: File) => void; // NEW
    onUpdateHero: (updates: Partial<Persona>) => void;
    onUpdateFriend: (updates: Partial<Persona>) => void;
    onUpdateVillain: (updates: Partial<Persona>) => void; // NEW
    onGenreChange: (val: string) => void;
    onLanguageChange: (val: string) => void;
    onPremiseChange: (val: string) => void;
    onRichModeChange: (val: boolean) => void;
    onModeChange: (val: string) => void;
    onQualityChange: (val: ImageQuality) => void;
    onLaunch: () => void;
    onSaveDraft: () => void;
    onLoadFromLibrary: (id: string) => void;
    onDeleteFromLibrary: (id: string) => void;
    onApplyLegend: (legend: typeof LEGENDS[0], role: 'hero' | 'friend' | 'villain') => void; // Updated signature
    onCreateHero: (name: string) => void;
    onCreateFriend: (name: string) => void;
    onCreateVillain: (name: string) => void; // NEW
    onSwitchBrand: () => void;
    onEnhancePrompt: (raw: string) => Promise<string>;
}

const Footer = ({ brand }: { brand: Brand | null }) => {
  const [remixIndex, setRemixIndex] = useState(0);
  const remixes = [
    "Real-time News Integration",
    "Kids Education Mode",
    "Stock Market Visualizer",
    "Veo 3 Motion Trailers",
    "Localized to 15 Languages",
    "High-Fashion Sketch Mode",
    "Create a shared universe"
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setRemixIndex(prev => (prev + 1) % remixes.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);
  
  // Dynamic Styling based on Brand
  let borderColor = 'border-yellow-400';
  let accentColor = 'text-yellow-400';
  
  if (brand === 'bbc') {
      borderColor = 'border-cyan-400';
      accentColor = 'text-cyan-400';
  } else if (brand === 'studios') {
      borderColor = 'border-purple-500';
      accentColor = 'text-pink-400';
  }

  return (
    <div className={`fixed bottom-0 left-0 right-0 bg-black text-white py-3 px-6 flex flex-col md:flex-row justify-between items-center z-[300] border-t-4 ${borderColor} font-comic`}>
        <div className="flex items-center gap-2 text-lg md:text-xl">
            <span className={`${accentColor} font-bold`}>FEATURE:</span>
            <span className="animate-pulse">{remixes[remixIndex]}</span>
        </div>
        <div className="flex items-center gap-4 mt-2 md:mt-0">
            <span className="text-gray-500 text-sm hidden md:inline">Build with Gemini</span>
            <a href="https://x.com/ammaar" target="_blank" rel="noopener noreferrer" className={`text-white hover:${accentColor} transition-colors text-xl`}>Created by @mr.kilvish</a>
        </div>
    </div>
  );
};

export const Setup: React.FC<SetupProps> = (props) => {
    const [showLibrary, setShowLibrary] = useState(false);
    const [isEnhancing, setIsEnhancing] = useState(false);
    
    // Astrology State
    const [zodiacName, setZodiacName] = useState("");
    const [birthDate, setBirthDate] = useState("");
    const [birthTime, setBirthTime] = useState("");
    const [birthPlace, setBirthPlace] = useState("");
    const [isNewborn, setIsNewborn] = useState(false);
    
    // Newspaper State
    const [newsCity, setNewsCity] = useState("");
    const [newsState, setNewsState] = useState("");
    const [newsCountry, setNewsCountry] = useState("");

    const [tempHeroName, setTempHeroName] = useState("");
    const [tempFriendName, setTempFriendName] = useState("");
    const [tempVillainName, setTempVillainName] = useState("");

    // Sync local astrology inputs to customPremise
    useEffect(() => {
        if (props.selectedMode === 'astrology') {
            let combined = `Name: ${zodiacName || "The Soul"}, DOB: ${birthDate || "Unknown"}, Time: ${birthTime || "Unknown"}, Place: ${birthPlace || "Unknown"}`;
            if (isNewborn) {
                combined += " [Mode: NEWBORN NAAM KARAN & SOUL JOURNEY]";
            }
            props.onPremiseChange(combined);
        } else if (props.selectedMode === 'newspaper') {
            // Sync Newspaper Location
            let location = `City: ${newsCity || "Unknown"}, State: ${newsState || ""}, Country: ${newsCountry || ""}.`;
            props.onPremiseChange(location);
        }
    }, [zodiacName, birthDate, birthTime, birthPlace, isNewborn, newsCity, newsState, newsCountry, props.selectedMode, props.onPremiseChange]);

    if (!props.show && !props.isTransitioning) return null;

    const isFiction = props.selectedMode === 'story';
    const isKids = props.selectedMode === 'kids';
    const isEvent = props.selectedMode === 'events';
    const isAstrology = props.selectedMode === 'astrology';
    const isTrending = props.selectedMode === 'trending';
    const isNewspaper = props.selectedMode === 'newspaper';
    const isRoyalBulls = props.selectedMode === 'royal_bulls';
    const isImageDetective = props.selectedMode === 'image_detective';
    const isStudiosMode = props.brand === 'studios';
    const isBBC = props.brand === 'bbc';
    
    // Show character inputs for Fiction OR Trending OR Image Detective OR BBC Modes
    const showCharacterInputs = isFiction || isTrending || isImageDetective || isBBC;
    
    // Brand Specific Styles
    const isStudios = props.brand === 'studios';
    
    let primaryColor = 'text-yellow-400';
    let primaryBg = 'bg-blue-600';
    let primaryBorder = 'border-gray-700';
    let cardBg = 'bg-gray-900';
    let secondaryBg = 'bg-gray-800';
    
    if (isBBC) {
        primaryColor = 'text-cyan-400';
        primaryBg = 'bg-cyan-700';
        primaryBorder = 'border-cyan-600';
        cardBg = 'bg-slate-900';
        secondaryBg = 'bg-slate-800';
    } else if (isStudios) {
        primaryColor = 'text-pink-400';
        primaryBg = 'bg-purple-800';
        primaryBorder = 'border-purple-600';
        cardBg = 'bg-purple-950';
        secondaryBg = 'bg-purple-900';
    }
    
    // Filter Modes based on Brand
    const visibleModes = MAGAZINE_MODES.filter(m => m.brand === props.brand);
    
    // Helper to generate info text without complex ternaries inside JSX
    let infoText = "";
    if (isEvent) infoText = "Create stunning digital invitations and event stories. Perfect for Weddings, Birthdays, and Launch Parties.";
    else if (isAstrology) infoText = "Enter your Birth Details to bring your Kundli and Soul Journey to life in a mystical visual experience.";
    else if (isTrending) infoText = "For Creators: Generate Viral YouTube Thumbnails, Visual Storyboards, and Blog Assets instantly from trending topics.";
    else if (isNewspaper) infoText = "Become the Editor-in-Chief. Generate a local newspaper with real headlines from your city or any location in the world.";
    else if (isStudiosMode) infoText = "For Filmmakers: Generate 16:9 Cinematic Storyboards and professional screenplays for your next movie or documentary.";
    else if (isRoyalBulls) infoText = "Strategic Business Astrology provided by Royal Bulls Advisory Pvt. Ltd. (CEO: Krishna Vishwakarma).";
    else if (isImageDetective) infoText = "Upload a Mystery Photo. AI will analyze it and reconstruct the Past, Present, and Future conspiracy behind it.";
    else {
        const styleName = props.selectedMode === 'kids' ? 'colorful animated' : 'professional editorial';
        infoText = `The AI will search for real-time information and generate visual panels in a ${styleName} style.`;
    }

    const handleEnhance = async () => {
        if (!props.customPremise.trim()) return;
        setIsEnhancing(true);
        const enhanced = await props.onEnhancePrompt(props.customPremise);
        props.onPremiseChange(enhanced);
        setIsEnhancing(false);
    };

    // Dynamic Labels for Upload
    let heroLabel = "HERO";
    let heroUploadLabel = "UPLOAD HERO IMAGE";
    let friendLabel = "CO-STAR (OPTIONAL)";
    let friendUploadLabel = "UPLOAD SIDEKICK IMAGE";
    let villainLabel = "VILLAIN / ANTAGONIST (OPTIONAL)";
    let villainUploadLabel = "UPLOAD VILLAIN IMAGE";
    
    if (isTrending) {
        heroLabel = "CREATOR / HOST";
        heroUploadLabel = "UPLOAD CREATOR IMAGE";
        friendLabel = "GUEST / COLLAB (OPTIONAL)";
        friendUploadLabel = "UPLOAD GUEST IMAGE";
    } else if (isImageDetective) {
        heroLabel = "THE MYSTERY PHOTO";
        heroUploadLabel = "UPLOAD EVIDENCE PHOTO";
    } else if (isBBC) {
        heroLabel = "ANCHOR / HOST / REPORTER";
        heroUploadLabel = "UPLOAD ANCHOR IMAGE";
        friendLabel = "GUEST / EXPERT (OPTIONAL)";
        friendUploadLabel = "UPLOAD EXPERT IMAGE";
        villainLabel = "SUBJECT / TARGET (OPTIONAL)";
        villainUploadLabel = "UPLOAD SUBJECT IMAGE";
    }

    return (
        <>
        <style>{`
             @keyframes knockout-exit {
                0% { transform: scale(1) rotate(1deg); }
                15% { transform: scale(1.1) rotate(-5deg); }
                100% { transform: translateY(-200vh) rotate(1080deg) scale(0.5); opacity: 1; }
             }
             @keyframes pow-enter {
                 0% { transform: translate(-50%, -50%) scale(0) rotate(-45deg); opacity: 0; }
                 30% { transform: translate(-50%, -50%) scale(1.5) rotate(10deg); opacity: 1; }
                 100% { transform: translate(-50%, -50%) scale(1.8) rotate(0deg); opacity: 0; }
             }
          `}</style>
        {props.isTransitioning && (
            <div className="fixed top-1/2 left-1/2 z-[210] pointer-events-none" style={{ animation: 'pow-enter 1s forwards ease-out' }}>
                <svg viewBox="0 0 200 150" className="w-[500px] h-[400px] drop-shadow-[0_10px_0_rgba(0,0,0,0.5)]">
                    <path d="M95.7,12.8 L110.2,48.5 L148.5,45.2 L125.6,74.3 L156.8,96.8 L119.4,105.5 L122.7,143.8 L92.5,118.6 L60.3,139.7 L72.1,103.2 L34.5,108.8 L59.9,79.9 L24.7,57.3 L62.5,54.4 L61.2,16.5 z" fill={isBBC ? "#22d3ee" : isStudios ? "#c084fc" : "#FFD700"} stroke="black" strokeWidth="4"/>
                    <text x="100" y="95" textAnchor="middle" fontFamily="'Bangers', cursive" fontSize="70" fill={isBBC ? "#000" : isStudios ? "#4c1d95" : "#DC2626"} stroke="black" strokeWidth="2" transform="rotate(-5 100 75)">POW!</text>
                </svg>
            </div>
        )}
        
        <div className={`fixed inset-0 z-[200] overflow-y-auto`}
             style={{
                 background: props.isTransitioning ? 'transparent' : 'rgba(0,0,0,0.95)', 
                 backdropFilter: props.isTransitioning ? 'none' : 'blur(6px)',
                 animation: props.isTransitioning ? 'knockout-exit 1s forwards cubic-bezier(.6,-0.28,.74,.05)' : 'none',
                 pointerEvents: props.isTransitioning ? 'none' : 'auto'
             }}>
          <div className="min-h-full flex items-center justify-center p-4 pb-32 md:pb-24 relative">
            
            {/* LIBRARY OVERLAY */}
            {showLibrary && (
                <div className="absolute inset-0 z-[250] bg-black/95 flex flex-col items-center p-8 overflow-y-auto" onClick={() => setShowLibrary(false)}>
                     <div className={`max-w-5xl w-full bg-gray-900 border-[6px] ${primaryBorder} p-6 shadow-[12px_12px_0_rgba(255,255,255,0.1)]`} onClick={e => e.stopPropagation()}>
                         <div className={`flex justify-between items-center mb-6 border-b-4 ${primaryBorder} pb-4`}>
                             <h2 className={`font-comic text-5xl ${primaryColor}`}>MY LIBRARY ({props.library.length})</h2>
                             <button onClick={() => setShowLibrary(false)} className="font-comic text-3xl text-white hover:text-red-600">X</button>
                         </div>
                         
                         {props.library.length === 0 ? (
                             <div className="text-center py-20">
                                 <p className="font-comic text-2xl text-gray-500">NO SAVED COMICS YET.</p>
                                 <p className="text-gray-600">Create something amazing and click "Save Progress"!</p>
                             </div>
                         ) : (
                             <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                 {props.library.map(item => (
                                     <div key={item.id} className="group relative bg-gray-800 border-4 border-black cursor-pointer hover:-translate-y-2 hover:shadow-[8px_8px_0px_black] transition-all"
                                          onClick={() => { props.onLoadFromLibrary(item.id); setShowLibrary(false); }}>
                                         <div className="aspect-[2/3] bg-gray-700 overflow-hidden relative">
                                             {item.coverImage ? (
                                                 <img src={item.coverImage} className="w-full h-full object-cover" alt="cover" />
                                             ) : (
                                                 <div className="w-full h-full flex items-center justify-center font-comic text-4xl text-gray-500">?</div>
                                             )}
                                             {/* Mode Badge */}
                                             <div className="absolute top-2 left-2 bg-yellow-400 border-2 border-black px-2 font-comic text-xs uppercase text-black">
                                                 {MAGAZINE_MODES.find(m => m.id === item.mode)?.label || item.mode}
                                             </div>
                                         </div>
                                         <div className="p-2 bg-gray-800 border-t-4 border-black text-white">
                                             <h3 className="font-comic text-lg leading-none truncate">{item.title}</h3>
                                             <div className="flex justify-between items-center mt-1">
                                                <p className="text-xs text-gray-400 font-mono">{new Date(item.date).toLocaleDateString()}</p>
                                                {item.stats && (
                                                    <span className="text-[10px] bg-gray-700 px-1 rounded border border-gray-600 text-gray-300 font-bold">
                                                        {item.stats.pageCount}pgs / {item.stats.wordCount}w
                                                    </span>
                                                )}
                                             </div>
                                         </div>
                                         <button 
                                            onClick={(e) => { e.stopPropagation(); props.onDeleteFromLibrary(item.id); }}
                                            className="absolute -top-3 -right-3 bg-red-500 text-white w-8 h-8 rounded-full border-2 border-black flex items-center justify-center hover:scale-110"
                                            title="Delete"
                                         >
                                             🗑️
                                         </button>
                                     </div>
                                 ))}
                             </div>
                         )}
                     </div>
                </div>
            )}

            {/* Compacted width and internal spacing */}
            <div className={`max-w-[900px] w-full ${cardBg} p-4 md:p-5 rotate-1 border-[6px] ${primaryBorder} shadow-[12px_12px_0_rgba(0,0,0,0.8)] text-center relative`}>
                
                {/* Back Button */}
                <button 
                    onClick={props.onSwitchBrand} 
                    className="absolute -top-6 -left-4 bg-gray-800 text-white font-comic px-3 py-1 text-sm border-2 border-white hover:bg-gray-700 z-50 shadow-[2px_2px_0_black]"
                >
                    ◀ SWITCH UNIVERSE
                </button>

                <div className="flex flex-col md:flex-row justify-between items-center mb-4">
                    <div className="text-left">
                        {isBBC ? (
                            <>
                            <h1 className="font-comic text-5xl text-cyan-500 leading-none tracking-wide inline-block mr-3" style={{textShadow: '2px 2px 0px black'}}>BRAIN BOUNTY</h1>
                            <h1 className="font-comic text-5xl text-blue-400 leading-none tracking-wide inline-block" style={{textShadow: '2px 2px 0px rgba(0,0,0,0.5)'}}>CLUB</h1>
                            </>
                        ) : isStudios ? (
                            <>
                            <h1 className="font-comic text-5xl text-purple-500 leading-none tracking-wide inline-block mr-3" style={{textShadow: '2px 2px 0px black'}}>DREAMSTREAM</h1>
                            <h1 className="font-comic text-5xl text-pink-500 leading-none tracking-wide inline-block" style={{textShadow: '2px 2px 0px black'}}>STUDIOS</h1>
                            </>
                        ) : (
                            <>
                            <h1 className="font-comic text-5xl text-red-600 leading-none tracking-wide inline-block mr-3" style={{textShadow: '2px 2px 0px black'}}>INFINITE</h1>
                            <h1 className="font-comic text-5xl text-yellow-400 leading-none tracking-wide inline-block" style={{textShadow: '2px 2px 0px black'}}>HEROES</h1>
                            </>
                        )}
                    </div>
                    <button onClick={() => setShowLibrary(true)} className={`comic-btn ${primaryBg} text-white text-lg px-4 py-2 hover:opacity-90 shadow-[3px_3px_0px_black] mt-2 md:mt-0 border-gray-900`}>
                        📚 MY LIBRARY ({props.library.length})
                    </button>
                </div>
                
                {/* MODE SELECTOR */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
                    {visibleModes.map(mode => (
                        <button 
                            key={mode.id}
                            onClick={() => props.onModeChange(mode.id)}
                            className={`flex flex-col items-center justify-center p-1 border-2 border-black transition-all ${props.selectedMode === mode.id ? 'bg-gray-700 border-white shadow-[3px_3px_0px_black] -translate-y-1 text-white' : 'bg-gray-800 hover:bg-gray-700 text-gray-300'}`}
                        >
                            <span className="text-xl">{mode.icon}</span>
                            <span className="font-comic text-[10px] leading-tight font-bold mt-1">{mode.label}</span>
                        </button>
                    ))}
                </div>

                <div className="flex flex-col md:flex-row gap-4 mb-4 text-left">
                    
                    {/* Left Column: Visuals/Hero */}
                    <div className="flex-1 flex flex-col gap-2">
                        <div className="font-comic text-xl text-white border-b-4 border-gray-600 mb-1">
                            {isTrending ? "1. THE CREATOR" : isImageDetective ? "1. THE MYSTERY" : isFiction ? "1. CAST & CHARACTERS" : isBBC ? "1. CAST & EXPERTS" : "1. VISUAL STYLE"}
                        </div>
                        
                        {showCharacterInputs ? (
                            <div className="h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                {/* 1. HERO CARD */}
                                <div className={`p-3 border-4 border-dashed ${props.hero ? 'border-green-500 bg-green-900/20' : 'border-blue-500/50 bg-gray-800'} transition-colors relative group mb-2`}>
                                    <div className="flex justify-between items-center mb-1">
                                        <p className="font-comic text-lg uppercase font-bold text-blue-300">{heroLabel}</p>
                                        {props.hero && <span className="text-green-400 font-bold font-comic text-sm animate-pulse">✓ READY</span>}
                                    </div>
                                    
                                    {/* HERO LEGEND SELECTOR - Hide for Image Detective */}
                                    {isFiction && !isImageDetective && (
                                        <div className="mb-2">
                                            <select 
                                                value=""
                                                onChange={(e) => {
                                                    const legend = LEGENDS.find(l => l.id === e.target.value);
                                                    if (legend) props.onApplyLegend(legend, 'hero');
                                                }}
                                                className="w-full font-comic text-sm p-1 border border-gray-600 bg-gray-700 text-white cursor-pointer hover:bg-gray-600"
                                            >
                                                <option value="" disabled>✨ PICK A LEGEND FOR HERO...</option>
                                                {LEGENDS.map(l => (
                                                    <option key={l.id} value={l.id}>{l.emoji} {l.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    )}

                                    {props.hero ? (
                                        <div className="flex flex-col gap-2 mt-1">
                                            <div className="flex gap-3 items-start">
                                                 {props.hero.base64 ? (
                                                    <img src={`data:image/jpeg;base64,${props.hero.base64}`} alt="Hero Preview" className="w-16 h-16 object-cover border-2 border-black shadow-[2px_2px_0px_rgba(0,0,0,0.2)] bg-white rotate-[-2deg]" />
                                                 ) : (
                                                    <div className="w-16 h-16 flex items-center justify-center bg-yellow-400 border-2 border-black shadow-[2px_2px_0px_rgba(0,0,0,0.2)] font-comic text-2xl">
                                                        {LEGENDS.find(l => l.name === props.hero?.name)?.emoji || '🦸'}
                                                    </div>
                                                 )}
                                                 
                                                 <div className="flex-1">
                                                     <input 
                                                         type="text" 
                                                         value={props.hero.name}
                                                         onChange={(e) => props.onUpdateHero({ name: e.target.value })}
                                                         className="w-full font-comic text-lg border-b-2 border-gray-500 bg-transparent mb-1 focus:outline-none placeholder-gray-500 text-white"
                                                         placeholder={isTrending ? "Creator Name" : isBBC ? "Anchor Name" : "Hero Name"}
                                                     />
                                                     <label className="cursor-pointer comic-btn bg-yellow-500 text-black text-[10px] px-2 py-1 hover:bg-yellow-400 uppercase inline-block border-black">
                                                         CHANGE PHOTO
                                                         <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && props.onHeroUpload(e.target.files[0])} />
                                                     </label>
                                                 </div>
                                            </div>
                                            <div className="grid grid-cols-1 gap-1">
                                                <input type="text" placeholder={isImageDetective ? "Clues / Details" : "Backstory"} value={props.hero.backstory || ''} onChange={(e) => props.onUpdateHero({ backstory: e.target.value })} className="text-xs p-1 border border-gray-600 bg-gray-700 text-white rounded" />
                                                {!isImageDetective && <input type="text" placeholder="Quirks" value={props.hero.quirks || ''} onChange={(e) => props.onUpdateHero({ quirks: e.target.value })} className="text-xs p-1 border border-gray-600 bg-gray-700 text-white rounded" />}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col gap-2">
                                            <label className="comic-btn bg-blue-600 text-white text-sm px-2 py-2 block w-full hover:bg-blue-500 cursor-pointer text-center border-black">
                                                {heroUploadLabel}
                                                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && props.onHeroUpload(e.target.files[0])} />
                                            </label>
                                            {!isImageDetective && (
                                            <div className="flex items-center gap-2">
                                                <span className="text-gray-400 font-comic text-xs">OR</span>
                                                <div className="flex-1 flex border border-gray-600 bg-gray-700">
                                                    <input 
                                                        type="text" 
                                                        value={tempHeroName}
                                                        onChange={(e) => setTempHeroName(e.target.value)}
                                                        placeholder="Type Name..."
                                                        className="flex-1 p-1 font-comic focus:outline-none text-sm bg-transparent text-white"
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter' && tempHeroName.trim()) {
                                                                props.onCreateHero(tempHeroName);
                                                                setTempHeroName("");
                                                            }
                                                        }}
                                                    />
                                                    <button onClick={() => { if(tempHeroName.trim()) { props.onCreateHero(tempHeroName); setTempHeroName(""); }}} className="bg-gray-600 px-2 font-comic hover:bg-gray-500 text-xs border-l border-gray-500 text-white">GO</button>
                                                </div>
                                            </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* 2. SIDEKICK CARD (Hidden for Image Detective) */}
                                {!isImageDetective && (
                                <div className={`p-3 border-4 border-dashed ${props.friend ? 'border-green-500 bg-green-900/20' : 'border-purple-500/50 bg-gray-800'} transition-colors mt-2 relative group mb-2`}>
                                    <div className="flex justify-between items-center mb-1">
                                        <p className="font-comic text-lg uppercase font-bold text-purple-300">{friendLabel}</p>
                                        {props.friend && <span className="text-green-400 font-bold font-comic text-sm animate-pulse">✓ READY</span>}
                                    </div>

                                    {/* SIDEKICK LEGEND SELECTOR */}
                                    {isFiction && (
                                        <div className="mb-2">
                                            <select 
                                                value=""
                                                onChange={(e) => {
                                                    const legend = LEGENDS.find(l => l.id === e.target.value);
                                                    if (legend) props.onApplyLegend(legend, 'friend');
                                                }}
                                                className="w-full font-comic text-sm p-1 border border-gray-600 bg-gray-700 text-white cursor-pointer hover:bg-gray-600"
                                            >
                                                <option value="" disabled>✨ PICK A LEGEND FOR SIDEKICK...</option>
                                                {LEGENDS.map(l => (
                                                    <option key={l.id} value={l.id}>{l.emoji} {l.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    )}

                                    {props.friend ? (
                                        <div className="flex flex-col gap-2 mt-1">
                                            <div className="flex gap-3 items-start">
                                                {props.friend.base64 ? (
                                                    <img src={`data:image/jpeg;base64,${props.friend.base64}`} alt="Friend" className="w-16 h-16 object-cover border-2 border-black shadow bg-white rotate-[2deg]" />
                                                ) : (
                                                    <div className="w-16 h-16 flex items-center justify-center bg-purple-400 border-2 border-black shadow font-comic text-2xl">
                                                        {LEGENDS.find(l => l.name === props.friend?.name)?.emoji || '🤝'}
                                                    </div>
                                                )}
                                                <div className="flex-1">
                                                     <input 
                                                         type="text" 
                                                         value={props.friend.name}
                                                         onChange={(e) => props.onUpdateFriend({ name: e.target.value })}
                                                         className="w-full font-comic text-lg border-b-2 border-gray-500 bg-transparent mb-1 focus:outline-none placeholder-gray-500 text-white"
                                                     />
                                                    <label className="cursor-pointer comic-btn bg-yellow-500 text-black text-[10px] px-2 py-1 hover:bg-yellow-400 uppercase border-black">
                                                        CHANGE PHOTO
                                                        <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && props.onFriendUpload(e.target.files[0])} />
                                                    </label>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-1 gap-1">
                                                <input type="text" placeholder="Backstory" value={props.friend.backstory || ''} onChange={(e) => props.onUpdateFriend({ backstory: e.target.value })} className="text-xs p-1 border border-gray-600 bg-gray-700 text-white rounded" />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col gap-2">
                                            <label className="comic-btn bg-purple-600 text-white text-sm px-2 py-2 block w-full hover:bg-purple-500 cursor-pointer text-center border-black">
                                                {friendUploadLabel}
                                                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && props.onFriendUpload(e.target.files[0])} />
                                            </label>
                                            <div className="flex items-center gap-2">
                                                <span className="text-gray-400 font-comic text-xs">OR</span>
                                                <div className="flex-1 flex border border-gray-600 bg-gray-700">
                                                    <input 
                                                        type="text" 
                                                        value={tempFriendName}
                                                        onChange={(e) => setTempFriendName(e.target.value)}
                                                        placeholder="Type Name..."
                                                        className="flex-1 p-1 font-comic focus:outline-none text-sm bg-transparent text-white"
                                                        onKeyDown={(e) => { if (e.key === 'Enter' && tempFriendName.trim()) { props.onCreateFriend(tempFriendName); setTempFriendName(""); }}}
                                                    />
                                                    <button onClick={() => { if(tempFriendName.trim()) { props.onCreateFriend(tempFriendName); setTempFriendName(""); }}} className="bg-gray-600 px-2 font-comic hover:bg-gray-500 text-xs border-l border-gray-500 text-white">GO</button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                )}

                                {/* 3. VILLAIN CARD (NEW) */}
                                {(isFiction || isBBC) && !isImageDetective && (
                                <div className={`p-3 border-4 border-dashed ${props.villain ? 'border-green-500 bg-green-900/20' : 'border-red-500/50 bg-gray-800'} transition-colors mt-2 relative group`}>
                                    <div className="flex justify-between items-center mb-1">
                                        <p className="font-comic text-lg uppercase font-bold text-red-300">{villainLabel}</p>
                                        {props.villain && <span className="text-green-400 font-bold font-comic text-sm animate-pulse">✓ READY</span>}
                                    </div>

                                    {/* VILLAIN LEGEND SELECTOR - Only in Fiction */}
                                    {isFiction && (
                                    <div className="mb-2">
                                        <select 
                                            value=""
                                            onChange={(e) => {
                                                const legend = LEGENDS.find(l => l.id === e.target.value);
                                                if (legend) props.onApplyLegend(legend, 'villain');
                                            }}
                                            className="w-full font-comic text-sm p-1 border border-gray-600 bg-gray-700 text-white cursor-pointer hover:bg-gray-600"
                                        >
                                            <option value="" disabled>✨ PICK A LEGEND FOR VILLAIN...</option>
                                            {LEGENDS.map(l => (
                                                <option key={l.id} value={l.id}>{l.emoji} {l.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    )}

                                    {props.villain ? (
                                        <div className="flex flex-col gap-2 mt-1">
                                            <div className="flex gap-3 items-start">
                                                {props.villain.base64 ? (
                                                    <img src={`data:image/jpeg;base64,${props.villain.base64}`} alt="Villain" className="w-16 h-16 object-cover border-2 border-black shadow bg-white rotate-[-2deg]" />
                                                ) : (
                                                    <div className="w-16 h-16 flex items-center justify-center bg-red-500 border-2 border-black shadow font-comic text-2xl">
                                                        {LEGENDS.find(l => l.name === props.villain?.name)?.emoji || '😈'}
                                                    </div>
                                                )}
                                                <div className="flex-1">
                                                     <input 
                                                         type="text" 
                                                         value={props.villain.name}
                                                         onChange={(e) => props.onUpdateVillain({ name: e.target.value })}
                                                         className="w-full font-comic text-lg border-b-2 border-gray-500 bg-transparent mb-1 focus:outline-none placeholder-gray-500 text-white"
                                                     />
                                                    <label className="cursor-pointer comic-btn bg-yellow-500 text-black text-[10px] px-2 py-1 hover:bg-yellow-400 uppercase border-black">
                                                        CHANGE PHOTO
                                                        <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && props.onVillainUpload(e.target.files[0])} />
                                                    </label>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-1 gap-1">
                                                <input type="text" placeholder="Backstory" value={props.villain.backstory || ''} onChange={(e) => props.onUpdateVillain({ backstory: e.target.value })} className="text-xs p-1 border border-gray-600 bg-gray-700 text-white rounded" />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col gap-2">
                                            <label className="comic-btn bg-red-600 text-white text-sm px-2 py-2 block w-full hover:bg-red-500 cursor-pointer text-center border-black">
                                                {villainUploadLabel}
                                                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && props.onVillainUpload(e.target.files[0])} />
                                            </label>
                                            <div className="flex items-center gap-2">
                                                <span className="text-gray-400 font-comic text-xs">OR</span>
                                                <div className="flex-1 flex border border-gray-600 bg-gray-700">
                                                    <input 
                                                        type="text" 
                                                        value={tempVillainName}
                                                        onChange={(e) => setTempVillainName(e.target.value)}
                                                        placeholder="Type Name..."
                                                        className="flex-1 p-1 font-comic focus:outline-none text-sm bg-transparent text-white"
                                                        onKeyDown={(e) => { if (e.key === 'Enter' && tempVillainName.trim()) { props.onCreateVillain(tempVillainName); setTempVillainName(""); }}}
                                                    />
                                                    <button onClick={() => { if(tempVillainName.trim()) { props.onCreateVillain(tempVillainName); setTempVillainName(""); }}} className="bg-gray-600 px-2 font-comic hover:bg-gray-500 text-xs border-l border-gray-500 text-white">GO</button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                )}
                            </div>
                        ) : (
                             /* INFO CARD FOR NON-FICTION (Shows if NOT Fiction, Trending, Detective or BBC) - but we enabled BBC above, so this will show less often */
                             <div className="h-full bg-gray-800 border-4 border-black p-6 flex flex-col items-center justify-center text-center relative text-gray-300">
                                 {isRoyalBulls && (
                                    <div className="absolute top-0 inset-x-0 bg-yellow-500 text-black font-bold text-xs py-1 animate-pulse">
                                        CONFIDENTIAL: CEO & COMPANY DATA LOADED
                                    </div>
                                 )}
                                 <div className="text-6xl mb-4">{MAGAZINE_MODES.find(m => m.id === props.selectedMode)?.icon}</div>
                                 <h3 className="font-comic text-2xl mb-2 font-bold text-white">{MAGAZINE_MODES.find(m => m.id === props.selectedMode)?.label}</h3>
                                 <p className="text-gray-400">
                                     {infoText}
                                 </p>
                                 {isRoyalBulls && (
                                    <div className="mt-4 w-full bg-gray-700 border-2 border-gray-600 p-2 text-left text-xs font-mono text-gray-300">
                                        <p><strong>CEO:</strong> Krishna Vishwakarma (21/08/1995)</p>
                                        <p><strong>INC:</strong> Royal Bulls Advisory (02/09/2020)</p>
                                    </div>
                                 )}
                                 {!isEvent && !isAstrology && !isRoyalBulls && !isImageDetective && (
                                     <div className="mt-4 bg-yellow-900/30 p-2 border border-yellow-700 text-xs font-mono text-yellow-500">
                                         ⚡ POWERED BY GOOGLE SEARCH GROUNDING
                                     </div>
                                 )}
                                 {isImageDetective && (
                                     <div className="mt-4 bg-purple-900/30 p-2 border border-purple-700 text-xs font-mono text-purple-400">
                                         ⚡ POWERED BY GEMINI VISION ANALYSIS
                                     </div>
                                 )}
                             </div>
                        )}
                        
                        <p className="text-[10px] text-gray-500 leading-tight mt-1 px-1">
                            The Prohibited Use Policy applies. Do not generate content that infringes on others' privacy rights.
                        </p>
                    </div>

                    {/* Right Column: Settings */}
                    <div className="flex-1 flex flex-col gap-2">
                        <div className="font-comic text-xl text-white border-b-4 border-gray-600 mb-1">
                            {isFiction ? "2. THE STORY" : isImageDetective ? "2. CLUES & CONTEXT" : "2. THE TOPIC"}
                        </div>
                        
                        <div className={`p-3 border-4 border-black h-full flex flex-col justify-between ${secondaryBg}`}>
                            <div>
                                {/* Genre selector only for Fiction */}
                                {isFiction && (
                                    <div className="mb-2">
                                        <p className="font-comic text-base mb-1 font-bold text-gray-300">GENRE</p>
                                        <select value={props.selectedGenre} onChange={(e) => props.onGenreChange(e.target.value)} className="w-full font-comic text-lg p-1 border-2 border-black uppercase bg-gray-700 text-white cursor-pointer shadow-[3px_3px_0px_rgba(0,0,0,0.4)] focus:outline-none focus:translate-x-[1px] focus:translate-y-[1px] focus:shadow-none transition-all">
                                            {GENRES.map(g => <option key={g} value={g} className="text-white bg-gray-800">{g}</option>)}
                                        </select>
                                    </div>
                                )}

                                <div className="flex gap-2 mb-2">
                                    <div className="flex-1">
                                        <p className="font-comic text-base mb-1 font-bold text-gray-300">LANGUAGE</p>
                                        <select value={props.selectedLanguage} onChange={(e) => props.onLanguageChange(e.target.value)} className="w-full font-comic text-lg p-1 border-2 border-black uppercase bg-gray-700 text-white cursor-pointer shadow-[3px_3px_0px_rgba(0,0,0,0.4)]">
                                            {LANGUAGES.map(l => <option key={l.code} value={l.code} className="text-white bg-gray-800">{l.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-comic text-base mb-1 font-bold text-gray-300">PRINT QUALITY</p>
                                        <select value={props.imageQuality} onChange={(e) => props.onQualityChange(e.target.value as ImageQuality)} className="w-full font-comic text-lg p-1 border-2 border-black uppercase bg-gray-700 text-white cursor-pointer shadow-[3px_3px_0px_rgba(0,0,0,0.4)]">
                                            <option value="1K">Standard (1K)</option>
                                            <option value="2K">High (2K)</option>
                                            <option value="4K">Ultra Print (4K)</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Premise Input or Zodiac Input */}
                                <div className="mb-2">
                                    <p className="font-comic text-base mb-1 font-bold text-gray-300">
                                        {isFiction ? "CUSTOM PREMISE (Optional)" : isEvent ? "EVENT DETAILS (Who, What, When, Where)" : isAstrology ? "BIRTH KUNDLI DETAILS" : isNewspaper ? "LOCATION HEADQUARTERS" : isRoyalBulls ? "BUSINESS QUERY / TARGET SECTOR" : isImageDetective ? "CONTEXT (Where was this found?)" : "TOPIC / HEADLINE"}
                                    </p>
                                    
                                    {isAstrology ? (
                                        <div className="flex flex-col gap-2">
                                            <input 
                                                type="text" 
                                                placeholder="Your Name"
                                                value={zodiacName}
                                                onChange={(e) => setZodiacName(e.target.value)}
                                                className="w-full p-2 border-2 border-black font-comic text-lg shadow-[3px_3px_0px_rgba(0,0,0,0.4)] bg-gray-700 text-white placeholder-gray-400"
                                            />
                                            
                                            <div className="bg-blue-900/30 border-2 border-blue-800 p-2 text-xs text-blue-300 font-sans">
                                                ✨ AI will calculate your Rashi, Nakshatra, and Ascendant automatically from the date below.
                                            </div>

                                            <div className="flex gap-2">
                                                <input 
                                                    type="date"
                                                    value={birthDate}
                                                    onChange={(e) => setBirthDate(e.target.value)}
                                                    className="flex-1 p-2 border-2 border-black font-comic text-lg shadow-[3px_3px_0px_rgba(0,0,0,0.4)] uppercase bg-gray-700 text-white"
                                                />
                                                <input 
                                                    type="time"
                                                    value={birthTime}
                                                    onChange={(e) => setBirthTime(e.target.value)}
                                                    className="flex-1 p-2 border-2 border-black font-comic text-lg shadow-[3px_3px_0px_rgba(0,0,0,0.4)] uppercase bg-gray-700 text-white"
                                                />
                                            </div>
                                            <input 
                                                type="text" 
                                                placeholder="Place of Birth (City, Country)"
                                                value={birthPlace}
                                                onChange={(e) => setBirthPlace(e.target.value)}
                                                className="w-full p-2 border-2 border-black font-comic text-lg shadow-[3px_3px_0px_rgba(0,0,0,0.4)] bg-gray-700 text-white placeholder-gray-400"
                                            />
                                            <label className="flex items-center gap-2 font-comic text-base cursor-pointer text-gray-300 mt-1 p-1 hover:bg-gray-700 rounded border-2 border-transparent hover:border-gray-500 transition-colors">
                                                <input type="checkbox" checked={isNewborn} onChange={(e) => setIsNewborn(e.target.checked)} className="w-4 h-4 accent-blue-600" />
                                                <span className="text-gray-300">👶 Newborn / Naam Karan Mode (Soul's Journey)</span>
                                            </label>

                                            {/* UPLOAD PHOTO FOR KUNDLI AVATAR */}
                                            <div className="mt-2 border-t-2 border-white/10 pt-2">
                                                <p className="font-comic text-sm font-bold text-gray-300 mb-1">
                                                    {isNewborn ? "UPLOAD BABY PHOTO (Optional)" : "UPLOAD YOUR PHOTO (Optional)"}
                                                </p>
                                                <label className={`comic-btn ${props.hero?.base64 ? 'bg-green-600 text-white' : 'bg-gray-700 text-white'} text-sm px-2 py-2 block w-full hover:opacity-90 cursor-pointer text-center border-black`}>
                                                    {props.hero?.base64 ? "✅ PHOTO ADDED" : "📷 UPLOAD PHOTO FOR AVATAR"}
                                                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && props.onHeroUpload(e.target.files[0])} />
                                                </label>
                                                <p className="text-[10px] text-gray-500 italic mt-1">Photo will be used to create your Celestial Soul Avatar.</p>
                                            </div>
                                        </div>
                                    ) : isNewspaper ? (
                                        <div className="flex flex-col gap-2">
                                            <div className="bg-gray-700 p-2 border border-gray-600 text-xs text-gray-300 font-sans italic">
                                                Enter the location for your Local E-Paper edition.
                                            </div>
                                            <input 
                                                type="text" 
                                                placeholder="City / District (e.g., Sagar)"
                                                value={newsCity}
                                                onChange={(e) => setNewsCity(e.target.value)}
                                                className="w-full p-2 border-2 border-black font-comic text-lg shadow-[3px_3px_0px_rgba(0,0,0,0.4)] bg-gray-700 text-white placeholder-gray-400"
                                            />
                                            <input 
                                                type="text" 
                                                placeholder="State (e.g., Madhya Pradesh)"
                                                value={newsState}
                                                onChange={(e) => setNewsState(e.target.value)}
                                                className="w-full p-2 border-2 border-black font-comic text-lg shadow-[3px_3px_0px_rgba(0,0,0,0.4)] bg-gray-700 text-white placeholder-gray-400"
                                            />
                                            <input 
                                                type="text" 
                                                placeholder="Country (e.g., India)"
                                                value={newsCountry}
                                                onChange={(e) => setNewsCountry(e.target.value)}
                                                className="w-full p-2 border-2 border-black font-comic text-lg shadow-[3px_3px_0px_rgba(0,0,0,0.4)] bg-gray-700 text-white placeholder-gray-400"
                                            />
                                        </div>
                                    ) : (
                                        <div className="relative">
                                            <textarea 
                                                value={props.customPremise} 
                                                onChange={(e) => props.onPremiseChange(e.target.value)} 
                                                placeholder={isFiction ? "Enter your story premise or select a Legend above..." : isEvent ? "e.g. Wedding of Rahul and Anjali, 12th Dec, Taj Hotel. Love story started in college..." : isKids ? "e.g., The Alphabet, How Rain Works..." : isTrending ? "e.g. Top 10 AI Tools, Viral Crypto News..." : isStudiosMode ? "e.g. A cyberpunk noir detective story set in 2089..." : isRoyalBulls ? "e.g. Should we invest in AI Startups? Is Real Estate a good buy in 2025?" : isImageDetective ? "e.g. Found this photo in an old attic. What is the secret behind it?" : "e.g., Stock Market Crash, iPhone 16 Launch..."}
                                                className="w-full p-1 border-2 border-black font-comic text-lg h-24 resize-none shadow-[3px_3px_0px_rgba(0,0,0,0.4)] focus:bg-gray-700 bg-gray-800 text-white pr-8 placeholder-gray-500" 
                                            />
                                            {/* MAGIC WAND BUTTON */}
                                            <button 
                                                onClick={handleEnhance}
                                                disabled={isEnhancing || !props.customPremise}
                                                className={`absolute bottom-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all ${isEnhancing ? 'bg-gray-500 animate-spin' : 'bg-purple-500 hover:bg-purple-400 hover:scale-110 shadow-[2px_2px_0_black]'}`}
                                                title="Auto-Enhance Prompt with AI"
                                            >
                                                ✨
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {isFiction && (
                                <label className="flex items-center gap-2 font-comic text-base cursor-pointer text-gray-300 mt-1 p-1 hover:bg-gray-700 rounded border-2 border-transparent hover:border-gray-500 transition-colors">
                                    <input type="checkbox" checked={props.richMode} onChange={(e) => props.onRichModeChange(e.target.checked)} className="w-4 h-4 accent-blue-500" />
                                    <span className="text-gray-300">NOVEL MODE (Rich Dialogue)</span>
                                </label>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row gap-3">
                    <button 
                        onClick={props.onSaveDraft} 
                        className="comic-btn bg-gray-700 text-white text-2xl px-4 py-3 flex-1 hover:bg-gray-600 uppercase tracking-wider border-black"
                    >
                        Save to Library
                    </button>
                    <button 
                        onClick={props.onLaunch} 
                        disabled={(isFiction && !props.hero) || (isImageDetective && !props.hero) || (!isFiction && !props.customPremise && props.selectedMode !== 'news' && props.selectedMode !== 'events' && props.selectedMode !== 'astrology' && props.selectedMode !== 'trending' && props.selectedMode !== 'newspaper' && props.selectedMode !== 'image_detective') || props.isTransitioning} 
                        className={`comic-btn ${primaryBg} text-white text-2xl px-6 py-3 flex-[2] hover:opacity-90 disabled:bg-gray-600 disabled:cursor-not-allowed uppercase tracking-wider border-black`}
                    >
                        {props.isTransitioning ? 'PUBLISHING...' : (isFiction ? 'START ADVENTURE!' : 'GENERATE ISSUE!')}
                    </button>
                </div>
            </div>
          </div>
        </div>

        {/* Footer is only visible when setup is active */}
        <Footer brand={props.brand} />
        </>
    );
}
