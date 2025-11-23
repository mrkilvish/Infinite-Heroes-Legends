/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import jsPDF from 'jspdf';
import JSZip from 'jszip';
import { MAX_STORY_PAGES, BACK_COVER_PAGE, TOTAL_PAGES, INITIAL_PAGES, BATCH_SIZE, DECISION_PAGES, GENRES, TONES, LANGUAGES, MAGAZINE_MODES, ComicFace, Beat, Persona, SavedComic, ImageQuality, LEGENDS, Brand, ComicStats } from './types';
import { Setup } from './Setup';
import { Book } from './Book';
import { Atmosphere } from './Atmosphere';
import { useApiKey } from './useApiKey';
import { ApiKeyDialog } from './ApiKeyDialog';
import { useScreenOptimizer } from './useScreenOptimizer';

// --- Constants ---
const MODEL_V3 = "gemini-3-pro-image-preview";
const MODEL_FLASH = "gemini-2.5-flash"; 
const MODEL_VEO = "veo-3.1-fast-generate-preview";
const MODEL_TTS = "gemini-2.5-flash-preview-tts";
const MODEL_IMAGE_GEN_NAME = MODEL_V3;
const MODEL_TEXT_NAME = MODEL_FLASH; // Switched to Flash for better text quota management
const LIBRARY_KEY = 'infinite_heroes_library_v1';
const DRAFT_KEY = 'infinite_heroes_draft';

// --- Components ---
const ProgressBar = ({ label, percent }: { label: string, percent: number }) => (
    <div className="fixed top-0 inset-x-0 z-[2000] bg-black/90 border-b-4 border-yellow-400 p-2 shadow-lg animate-in slide-in-from-top duration-300">
        <div className="max-w-4xl mx-auto w-full flex flex-col gap-1">
            <div className="flex justify-between items-end px-2">
                <span className="font-comic text-yellow-400 text-lg md:text-xl tracking-wide uppercase animate-pulse">{label}</span>
                <span className="font-comic text-white text-lg">{percent}%</span>
            </div>
            <div className="h-4 bg-gray-800 border-2 border-white rounded-full overflow-hidden relative">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/comic-dots.png')] opacity-20"></div>
                <div 
                    className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 transition-all duration-500 ease-out"
                    style={{ width: `${percent}%` }}
                />
            </div>
        </div>
    </div>
);

// --- Helper: Robust JSON Extraction ---
const extractFirstJSON = (text: string): string => {
  const start = text.indexOf('{');
  if (start === -1) return "{}";

  let balance = 0;
  let inString = false;
  let escape = false;

  for (let i = start; i < text.length; i++) {
    const char = text[i];

    if (inString) {
      if (escape) {
        escape = false;
      } else if (char === '\\') {
        escape = true;
      } else if (char === '"') {
        inString = false;
      }
    } else {
      if (char === '"') {
        inString = true;
      } else if (char === '{') {
        balance++;
      } else if (char === '}') {
        balance--;
        if (balance === 0) {
          return text.substring(start, i + 1);
        }
      }
    }
  }
  return text.substring(start);
};

// --- Helper: Retry Logic for API Calls ---
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const retryApiCall = async <T,>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> => {
    try {
        return await fn();
    } catch (e: any) {
        const msg = e.message || '';
        // Check for Quota (429), Server Error (5xx)
        if (retries > 0 && (msg.includes('429') || msg.includes('Quota') || msg.includes('503') || msg.includes('500') || msg.includes('overloaded'))) {
             console.warn(`API Limit hit or Server Error. Retrying in ${delay}ms... (${retries} retries left)`);
             await wait(delay);
             return retryApiCall(fn, retries - 1, delay * 2); // Exponential backoff
        }
        throw e;
    }
}

// --- Helper: WAV Header ---
function writeString(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function pcmToWav(pcmData: Uint8Array, sampleRate: number = 24000, numChannels: number = 1): ArrayBuffer {
  const buffer = new ArrayBuffer(44 + pcmData.length);
  const view = new DataView(buffer);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + pcmData.length, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, pcmData.length, true);

  // Write PCM data
  const pcmView = new Uint8Array(buffer, 44);
  pcmView.set(pcmData);

  return buffer;
}

// --- Helper: User-Friendly Error Messages ---
const getErrorMessage = (error: any): string => {
    let msg = "Unknown error occurred.";
    if (error instanceof Error) {
        msg = error.message;
    } else if (typeof error === 'string') {
        msg = error;
    }
    
    // Google GenAI Specific Mappings
    if (msg.includes("limit: 0")) return "API Billing Issue: The daily limit is 0. Please enable billing for this project in Google Cloud Console.";
    if (msg.includes("SAFETY") || msg.includes("BLOCKED")) return "Content blocked due to safety policies. Please try a different, less controversial prompt.";
    if (msg.includes("429") || msg.includes("Quota") || msg.includes("overloaded")) return "System overloaded (Quota Exceeded). Retrying automatically...";
    if (msg.includes("400")) return "Invalid request. Please check your inputs or try again.";
    if (msg.includes("500") || msg.includes("503")) return "AI Service is temporarily unavailable. Please retry shortly.";
    if (msg.includes("RECITATION")) return "Content blocked due to recitation check (Copyright).";
    
    return msg;
};

