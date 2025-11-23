
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useRef } from 'react';
import { ComicFace, TOTAL_PAGES, ImageQuality } from './types';
import { Panel } from './Panel';

interface BookProps {
    comicFaces: ComicFace[];
    currentSheetIndex: number;
    isStarted: boolean;
    isSetupVisible: boolean;
    isDownloading: boolean;
    isGeneratingVideo: boolean;
    isGeneratingAudio: boolean;
    selectedLanguage: string;
    selectedGenre: string;
    imageQuality: ImageQuality;
    isSfxEnabled: boolean;
    onSheetClick: (index: number) => void;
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

export const Book: React.FC<BookProps> = (props) => {
    // --- Mobile Panning Logic ---
    const [mobileView, setMobileView] = useState<'left' | 'right'>('right');
    const prevSheetRef = useRef(props.currentSheetIndex);

    useEffect(() => {
        // Smart Panning:
        // If we go forward (Sheet 1 -> 2), usually we want to read the Left Page first (Back of Sheet 1).
        // If we go backward (Sheet 2 -> 1), we usually want to read the Right Page first (Front of Sheet 1).
        // If we are at Cover (Sheet 0), it's always Right.
        
        if (props.currentSheetIndex === 0) {
            setMobileView('right');
        } else if (props.currentSheetIndex > prevSheetRef.current) {
            // Moving Forward -> Show Left Page
            setMobileView('left');
        } else if (props.currentSheetIndex < prevSheetRef.current) {
            // Moving Backward -> Show Right Page
            setMobileView('right');
        }
        
        prevSheetRef.current = props.currentSheetIndex;
    }, [props.currentSheetIndex]);

    const sheetsToRender = [];
    if (props.comicFaces.length > 0) {
        sheetsToRender.push({ front: props.comicFaces[0], back: props.comicFaces.find(f => f.pageIndex === 1) });
        for (let i = 2; i <= TOTAL_PAGES; i += 2) {
            sheetsToRender.push({ front: props.comicFaces.find(f => f.pageIndex === i), back: props.comicFaces.find(f => f.pageIndex === i + 1) });
        }
    } else if (props.isSetupVisible) {
        sheetsToRender.push({ front: undefined, back: undefined });
    }

    const bookClass = `book ${props.currentSheetIndex > 0 ? 'opened' : ''} ${mobileView === 'left' ? 'view-left' : 'view-right'}`;

    return (
        <>
            <div className={bookClass}
               style={ (props.isSetupVisible) ? { transform: 'translateZ(-600px) translateY(-100px) rotateX(20deg) scale(0.9)', filter: 'blur(6px) brightness(0.7)', pointerEvents: 'none' } : {}}>
              {sheetsToRender.map((sheet, i) => (
                  <div key={i} className={`paper ${i < props.currentSheetIndex ? 'flipped' : ''}`} style={{ zIndex: i < props.currentSheetIndex ? i : sheetsToRender.length - i }}
                       onClick={() => props.onSheetClick(i)}>
                      <div className="front">
                          <Panel 
                            face={sheet.front} 
                            allFaces={props.comicFaces} 
                            isDownloading={props.isDownloading} 
                            isGeneratingVideo={props.isGeneratingVideo}
                            isGeneratingAudio={props.isGeneratingAudio}
                            selectedLanguage={props.selectedLanguage}
                            selectedGenre={props.selectedGenre}
                            imageQuality={props.imageQuality}
                            isSfxEnabled={props.isSfxEnabled}
                            onChoice={props.onChoice} 
                            onOpenBook={props.onOpenBook} 
                            onDownload={props.onDownload} 
                            onDownloadZIP={props.onDownloadZIP}
                            onGenerateTrailer={props.onGenerateTrailer}
                            onGenerateAudio={props.onGenerateAudio}
                            onReset={props.onReset} 
                            onRetry={props.onRetry}
                            onGeneratePanelVideo={props.onGeneratePanelVideo} 
                            onGeneratePanelAudio={props.onGeneratePanelAudio}
                            onGeneratePanelSfx={props.onGeneratePanelSfx}
                          />
                      </div>
                      <div className="back">
                          <Panel 
                            face={sheet.back} 
                            allFaces={props.comicFaces} 
                            isDownloading={props.isDownloading} 
                            isGeneratingVideo={props.isGeneratingVideo}
                            isGeneratingAudio={props.isGeneratingAudio}
                            selectedLanguage={props.selectedLanguage}
                            selectedGenre={props.selectedGenre}
                            imageQuality={props.imageQuality}
                            isSfxEnabled={props.isSfxEnabled}
                            onChoice={props.onChoice} 
                            onOpenBook={props.onOpenBook} 
                            onDownload={props.onDownload} 
                            onDownloadZIP={props.onDownloadZIP}
                            onGenerateTrailer={props.onGenerateTrailer}
                            onGenerateAudio={props.onGenerateAudio}
                            onReset={props.onReset} 
                            onRetry={props.onRetry} 
                            onGeneratePanelVideo={props.onGeneratePanelVideo}
                            onGeneratePanelAudio={props.onGeneratePanelAudio}
                            onGeneratePanelSfx={props.onGeneratePanelSfx}
                          />
                      </div>
                  </div>
              ))}
          </div>

          {/* MOBILE PAN CONTROLS */}
          {props.isStarted && props.currentSheetIndex > 0 && (
              <div className="md:hidden fixed bottom-6 inset-x-0 flex justify-center items-center gap-8 z-[100] pointer-events-none">
                  <button 
                      onClick={() => setMobileView('left')} 
                      className={`pointer-events-auto bg-white border-2 border-black rounded-full w-12 h-12 flex items-center justify-center shadow-[2px_2px_0_black] transition-all ${mobileView === 'left' ? 'bg-yellow-400 scale-110' : 'opacity-70'}`}
                  >
                      ◀
                  </button>
                  <div className="font-comic text-white text-sm bg-black/50 px-2 rounded backdrop-blur">
                      {mobileView === 'left' ? 'LEFT PAGE' : 'RIGHT PAGE'}
                  </div>
                  <button 
                      onClick={() => setMobileView('right')} 
                      className={`pointer-events-auto bg-white border-2 border-black rounded-full w-12 h-12 flex items-center justify-center shadow-[2px_2px_0_black] transition-all ${mobileView === 'right' ? 'bg-yellow-400 scale-110' : 'opacity-70'}`}
                  >
                      ▶
                  </button>
              </div>
          )}
        </>
    );
}