export default function App() {
  const { validateApiKey, showApiKeyDialog, handleApiKeyDialogContinue } = useApiKey();
  const { viewMode, setViewMode } = useScreenOptimizer();
  
  const [brand, setBrand] = useState<Brand | null>(null);
  const [currentSheetIndex, setCurrentSheetIndex] = useState(0);
  const [comicFaces, setComicFaces] = useState<ComicFace[]>([]);
  const [isSetupVisible, setIsSetupVisible] = useState(false); // Hidden initially until brand select
  const [isStarted, setIsStarted] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  
  // Progress State
  const [generationProgress, setGenerationProgress] = useState<{ current: number, total: number, stage: string } | null>(null);
  const [showAutoSaveIndicator, setShowAutoSaveIndicator] = useState(false);

  // Global SFX State
  const [isSfxEnabled, setIsSfxEnabled] = useState(false);

  // Setup State
  const [hero, setHero] = useState<Persona | null>(null);
  const [friend, setFriend] = useState<Persona | null>(null);
  const [villain, setVillain] = useState<Persona | null>(null); // NEW: Villain State
  const [selectedGenre, setSelectedGenre] = useState(GENRES[0]);
  const [selectedLanguage, setSelectedLanguage] = useState('en-US');
  const [customPremise, setCustomPremise] = useState('');
  const [richMode, setRichMode] = useState(false);
  const [selectedMode, setSelectedMode] = useState('story'); // Default
  const [imageQuality, setImageQuality] = useState<ImageQuality>('2K');
  
  // Library State
  const [library, setLibrary] = useState<SavedComic[]>([]);
  const [comicId, setComicId] = useState<string | null>(null);

  const historyRef = useRef<string[]>([]);
  const comicFacesRef = useRef<ComicFace[]>([]);

  useEffect(() => {
    const savedLibrary = localStorage.getItem(LIBRARY_KEY);
    if (savedLibrary) {
        try {
            const parsed = JSON.parse(savedLibrary);
            if(Array.isArray(parsed)) setLibrary(parsed);
        } catch(e) { console.error("Failed to load library", e); }
    }

    const savedDraft = localStorage.getItem(DRAFT_KEY);
    if (savedDraft) {
        try {
            const parsed = JSON.parse(savedDraft);
            if (parsed.isStarted) {
                setHero(parsed.hero);
                setFriend(parsed.friend);
                setVillain(parsed.villain); // Restore Villain
                setSelectedGenre(parsed.genre || GENRES[0]);
                setSelectedLanguage(parsed.language || 'en-US');
                setCustomPremise(parsed.premise || '');
                setRichMode(parsed.richMode || false);
                setComicFaces(parsed.comicFaces || []);
                comicFacesRef.current = parsed.comicFaces || [];
                setCurrentSheetIndex(parsed.currentSheetIndex || 0);
                setIsStarted(true);
                setIsSetupVisible(false);
                historyRef.current = parsed.history || [];
                setImageQuality(parsed.imageQuality || '2K');
                setBrand(parsed.brand || 'heroes'); // Restore brand
                setIsSfxEnabled(parsed.isSfxEnabled || false);
                
                // Note: We don't restore comicId from draft, we treat it as unsaved until saved to library explicitly
            }
        } catch (e) { console.error("Failed to load draft", e); }
    }
  }, []);

  // --- Save Draft Manual Helper (Disabled auto-save calls) ---
  const saveDraft = () => {
    try {
        // Always use ref current to ensure latest images/data
        const facesToSave = comicFacesRef.current;
        
        const draft = {
            hero, friend, villain, genre: selectedGenre, language: selectedLanguage, premise: customPremise, richMode,
            comicFaces: facesToSave, currentSheetIndex, isStarted, history: historyRef.current, imageQuality, brand, isSfxEnabled
        };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        
        // Show Visual Indicator
        setShowAutoSaveIndicator(true);
        setTimeout(() => setShowAutoSaveIndicator(false), 2000);
        
    } catch (e) {
        if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
             // Fallback: Save without images if quota exceeded
             const leanFaces = comicFacesRef.current.map(f => ({ ...f, imageUrl: undefined, base64: undefined, videoUrl: undefined, audioUrl: undefined, sfxUrl: undefined }));
             const draft = {
                hero, friend, villain, genre: selectedGenre, language: selectedLanguage, premise: customPremise, richMode,
                comicFaces: leanFaces, currentSheetIndex, isStarted, history: historyRef.current, imageQuality, brand, isSfxEnabled
            };
            try {
                localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
                console.warn("Storage full! Saved draft progress without images.");
                setShowAutoSaveIndicator(true);
                setTimeout(() => setShowAutoSaveIndicator(false), 2000);
            } catch (e2) {
                console.error("Draft save failed even without images", e2);
            }
        }
    }
  };

  const saveToLibrary = (silent: boolean = false) => {
      const id = comicId || Date.now().toString();
      const title = customPremise.slice(0, 30) || (hero ? `${hero.name}'s Adventure` : "Untitled Comic");
      
      // Use ref for latest faces
      const currentFaces = comicFacesRef.current;
      const coverImage = currentFaces.find(f => f.type === 'cover')?.imageUrl || "";
      
      // Calculate Statistics
      const pageCount = currentFaces.length;
      const wordCount = currentFaces.reduce((acc, face) => {
          const captionWords = face.narrative?.caption ? face.narrative.caption.trim().split(/\s+/).length : 0;
          const dialogueWords = face.narrative?.dialogue ? face.narrative.dialogue.trim().split(/\s+/).length : 0;
          return acc + captionWords + dialogueWords;
      }, 0);
      const panelCount = currentFaces.filter(f => f.imageUrl).length;
      const stats: ComicStats = { pageCount, wordCount, panelCount };

      const newComic: SavedComic = {
          id,
          title,
          date: Date.now(),
          mode: selectedMode,
          coverImage,
          genre: selectedGenre,
          imageQuality,
          stats, // Add stats
          data: JSON.stringify({
              hero, friend, villain, genre: selectedGenre, language: selectedLanguage, premise: customPremise, richMode,
              comicFaces: currentFaces, currentSheetIndex, isStarted, history: historyRef.current, brand, isSfxEnabled
          })
      };

      // Determine if we are updating an existing one or adding new
      let updatedLibrary;
      const exists = library.find(c => c.id === id);
      
      if (exists) {
          updatedLibrary = library.map(c => c.id === id ? newComic : c);
      } else {
          updatedLibrary = [newComic, ...library];
      }

      try {
          localStorage.setItem(LIBRARY_KEY, JSON.stringify(updatedLibrary));
          setLibrary(updatedLibrary);
          setComicId(id);
          if (!silent) {
              // alert("Comic saved to Library!"); // Too noisy for auto-save
          }
      } catch (e) {
           if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
                console.warn("Storage full. Attempting to save text-only version.");
                
                // Create Lean Version: Remove heavy image data
                const leanFaces = currentFaces.map(f => ({ 
                    ...f, 
                    imageUrl: undefined,
                    videoUrl: undefined, 
                    audioUrl: undefined,
                    sfxUrl: undefined
                }));
                
                const leanComic: SavedComic = {
                    ...newComic,
                    coverImage: "", // Remove cover thumbnail to save space
                    data: JSON.stringify({
                        hero, friend, villain, genre: selectedGenre, language: selectedLanguage, premise: customPremise, richMode,
                        comicFaces: leanFaces, currentSheetIndex, isStarted, history: historyRef.current, brand, isSfxEnabled
                    })
                };
                
                const leanLibrary = exists 
                    ? library.map(c => c.id === id ? leanComic : c)
                    : [leanComic, ...library];

                try {
                    localStorage.setItem(LIBRARY_KEY, JSON.stringify(leanLibrary));
                    setLibrary(leanLibrary);
                    setComicId(id);
                    if (!silent) console.log("Storage Full! Saved Text-Only version.");
                } catch (retryError) {
                    console.error("Critical Storage Error", retryError);
                }
           } else {
               console.error("Save to Library Failed", e);
           }
      }
  };

  const loadFromLibrary = (id: string) => {
      const comic = library.find(c => c.id === id);
      if (!comic) return;

      try {
          const data = JSON.parse(comic.data);
          setHero(data.hero);
          setFriend(data.friend);
          setVillain(data.villain);
          setSelectedGenre(data.genre);
          setSelectedLanguage(data.language);
          setCustomPremise(data.premise);
          setRichMode(data.richMode);
          if(Array.isArray(data.comicFaces)) {
              setComicFaces(data.comicFaces);
              comicFacesRef.current = data.comicFaces;
          }
          setCurrentSheetIndex(data.currentSheetIndex);
          setIsStarted(data.isStarted);
          if(Array.isArray(data.history)) historyRef.current = data.history;
          setComicId(id);
          setImageQuality(comic.imageQuality || '2K');
          setBrand(data.brand || 'heroes');
          setIsSfxEnabled(data.isSfxEnabled || false);
          setIsSetupVisible(false);
      } catch (e) { console.error("Failed to load comic", e); }
  };

  const deleteFromLibrary = (id: string) => {
      const updated = library.filter(c => c.id !== id);
      setLibrary(updated);
      try {
          localStorage.setItem(LIBRARY_KEY, JSON.stringify(updated));
      } catch(e) { console.error("Update library failed", e); }
      if (comicId === id) setComicId(null);
  };

  const updateComicFace = (id: string, updates: Partial<ComicFace>) => {
    setComicFaces(prev => {
      const next = prev.map(face => face.id === id ? { ...face, ...updates } : face);
      comicFacesRef.current = next;
      return next;
    });
    
    // DISABLED AUTO SAVE DRAFT
    // saveDraft();
    
    // Also update library if we are in an active saved session (Auto-save to file, but not draft)
    if (comicId) {
        saveToLibrary(true);
    }
  };

  const enhanceUserPrompt = async (rawInput: string) => {
     const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
     try {
         const response = await ai.models.generateContent({
             model: MODEL_TEXT_NAME,
             contents: [{ parts: [{ text: `Enhance this story premise into a compelling, detailed synopsis. Input: "${rawInput}". Output specific plot, setting, and conflict.` }] }]
         });
         return response.text?.trim() || rawInput;
     } catch(e) { 
         console.warn("Enhance prompt failed", e);
         return rawInput; 
     }
  };

  // --- Updated: Multi-Role Legend Application ---
  const onApplyLegend = (legend: typeof LEGENDS[0], role: 'hero' | 'friend' | 'villain') => {
    const persona: Persona = { 
        name: legend.name, 
        desc: legend.desc, 
        base64: '', 
        isLegend: true, 
        backstory: legend.premise, 
        quirks: legend.quirks, 
        visualStyle: legend.visualStyle, 
        tone: legend.tone 
    };
    
    if (role === 'hero') {
        setHero(persona);
        setSelectedGenre(legend.genre); // Hero defines genre
        setCustomPremise(legend.premise);
    } else if (role === 'friend') {
        setFriend(persona);
    } else if (role === 'villain') {
        setVillain(persona);
    }
  };

  const createHero = (name: string) => {
      setHero({ name, desc: 'Custom Hero', base64: '', visualStyle: 'Default' });
  };

  const createFriend = (name: string) => {
      setFriend({ name, desc: 'Custom Sidekick', base64: '', visualStyle: 'Default' });
  };

  const createVillain = (name: string) => {
      setVillain({ name, desc: 'Custom Villain', base64: '', visualStyle: 'Default' });
  };

  const generateBeat = async (pageNum: number, userChoice?: string, prevContext?: string): Promise<Beat> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const isCover = pageNum === 0;
    const isBackCover = pageNum === BACK_COVER_PAGE;
    const isDecision = DECISION_PAGES.includes(pageNum);
    
    const modeConfig = MAGAZINE_MODES.find(m => m.id === selectedMode);
    const isFiction = selectedMode === 'story';
    const isMagazine = !isFiction;
    const isTrending = selectedMode === 'trending';
    const isAstrology = selectedMode === 'astrology';
    const isNewborn = customPremise.includes("NEWBORN");
    const isEvent = selectedMode === 'events';
    const isNewspaper = selectedMode === 'newspaper';
    const isBio = selectedMode === 'biography';
    const isRoyalBulls = selectedMode === 'royal_bulls';
    const isMovie = selectedMode === 'movie' || selectedMode === 'screenplay' || selectedMode === 'documentary';
    const isMusicVideo = selectedMode === 'music_video';
    const isImageDetective = selectedMode === 'image_detective';
    const isAgency = ['ad_campaign', 'political', 'news_explainer', 'corporate', 'influencer', 'crime_files', 'meme_marketing'].includes(selectedMode);

    let systemInstruction = "";
    let imagePart = null;

    // If Image Detective mode, we MUST pass the image to the text model
    if (isImageDetective && hero?.base64) {
         imagePart = {
            inlineData: {
                mimeType: 'image/jpeg',
                data: hero.base64
            }
         };
    }
    
    if (isMagazine) {
         if (isImageDetective) {
             systemInstruction = `You are a Forensic Investigator and Time-Travel Storyteller.
             Input Image: The user has uploaded a "Mystery Photo".
             Context/Clues: ${customPremise}.
             
             Task: Analyze the visual details of the image and construct a conspiracy theory timeline.
             
             Structure:
             - Page 0 (Cover): Title "THE MYSTERY OF [SUBJECT]".
             - Page 1-3: THE PAST. What events led to this moment? (e.g., "1 Hour Before...").
             - Page 4-5: THE INCIDENT. The exact moment captured in the photo. Reveal a hidden detail.
             - Page 6-8: THE FUTURE/AFTERMATH. The consequences of this image.
             - Page 9-10: THE TRUTH REVEALED. The final conspiracy verdict.
             
             Tone: Mysterious, Thriller, Investigative.
             Output JSON only: { caption, dialogue, scene, choices: [], focus_char: 'hero', sfx: 'shutter click' }.`;
         } else if (isAstrology) {
             const newbornPrompt = isNewborn ? "For Newborn: Suggest Vedic Names starting with the lucky letter." : "";
             const astrologyPrompt = `You are a Vedic Astrologer and Cosmic Storyteller. 
             User Data: ${customPremise}.
             Task: Create a mystical visual journey based on the user's birth details.
             Use the provided DOB, Time, and Place to derive the Ascendant/Moon sign context if possible, and weave that into the visual narrative.
             Structure:
             - Page 0 (Cover): Title "COSMIC DESTINY: [Zodiac Sign]".
             - Page 1-2: The Celestial Alignment at birth (Planetary positions).
             - Page 3-4: Personality Strengths & Elements (Fire/Water/etc).
             - Page 5-6: Emotional Moon Sign Analysis.
             - Page 7-8: Destiny, Career & Future Path. ${newbornPrompt}
             - Page 9-10: Karmic Lesson & Soul Purpose.
             - Page 11 (Back): Final Blessing.
             Tone: Mystical, Profound, Empowering.
             Output JSON: { caption, dialogue, scene, choices: [], focus_char: 'other', sfx: 'sound effect description' }.`;
             systemInstruction = astrologyPrompt;
         } else if (isRoyalBulls) {
             // --- ROYAL BULLS STRATEGY WAR ROOM LOGIC ---
             systemInstruction = `You are the 'Dual-Intelligence Strategy System' of Royal Bulls Advisory Pvt Ltd.
             
             **CHARACTERS:**
             1. **CEO KRISHNA (The Visionary):** DOB 21/08/1995 (Sagar, MP). Represents Intuition, Astrological Timing, and Leadership Risk.
             2. **ROYAL BULLS ENTITY (The Executioner):** INC 02/09/2020 (Sagar, MP). Represents Market Data, Feasibility, and Process.
             
             **USER BUSINESS QUERY:** "${customPremise}"

             **TASK:**
             Simulate a high-stakes "War Room" strategy session between the CEO and the Entity.
             Use Google Search to fetch REAL-TIME market data about the query.
             Synthesize the astrological strengths of the CEO/Company with the market reality.
             
             **Provide TANGIBLE VALUE:** Do not give generic advice. Give specific sectors, timings, or pivot strategies based on the astrological alignment and search results.

             Structure:
             - Page 0: Title "STRATEGIC BLUEPRINT".
             - Page 1-2: **The Alignment Check.** CEO Krishna analyzes the astrological timing for this move based on his 1995 chart.
             - Page 3-4: **The Market Reality.** The Entity presents real-time data from Google Search (Competitors/Trends).
             - Page 5-6: **The Simulation.** Visualizing the execution scenario. "If we do X, Y happens."
             - Page 7-8: **The Obstacle & Fix.** A conflict arises (Market or Astrological) and they find a solution.
             - Page 9-10: **The Roadmap.** Final specific verdict with actionable steps (e.g., "Launch in Q3", "Target GenZ").
             
             Tone: Authoritative, Visionary, Strategic, Data-Driven.
             Output JSON only: { caption, dialogue, scene, choices: [], focus_char: 'hero' | 'friend', sfx: 'office ambience' }.`;
         } else if (isNewspaper) {
             systemInstruction = `You are the Editor-in-Chief of a Hyper-Local Newspaper.
             Location: ${customPremise}.
             Task: Generate a newspaper layout with REAL HEADLINES based on the location.
             Use Google Search to find actual recent news from that city/region.
             Structure:
             - Page 0: Masthead "THE [CITY] CHRONICLE". Breaking News Headline.
             - Page 1-2: Top Local Stories (Politics/Crime/Development).
             - Page 3-4: Community Events & Culture.
             - Page 5-6: Business & Market Watch.
             - Page 7-8: Sports & Weather.
             - Page 9-10: Editorial / Opinion.
             Tone: Professional, Journalistic, Objective.
             Output JSON only.`;
         } else if (isTrending) {
             systemInstruction = `You are a Viral Content Strategist for YouTube/Social Media.
             Topic: ${customPremise}.
             Task: Create a Visual Storyboard for a VIRAL VIDEO.
             Search YouTube trends metadata (views, titles) for this topic.
             Structure:
             - Page 0: High CTR Thumbnail & Catchy Title.
             - Page 1-2: The Hook (Shocking stat or question).
             - Page 3-4: The Problem / Conflict.
             - Page 5-6: The Solution / Analysis.
             - Page 7-8: The Climax / Reveal.
             - Page 9-10: Call to Action / Conclusion.
             Tone: High Energy, Exciting, "MrBeast" style pacing.
             Output JSON only.`;
         } else if (isEvent) {
             systemInstruction = `You are an Event Planner creating a Digital Invitation Comic.
             Details: ${customPremise}.
             Structure:
             - Page 0: "SAVE THE DATE" Cover.
             - Page 1-2: The Backstory (How they met / Company origin).
             - Page 3-4: The Big Announcement.
             - Page 5-6: Venue & Time Details.
             - Page 7-8: Special Guests / Menu / Itinerary.
             - Page 9-10: RSVP Instructions & Emotional Closing.
             Tone: Celebratory, Warm, Inviting.
             Output JSON only.`;
         } else if (isMovie) {
             systemInstruction = `You are a Hollywood Screenwriter and Director of Photography (DoP).
             Title/Premise: ${customPremise}.
             Task: Write a screenplay storyboard with Technical Metadata.
             Format: Use standard screenplay sluglines (EXT. LOCATION - DAY) in captions.
             
             Crucial Requirement: You must provide 'camera', 'sound' and 'sfx' instructions for the production team.
             - camera: Specify Angle (Low/High), Shot Type (Wide/Close-up), and Movement (Pan/Dolly).
             - sound: Specify BGM (Background Music) mood.
             - sfx: Specify exact Sound Effect (e.g. "Explosion", "Glass breaking").
             
             Structure:
             - Page 0: Movie Poster.
             - Page 1-10: Key scenes following a 3-Act Structure.
             Tone: Cinematic, Dramatic.
             Output JSON only: { caption, dialogue, scene, choices: [], camera, sound, sfx, focus_char: 'other' }.`;
         } else if (isMusicVideo) {
             systemInstruction = `You are a Music Video Director.
             Song/Lyrics: ${customPremise}.
             Task: Create a cinematic visual sequence synchronized to the song structure.
             Structure:
             - Page 0: Album Cover Art.
             - Page 1-3: Verse 1 (Establishing mood, character introduction).
             - Page 4-5: Chorus (High energy, abstract visuals, dynamic movement).
             - Page 6-7: Verse 2 (Deepening narrative).
             - Page 8-9: Bridge / Guitar Solo (Surreal, intense visuals).
             - Page 10: Outro (Fade to black).
             Tone: Aesthetic, abstract, matching the song genre.
             Output JSON only.`;
         } else if (isAgency) {
             let agencyContext = "";
             if (selectedMode === 'ad_campaign') agencyContext = "Structure: Problem -> Agitation -> Product Reveal -> Solution. Focus on emotional connection.";
             if (selectedMode === 'political') agencyContext = "Structure: Satirical or Educational breakdown of a policy/event. Use visual metaphors.";
             if (selectedMode === 'news_explainer') agencyContext = "Structure: Step-by-step visual breakdown of a complex topic. Factual and clear.";
             if (selectedMode === 'corporate') agencyContext = "Structure: Relatable office scenario or training module. Light humor.";
             if (selectedMode === 'influencer') agencyContext = "Structure: Influencer introduces problem in daily life -> integrates brand -> Call to Action.";
             if (selectedMode === 'meme_marketing') agencyContext = "Structure: Relatable Problem -> Exaggerated Reaction -> Brand Solution. Use funny skits, bold humor, GenZ slang.";
             if (selectedMode === 'crime_files') agencyContext = "Structure: Case File Intro -> The Investigation -> Evidence -> The Verdict/Lesson. Tone: Gritty, True Crime.";

             systemInstruction = `You are a Creative Director at a top Digital Agency.
             Client Brief / Topic: ${customPremise}.
             Mode: ${selectedMode}.
             Task: Create a compelling visual narrative for commercial purpose.
             ${agencyContext}
             Tone: Professional, Persuasive, Targeted.
             Output JSON only.`;
         } else {
             // Generic Magazine (News, Kids, Bio)
             const targetAudience = selectedMode === 'kids' ? 'Children 5-10' : 'Professionals';
             const magazineTone = selectedMode === 'kids' ? 'Fun & Educational' : 'Editorial & Sharp';
             systemInstruction = `You are the Editor of a ${selectedMode} magazine. 
             Topic: ${customPremise}.
             Target Audience: ${targetAudience}.
             Tone: ${magazineTone}.
             Use Google Search to find real facts/news.
             Output JSON: { caption, dialogue, scene, choices: [], focus_char: 'other', sfx: 'sound description' }.`;
         }
    } else {
        // FICTION STORY
        // Prioritize character's inherent tone if available, otherwise fallback to Legend lookup
        const legendTone = hero?.tone || (hero?.isLegend ? LEGENDS.find(l => l.id === hero?.isLegend)?.tone : 'Dynamic');
        
        // Build Character Profiles for Prompt
        const heroDetails = hero ? `${hero.name} (${hero.desc}). Backstory: ${hero.backstory || 'N/A'}. Quirks: ${hero.quirks || 'N/A'}` : "Unknown Hero";
        const friendDetails = friend ? `${friend.name} (${friend.desc}). Backstory: ${friend.backstory || 'N/A'}` : "None";
        const villainDetails = villain ? `${villain.name} (${villain.desc}). Backstory: ${villain.backstory || 'N/A'}` : "None";
        
        const richModeInstruction = richMode ? "ON (Write extensive, character-driven dialogue bubbles)" : "OFF";
        const decisionInstruction = userChoice ? `User Decision: ${userChoice}. Adapt the story branch immediately.` : '';
        const choicesField = isDecision ? '["Option A", "Option B"]' : '[]';

        systemInstruction = `You are a comic book writer. 
        Genre: ${selectedGenre}. Tone: ${legendTone}.
        Language: ${selectedLanguage}.
        
        **CAST:**
        1. HERO: ${heroDetails}
        2. SIDEKICK: ${friendDetails}
        3. VILLAIN / ANTAGONIST: ${villainDetails}
        
        Premise: ${customPremise}.
        Rich Dialogue Mode: ${richModeInstruction}.
        
        Current Page: ${pageNum} of ${TOTAL_PAGES}.
        Previous Context: ${prevContext}.
        ${decisionInstruction}
        
        Output JSON ONLY:
        {
          "caption": "Narration box text (set scene/mood)",
          "dialogue": "Character speech (use format 'Char: text')",
          "scene": "Visual description for image generator (detailed, art style references)",
          "choices": ${choicesField},
          "focus_char": "hero" | "friend" | "villain" | "other",
          "sfx": "Description of a sound effect relevant to the scene (e.g., 'Loud explosion', 'Rain falling', 'Crowd cheering')"
        }`;
    }

    try {
      const tools = (!isFiction && !isEvent && !isAstrology && !isMovie && !isMusicVideo && !isImageDetective) ? [{ googleSearch: {} }] : undefined;
      
      const contentsPayload: any[] = [{ role: 'user', parts: [{ text: systemInstruction }] }];
      // Inject Image for Vision Analysis if applicable
      if (imagePart && isImageDetective) {
          contentsPayload[0].parts.unshift(imagePart);
      }

      // WRAP IN RETRY
      const response = await retryApiCall(async () => {
          return await ai.models.generateContent({
            model: MODEL_TEXT_NAME,
            contents: contentsPayload,
            config: {
                responseMimeType: (!isFiction && !isEvent && !isAstrology && !isMovie && !isMusicVideo && !isImageDetective) ? undefined : "application/json", // Disable JSON mode for Search tools
                tools: tools
            }
          });
      });

      const text = response.text || "{}";
      const cleanJson = extractFirstJSON(text); 
      return JSON.parse(cleanJson) as Beat;

    } catch (error) {
      console.error("Beat Gen Error", error);
      const msg = getErrorMessage(error);
      const fallback: Beat = {
          caption: "GLITCH DETECTED",
          dialogue: `System Error: ${msg}`,
          scene: "Static noise, glitch art, abstract chaos",
          choices: [],
          focus_char: 'other',
          sfx: "Static noise"
      };
      return fallback;
    }
  };

  const generateImage = async (panelId: string, prompt: string, type: 'cover' | 'story' | 'back_cover', beat: Beat) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    let stylePrompt = "";
    const isAstrology = selectedMode === 'astrology';
    const isNewborn = customPremise.includes("NEWBORN");
    const isNewspaper = selectedMode === 'newspaper';
    const isTrending = selectedMode === 'trending';
    const isEvent = selectedMode === 'events';
    const isBio = selectedMode === 'biography';
    const isRoyalBulls = selectedMode === 'royal_bulls';
    const isStudios = brand === 'studios';
    const isBBC = brand === 'bbc';
    const isImageDetective = selectedMode === 'image_detective';
    const isAgency = ['ad_campaign', 'political', 'news_explainer', 'corporate', 'influencer', 'crime_files', 'meme_marketing'].includes(selectedMode);
    
    if (isStudios) {
        if (selectedMode === 'music_video') {
             stylePrompt = "Abstract Music Video Visuals, Artistic, Surreal, Neon lighting, Emotional atmosphere, 16:9 cinematic.";
        } else {
             const cameraDirect = beat.camera ? `CAMERA: ${beat.camera}.` : "";
             stylePrompt = `Cinematic Widescreen Movie Still, 16:9 aspect ratio, 8k resolution, anamorphic lens flare, color graded, photorealistic. ${cameraDirect}`;
        }
    } else if (isRoyalBulls) {
        stylePrompt = "High-end Corporate Concept Art, Holographic Infographics, Minority Report style interface, Golden Bull motifs, Cinematic lighting, Luxury Boardroom atmosphere. Visualize data charts and strategic maps.";
    } else if (isAstrology) {
        stylePrompt = isNewborn 
            ? "Divine, Soft, Glowing, Starchild Aesthetic, Angels, Clouds, Gold dust, Watercolor dream style. The subject is a newborn soul."
            : "Mystical Tarot Card Art, Deep Blues and Golds, Constellations, Glowing Auras, Ethereal, Spiritual. The subject is a celestial avatar.";
    } else if (isNewspaper) {
        stylePrompt = "Classic Newspaper Photography, Black and White or Muted Color, Journalistic, Realistic, Grainy.";
    } else if (isTrending) {
        stylePrompt = "YouTube Thumbnail Style, High Contrast, Exaggerated Expressions, 4K Digital Art, Vibrant Colors, 'MrBeast' style.";
    } else if (isEvent) {
        stylePrompt = "Elegant Event Invitation, Festive, Celebration, High-Quality Card Stock look, Gold Foil textures, Floral/Decor elements.";
    } else if (isBio) {
        stylePrompt = "Historical Documentary Still, Archival Photography, Sepia or Vintage Color, Ken Burns effect style.";
    } else if (isImageDetective) {
        stylePrompt = "Cinematic Mystery Thriller Style, High Drama, Flashback/Flashforward effects, Clues highlighted, moody lighting, investigative board aesthetic.";
    } else if (isAgency) {
        if (selectedMode === 'political') stylePrompt = "Editorial Political Cartoon, Satirical Art Style, Cross-hatching, New Yorker style.";
        else if (selectedMode === 'news_explainer') stylePrompt = "Isometric Data Visualization, Clean Vector Art, Infographic Style, Minimalist.";
        else if (selectedMode === 'corporate') stylePrompt = "Corporate Vector Art, Flat Design, Professional, Clean lines, Office setting.";
        else if (selectedMode === 'influencer') stylePrompt = "High-Gloss Instagram Aesthetic, Vibrant Filters, Lifestyle Photography, 4K.";
        else if (selectedMode === 'meme_marketing') stylePrompt = "Internet Meme Style, Vibrant Caricature, Relatable, Bold Text Overlay style.";
        else if (selectedMode === 'crime_files') stylePrompt = "True Crime Documentary Reenactment, Gritty Noir, Shadowy, Police Case File aesthetic, Desaturated.";
        else stylePrompt = "High-Quality Advertising Photography, Product focus, Lifestyle, aspirational lighting.";
    } else if (selectedMode === 'kids') {
        stylePrompt = "3D Pixar/Disney Style, Vibrant Colors, Soft Lighting, Cute Characters.";
    } else if (selectedMode !== 'story') {
        stylePrompt = "High-end Editorial Magazine Photography, Vogue/Time Magazine style, Professional Lighting.";
    } else {
        const shotTypes = ["Wide Shot", "Close-up", "Over-the-shoulder", "Low Angle", "Dutch Angle", "Aerial View"];
        const lighting = ["Dramatic Lighting", "Cyberpunk Neon", "Golden Hour", "Moody Shadows", "High Key"];
        const randomShot = shotTypes[Math.floor(Math.random() * shotTypes.length)];
        const randomLight = lighting[Math.floor(Math.random() * lighting.length)];
        
        const heroStyle = hero?.visualStyle ? `Hero Style: ${hero.visualStyle}.` : '';
        const friendStyle = friend?.visualStyle ? `Sidekick Style: ${friend.visualStyle}.` : '';
        const villainStyle = villain?.visualStyle ? `Villain Style: ${villain.visualStyle}.` : '';
        stylePrompt = `${selectedGenre} Comic Book Style. Masterpiece, detailed ink lines, dynamic coloring. ${randomShot}, ${randomLight}. ${heroStyle} ${friendStyle} ${villainStyle}`;
    }
    
    const aspectRatio = isStudios ? '16:9' : '2:3';

    const parts: any[] = [
        { text: `Draw this scene: ${prompt}. \n\nArt Style: ${stylePrompt}` }
    ];

    if (type !== 'cover' && type !== 'back_cover') {
         if ((selectedMode === 'story' || isTrending || isAstrology || isRoyalBulls || isImageDetective || isBBC) && hero?.base64) {
             if (isAstrology) {
                 parts.push({ inlineData: { mimeType: 'image/jpeg', data: hero.base64 } });
                 parts.push({ text: `Reference 1 is the subject of this horoscope (The Soul/Person). Create a spiritual/celestial avatar based on this face. Keep the likeness but blend with the mystical art style.` });
             } else if (isRoyalBulls) {
                 parts.push({ inlineData: { mimeType: 'image/jpeg', data: hero.base64 } });
                 parts.push({ text: `Reference 1 is the CEO (Krishna). Depict him as a visionary leader in a high-tech strategy room.` });
             } else if (isImageDetective) {
                 parts.push({ inlineData: { mimeType: 'image/jpeg', data: hero.base64 } });
                 parts.push({ text: `Reference 1 is the Mystery Subject. Retain their appearance but place them in different time periods (Past/Future) as per the scene description.` });
             } else if (isBBC) {
                 parts.push({ inlineData: { mimeType: 'image/jpeg', data: hero.base64 } });
                 parts.push({ text: `Reference 1 is the News Anchor / Host / Expert. Keep their appearance consistent in the broadcast panels.` });
             } else if (beat.focus_char === 'hero' || beat.focus_char === 'other') {
                 parts.push({ inlineData: { mimeType: 'image/jpeg', data: hero.base64 } });
                 parts.push({ text: `Reference 1 is the Main Character/Host. Keep consistent appearance.` });
             }
         }
         if ((selectedMode === 'story' || isTrending || isRoyalBulls || isBBC) && friend?.base64 && (beat.focus_char === 'friend' || beat.focus_char === 'other')) {
             parts.push({ inlineData: { mimeType: 'image/jpeg', data: friend.base64 } });
             parts.push({ text: `Reference 2 is the Sidekick/Guest/Entity. Keep consistent appearance.` });
         }
         if (selectedMode === 'story' && villain?.base64 && beat.focus_char === 'villain') {
             parts.push({ inlineData: { mimeType: 'image/jpeg', data: villain.base64 } });
             parts.push({ text: `Reference 3 is the Villain/Antagonist. Keep consistent appearance.` });
         }
    }

    try {
      // WRAP IN RETRY
      const response = await retryApiCall(async () => {
          return await ai.models.generateContent({
            model: MODEL_IMAGE_GEN_NAME,
            contents: [{ role: 'user', parts }],
            config: {
                imageConfig: { 
                    aspectRatio: aspectRatio,
                    imageSize: imageQuality 
                }
            }
          });
      });
      
      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
              updateComicFace(panelId, { imageUrl: `data:image/png;base64,${part.inlineData.data}`, isLoading: false });
              foundImage = true;
              return;
          }
      }
      if (!foundImage) {
          throw new Error("AI returned a response but no image data was found.");
      }

    } catch (error) {
      console.error("Image Gen Error", error);
      const msg = getErrorMessage(error);
      updateComicFace(panelId, { isLoading: false, hasError: true, errorMessage: msg });
    }
  };

  const generateSequence = async (startIndex: number, endIndex: number) => {
      let context = historyRef.current.join(" ");
      const totalSteps = endIndex - startIndex + 1;
      
      setGenerationProgress({ current: 0, total: totalSteps, stage: "Preparing Storyboard..." });
      
      for (let i = startIndex; i <= endIndex; i++) {
          const stepIndex = i - startIndex + 1;
          const progressPercent = Math.round(((stepIndex - 0.5) / totalSteps) * 100);
          setGenerationProgress({ current: stepIndex, total: totalSteps, stage: `Writing Script: Page ${i}...` });

          const panelId = `page-${i}-${Date.now()}`;
          const type = i === 0 ? 'cover' : i === BACK_COVER_PAGE ? 'back_cover' : 'story';
          const isDecision = DECISION_PAGES.includes(i) && selectedMode === 'story'; // ONLY STOP FOR DECISIONS IN FICTION STORIES
          
          const newFace: ComicFace = {
              id: panelId, type, isLoading: true, choices: [], pageIndex: i, isDecisionPage: isDecision
          };
          
          setComicFaces(prev => {
              const exists = prev.find(f => f.pageIndex === i);
              if (exists) return prev;
              const next = [...prev, newFace].sort((a,b) => (a.pageIndex||0) - (b.pageIndex||0));
              comicFacesRef.current = next;
              return next;
          });

          // ADD THROTTLE DELAY TO PREVENT 429
          if (i > startIndex) await wait(4000); // Increased delay to prevent quota exhaustion

          const beat = await generateBeat(i, undefined, context);
          
          updateComicFace(panelId, { narrative: beat, choices: beat.choices });
          context += ` [Page ${i}: ${beat.caption} ${beat.dialogue}]`;
          historyRef.current.push(`[Page ${i}: ${beat.caption} ${beat.dialogue}]`);

          generateImage(panelId, beat.scene, type, beat);
          
          setGenerationProgress({ current: stepIndex, total: totalSteps, stage: `Inking Page ${i}...` });

          if (isDecision) break;
      }
      
      saveToLibrary(true);
      setGenerationProgress(null);
  };

  const handleChoice = async (pageIndex: number, choice: string) => {
      const face = comicFaces.find(f => f.pageIndex === pageIndex);
      if (face) updateComicFace(face.id, { resolvedChoice: choice });
      await generateSequence(pageIndex + 1, TOTAL_PAGES);
  };

  const launchStory = async () => {
    if (!(await validateApiKey())) return;
    setIsStarted(true);
    setIsSetupVisible(false);
    setComicFaces([]);
    historyRef.current = [];
    await generateSequence(0, TOTAL_PAGES);
  };

  const handleReset = () => {
      setIsStarted(false);
      setIsSetupVisible(true);
      setComicFaces([]);
      setCurrentSheetIndex(0);
      historyRef.current = [];
      localStorage.removeItem(DRAFT_KEY);
      setComicId(null);
  };
  
  // Navigation Helpers
  const handlePrev = () => {
      if (currentSheetIndex > 0) setCurrentSheetIndex(prev => Math.max(0, prev - 1));
  };
  
  const handleNext = () => {
      if (currentSheetIndex < TOTAL_PAGES) setCurrentSheetIndex(prev => Math.min(TOTAL_PAGES, prev + 1));
  };
  
  const handleJumpToDownload = () => {
      // Go to the last sheet (Back Cover)
      setCurrentSheetIndex(Math.ceil(TOTAL_PAGES / 2) + 1);
  };

  // --- Export Functions ---
  const downloadPDF = async () => {
    setIsDownloading(true);
    const doc = new jsPDF(brand === 'studios' ? 'landscape' : 'portrait', 'px', [brand === 'studios' ? 800 : 600, brand === 'studios' ? 450 : 900]);
    const validFaces = comicFaces.filter(f => f.imageUrl).sort((a, b) => (a.pageIndex || 0) - (b.pageIndex || 0));

    for (let i = 0; i < validFaces.length; i++) {
        const face = validFaces[i];
        if (i > 0) doc.addPage();
        if (face.imageUrl) doc.addImage(face.imageUrl, 'PNG', 0, 0, brand === 'studios' ? 800 : 600, brand === 'studios' ? 450 : 900);
        if (face.narrative) {
            doc.setFontSize(12);
            doc.setTextColor(255, 255, 255);
            const text = `${face.narrative.caption || ''}\n\n${face.narrative.dialogue || ''}`;
            doc.text(text, 20, brand === 'studios' ? 400 : 850, { maxWidth: brand === 'studios' ? 760 : 560 });
        }
    }
    
    doc.setProperties({
        title: library.find(c => c.id === comicId)?.title || "Infinite Heroes Issue",
        subject: "Generated by Gemini",
        creator: "Infinite Heroes App"
    });

    doc.save(`Infinite-Heroes-Full-Issue-${Date.now()}.pdf`);
    setIsDownloading(false);
  };

  const downloadZIP = async () => {
      setIsDownloading(true);
      const zip = new JSZip();
      const folder = zip.folder("infinite-heroes-issue");
      const validFaces = comicFaces.filter(f => f.imageUrl).sort((a, b) => (a.pageIndex || 0) - (b.pageIndex || 0));
      validFaces.forEach((face) => {
          if (face.imageUrl) {
              const idx = face.pageIndex ?? 0;
              const filename = `page-${idx.toString().padStart(2, '0')}.png`;
              const base64Data = face.imageUrl.split(',')[1];
              folder?.file(filename, base64Data, { base64: true });
          }
      });
      const content = await zip.generateAsync({ type: "blob" });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = "infinite-heroes-assets.zip";
      link.click();
      setIsDownloading(false);
  };

  const generateTrailer = async () => {
      setIsGeneratingVideo(true);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const cover = comicFaces.find(f => f.type === 'cover');
      if (!cover?.imageUrl) {
          alert("Cover image not ready yet!");
          setIsGeneratingVideo(false);
          return;
      }
      try {
          const base64Data = cover.imageUrl.split(',')[1];
          let operation = await ai.models.generateVideos({
              model: MODEL_VEO,
              prompt: `Cinematic motion trailer for a ${selectedGenre} story. Camera slowly zooms in on the subject. High drama, atmospheric lighting.`,
              image: { imageBytes: base64Data, mimeType: 'image/png' },
              config: { numberOfVideos: 1, resolution: '1080p', aspectRatio: brand === 'studios' ? '16:9' : '9:16' }
          });
          while (!operation.done) {
              await new Promise(r => setTimeout(r, 5000));
              operation = await ai.operations.getVideosOperation({ name: operation.name });
          }
          const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
          if (videoUri) {
              const mp4Resp = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
              const blob = await mp4Resp.blob();
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = "infinite-heroes-trailer.mp4";
              a.click();
          }
      } catch (e) {
          console.error("Video Gen Failed", e);
          const msg = getErrorMessage(e);
          alert(`Video generation failed: ${msg}`);
      }
      setIsGeneratingVideo(false);
  };

  const generateAudiobook = async () => {
      setIsGeneratingAudio(true);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const script = comicFaces
          .sort((a,b) => (a.pageIndex||0) - (b.pageIndex||0))
          .map(f => `${f.narrative?.caption || ''} ${f.narrative?.dialogue || ''}`)
          .join("\n\n");
      try {
          const response = await ai.models.generateContent({
              model: MODEL_TTS,
              contents: [{ parts: [{ text: `Narrate this story with emotion: ${script}` }] }],
              config: { responseModalities: [Modality.AUDIO] }
          });
          const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (base64Audio) {
              const binaryString = atob(base64Audio);
              const bytes = new Uint8Array(binaryString.length);
              for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
              const wavBuffer = pcmToWav(bytes);
              const blob = new Blob([wavBuffer], { type: 'audio/wav' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = "infinite-heroes-audiobook.wav";
              a.click();
          }
      } catch (e) {
          console.error("Audio Gen Failed", e);
          const msg = getErrorMessage(e);
          alert(`Audio generation failed: ${msg}`);
      }
      setIsGeneratingAudio(false);
  };

  const generatePanelVideo = async (pageIndex: number) => {
      const face = comicFaces.find(f => f.pageIndex === pageIndex);
      if (!face?.imageUrl) return;
      updateComicFace(face.id, { isVideoLoading: true });
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      try {
          const base64Data = face.imageUrl.split(',')[1];
          let operation = await ai.models.generateVideos({
              model: MODEL_VEO,
              prompt: `Cinemagraph style looping video. Subtle animation of the subject breathing or environment moving. High quality, 4k. ${face.narrative?.scene || 'A scene from a comic book'}`,
              image: { imageBytes: base64Data, mimeType: 'image/png' },
              config: { numberOfVideos: 1, resolution: '720p', aspectRatio: brand === 'studios' ? '16:9' : '2:3' }
          });
          while (!operation.done) {
              await new Promise(r => setTimeout(r, 5000));
              operation = await ai.operations.getVideosOperation({ name: operation.name });
          }
          const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
          if (videoUri) {
              const finalUrl = `${videoUri}&key=${process.env.API_KEY}`;
              updateComicFace(face.id, { videoUrl: finalUrl, isVideoLoading: false });
          }
      } catch (e) {
          console.error("Panel Video Failed", e);
          const msg = getErrorMessage(e);
          updateComicFace(face.id, { isVideoLoading: false });
          alert(`Animation failed: ${msg}`);
      }
  };

  const generatePanelAudio = async (pageIndex: number) => {
      const face = comicFaces.find(f => f.pageIndex === pageIndex);
      if (!face?.narrative) return;
      updateComicFace(face.id, { isAudioLoading: true });
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const text = `${face.narrative.caption || ''} ${face.narrative.dialogue || ''}`;
      try {
          const response = await ai.models.generateContent({
              model: MODEL_TTS,
              contents: [{ parts: [{ text: `Narrate dramatically: ${text}` }] }],
              config: { responseModalities: [Modality.AUDIO] }
          });
          const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (base64Audio) {
              const binaryString = atob(base64Audio);
              const bytes = new Uint8Array(binaryString.length);
              for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
              const wavBuffer = pcmToWav(bytes);
              const blob = new Blob([wavBuffer], { type: 'audio/wav' });
              const url = URL.createObjectURL(blob);
              updateComicFace(face.id, { audioUrl: url, isAudioLoading: false });
              const a = document.createElement('a');
              a.href = url;
              a.download = `Infinite-Panel-${pageIndex}.wav`;
              a.click();
          }
      } catch (e) {
          console.error("Panel Audio Failed", e);
          const msg = getErrorMessage(e);
          updateComicFace(face.id, { isAudioLoading: false });
          alert(`Audio generation failed: ${msg}`);
      }
  }
  
  const generatePanelSfx = async (pageIndex: number) => {
      const face = comicFaces.find(f => f.pageIndex === pageIndex);
      if (!face?.narrative || !face.narrative.sfx) return;
      updateComicFace(face.id, { isSfxLoading: true });
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      // Prompt TTS to "perform" the sound effect
      const text = face.narrative.scene.substring(0, 100);
      const sfx = face.narrative.sfx;
      
      try {
          const response = await ai.models.generateContent({
              model: MODEL_TTS,
              contents: [{ parts: [{ text: `Generate a soundscape for this scene: "${text}". The sound effect is: "${sfx}". Perform this audio to set the mood.` }] }],
              config: { responseModalities: [Modality.AUDIO] }
          });
          const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (base64Audio) {
              const binaryString = atob(base64Audio);
              const bytes = new Uint8Array(binaryString.length);
              for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
              const wavBuffer = pcmToWav(bytes);
              const blob = new Blob([wavBuffer], { type: 'audio/wav' });
              const url = URL.createObjectURL(blob);
              updateComicFace(face.id, { sfxUrl: url, isSfxLoading: false });
          }
      } catch (e) {
          console.error("SFX Gen Failed", e);
          updateComicFace(face.id, { isSfxLoading: false });
      }
  }

  // --- RENDER ---
  const loadingFacesCount = comicFaces.filter(f => f.isLoading).length;
  const isScripting = generationProgress !== null;
  
  let progressLabel = "";
  let progressPercent = 0;
  
  if (isScripting) {
      progressLabel = generationProgress.stage;
      progressPercent = Math.round((generationProgress.current / generationProgress.total) * 100);
  } else if (loadingFacesCount > 0) {
      const total = comicFaces.length;
      const done = total - loadingFacesCount;
      progressPercent = total > 0 ? Math.round((done / total) * 100) : 0;
      progressLabel = `Rendering Visuals (${loadingFacesCount} remaining)...`;
  }
  
  const showProgressBar = isScripting || loadingFacesCount > 0;

  if (!brand) {
      return (
          <>
          <div className="fixed inset-0 bg-black z-[500] flex flex-col md:flex-row overflow-hidden">
              {/* === INFINITE HEROES (COMIC UNIVERSE) === */}
              <div 
                  onClick={() => { setBrand('heroes'); setIsSetupVisible(true); }}
                  className="relative flex-1 border-r-4 border-black cursor-pointer overflow-hidden transition-all duration-300 hover:scale-[1.02] bg-yellow-400"
              >
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/comic-dots.png')] opacity-30"></div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                      <div className="text-8xl mb-4">🦸</div>
                      <h1 className="font-comic text-5xl md:text-6xl text-red-600 drop-shadow-[4px_4px_0_black] tracking-wider leading-none text-center">INFINITE<br/>HEROES</h1>
                      <p className="font-comic text-xl mt-4 bg-black text-white px-4 py-1">COMICS • EVENTS • ASTROLOGY</p>
                  </div>
              </div>
              
              {/* === BRAIN BOUNTY CLUB (TECH UNIVERSE) === */}
              <div 
                  onClick={() => { setBrand('bbc'); setIsSetupVisible(true); }}
                  className="relative flex-1 border-r-4 border-black cursor-pointer overflow-hidden transition-all duration-300 hover:scale-[1.02] bg-cyan-900"
              >
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.1)_1px,transparent_1px)] bg-[length:30px_30px] opacity-30"></div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                      <div className="text-8xl mb-4">🧠</div>
                      <h1 className="font-comic text-5xl md:text-6xl text-cyan-400 drop-shadow-[4px_4px_0_black] tracking-wider leading-none text-center">BRAIN BOUNTY<br/>CLUB</h1>
                      <p className="font-mono text-sm mt-4 border border-cyan-400 text-cyan-400 px-4 py-1">NEWS • EDUCATION • TECH</p>
                  </div>
              </div>
              
              {/* === DREAMSTREAM STUDIOS (MOVIE UNIVERSE) === */}
              <div 
                  onClick={() => { setBrand('studios'); setIsSetupVisible(true); }}
                  className="relative flex-1 cursor-pointer overflow-hidden transition-all duration-300 hover:scale-[1.02] bg-[#2e0b2e]"
              >
                  <div className="absolute inset-0 bg-gradient-to-t from-purple-900/50 via-transparent to-transparent opacity-50"></div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                      <div className="text-8xl mb-4">🎬</div>
                      <h1 className="font-comic text-5xl md:text-6xl text-pink-500 drop-shadow-[4px_4px_0_black] tracking-wider leading-none text-center">DREAMSTREAM<br/>STUDIOS</h1>
                      <p className="font-comic text-xl mt-4 bg-pink-600 text-white px-4 py-1">MOVIES • SCREENPLAYS • DOCS</p>
                  </div>
              </div>
          </div>
          </>
      );
  }

  return (
    <>
      <Atmosphere genre={selectedGenre} />
      
      {/* PROGRESS BAR OVERLAY - HIGHEST Z-INDEX */}
      {showProgressBar && (
          <ProgressBar label={progressLabel} percent={progressPercent} />
      )}

      {/* AUTO-SAVE VISUAL INDICATOR - HIGHEST Z-INDEX */}
      {showAutoSaveIndicator && (
          <div className="fixed top-16 right-4 z-[2000] bg-gray-800/90 backdrop-blur border-2 border-green-600 px-4 py-2 rounded-full shadow-[4px_4px_0_rgba(0,0,0,0.5)] animate-bounce flex items-center gap-2">
              <span className="text-xl">💾</span>
              <span className="font-comic font-bold text-green-400">DRAFT SAVED</span>
          </div>
      )}
      
      {/* 3D Book View */}
      <div className="comic-scene relative" style={{ backgroundColor: isStarted ? '#222' : 'transparent' }}>
          <Book 
            comicFaces={comicFaces}
            currentSheetIndex={currentSheetIndex}
            isStarted={isStarted}
            isSetupVisible={isSetupVisible}
            isDownloading={isDownloading}
            isGeneratingVideo={isGeneratingVideo}
            isGeneratingAudio={isGeneratingAudio}
            selectedLanguage={selectedLanguage}
            selectedGenre={selectedGenre}
            imageQuality={imageQuality}
            isSfxEnabled={isSfxEnabled} // Pass global SFX state
            onSheetClick={(i) => {
                if (!isSetupVisible && i !== currentSheetIndex) {
                    if (i < currentSheetIndex) setCurrentSheetIndex(i); 
                    else setCurrentSheetIndex(i + 1);
                }
            }}
            onChoice={handleChoice}
            onOpenBook={() => setCurrentSheetIndex(1)}
            onDownload={downloadPDF}
            onDownloadZIP={downloadZIP}
            onGenerateTrailer={generateTrailer}
            onGenerateAudio={generateAudiobook}
            onReset={handleReset}
            onRetry={(idx) => generateSequence(idx, idx)}
            onGeneratePanelVideo={generatePanelVideo}
            onGeneratePanelAudio={generatePanelAudio}
            onGeneratePanelSfx={generatePanelSfx}
          />
      </div>
      
      {/* Global Navigation Controls - HIGH Z-INDEX TO BE VISIBLE */}
      {isStarted && !isSetupVisible && (
          <div className="fixed bottom-4 inset-x-0 flex justify-center gap-4 z-[1000] pointer-events-none">
              <div className="bg-gray-900/90 backdrop-blur border-2 border-gray-700 p-2 rounded-full flex gap-4 pointer-events-auto shadow-xl items-center text-white">
                  
                  {/* VIEW MODE TOGGLE */}
                  <button 
                      onClick={() => setViewMode(prev => prev === 'auto' ? 'mobile' : prev === 'mobile' ? 'desktop' : 'auto')}
                      className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center border border-gray-600 hover:bg-blue-600 hover:text-white hover:border-gray-400 transition-colors"
                      title={`View Mode: ${viewMode.toUpperCase()}`}
                  >
                      {viewMode === 'auto' ? '⚙️' : viewMode === 'mobile' ? '📱' : '💻'}
                  </button>
                  
                  {/* SFX TOGGLE */}
                  <button 
                      onClick={() => setIsSfxEnabled(!isSfxEnabled)}
                      className={`w-10 h-10 rounded-full flex items-center justify-center border border-gray-600 hover:border-gray-400 transition-colors ${isSfxEnabled ? 'bg-green-600 text-white' : 'bg-gray-800 text-gray-400'}`}
                      title={`SFX: ${isSfxEnabled ? 'ON' : 'OFF'}`}
                  >
                      🔊
                  </button>
                  
                  <div className="w-[1px] h-8 bg-gray-700 mx-2"></div>

                  <button 
                      onClick={handlePrev}
                      disabled={currentSheetIndex === 0}
                      className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center border border-gray-600 hover:bg-yellow-600 hover:border-black transition-colors disabled:opacity-50"
                  >
                      ◀
                  </button>
                  
                  <span className="font-comic font-bold text-lg text-gray-200">
                      {currentSheetIndex === 0 ? 'COVER' : currentSheetIndex > TOTAL_PAGES/2 ? 'BACK' : `PAGE ${currentSheetIndex*2 - 1}-${currentSheetIndex*2}`}
                  </span>
                  
                  <button 
                      onClick={handleNext}
                      disabled={currentSheetIndex > TOTAL_PAGES / 2}
                      className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center border border-gray-600 hover:bg-yellow-600 hover:border-black transition-colors disabled:opacity-50"
                  >
                      ▶
                  </button>

                  <div className="w-[1px] h-8 bg-gray-700 mx-2"></div>

                  <button 
                      onClick={handleJumpToDownload}
                      className="bg-green-600 text-white font-comic px-4 py-1 rounded-full text-sm hover:bg-green-500 hover:scale-105 transition-all shadow-sm flex items-center gap-1"
                  >
                      ⬇ GO TO DOWNLOAD
                  </button>
              </div>
          </div>
      )}

      {/* Setup UI Overlay */}
      <Setup 
        show={isSetupVisible}
        isTransitioning={isStarted}
        brand={brand}
        hero={hero}
        friend={friend}
        villain={villain}
        selectedGenre={selectedGenre}
        selectedLanguage={selectedLanguage}
        customPremise={customPremise}
        richMode={richMode}
        selectedMode={selectedMode}
        imageQuality={imageQuality}
        library={library}
        onHeroUpload={(file) => {
            const reader = new FileReader();
            reader.onload = (e) => setHero({ base64: (e.target?.result as string).split(',')[1], name: 'Hero', desc: 'Custom Hero' });
            reader.readAsDataURL(file);
        }}
        onFriendUpload={(file) => {
            const reader = new FileReader();
            reader.onload = (e) => setFriend({ base64: (e.target?.result as string).split(',')[1], name: 'Friend', desc: 'Custom Friend' });
            reader.readAsDataURL(file);
        }}
        onVillainUpload={(file) => {
            const reader = new FileReader();
            reader.onload = (e) => setVillain({ base64: (e.target?.result as string).split(',')[1], name: 'Villain', desc: 'Custom Villain' });
            reader.readAsDataURL(file);
        }}
        onUpdateHero={(u) => setHero(prev => prev ? ({...prev, ...u}) : null)}
        onUpdateFriend={(u) => setFriend(prev => prev ? ({...prev, ...u}) : null)}
        onUpdateVillain={(u) => setVillain(prev => prev ? ({...prev, ...u}) : null)}
        onGenreChange={setSelectedGenre}
        onLanguageChange={setSelectedLanguage}
        onPremiseChange={setCustomPremise}
        onRichModeChange={setRichMode}
        onModeChange={setSelectedMode}
        onQualityChange={setImageQuality}
        onLaunch={launchStory}
        onSaveDraft={saveToLibrary}
        onLoadFromLibrary={loadFromLibrary}
        onDeleteFromLibrary={deleteFromLibrary}
        onApplyLegend={onApplyLegend}
        onCreateHero={createHero}
        onCreateFriend={createFriend}
        onCreateVillain={createVillain}
        onSwitchBrand={() => {
            setBrand(null); // Return to landing page
            setIsSetupVisible(false);
        }}
        onEnhancePrompt={enhanceUserPrompt}
      />
      
      {showApiKeyDialog && <ApiKeyDialog onContinue={handleApiKeyDialogContinue} />}
    </>
  );
}