
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useEffect, useState } from 'react';

interface AtmosphereProps {
    genre: string;
}

export const Atmosphere: React.FC<AtmosphereProps> = ({ genre }) => {
    const [effectType, setEffectType] = useState<'none' | 'crt' | 'grain' | 'magic' | 'action'>('none');

    useEffect(() => {
        const g = genre.toLowerCase();
        if (
            g.includes('cyberpunk') || g.includes('sci-fi') || g.includes('space') || g.includes('tech') || 
            g.includes('robot') || g.includes('future') || g.includes('glitch') || g.includes('matrix')
        ) {
            setEffectType('crt');
        } else if (
            g.includes('horror') || g.includes('noir') || g.includes('history') || g.includes('western') || 
            g.includes('gothic') || g.includes('zombie') || g.includes('crime') || g.includes('war') || g.includes('19')
        ) {
            setEffectType('grain');
        } else if (
            g.includes('fantasy') || g.includes('magic') || g.includes('romance') || g.includes('wholesome') || 
            g.includes('fairy') || g.includes('isekai') || g.includes('myth')
        ) {
            setEffectType('magic');
        } else if (
            g.includes('action') || g.includes('hero') || g.includes('battle') || g.includes('adventure')
        ) {
            setEffectType('action');
        } else {
            setEffectType('none');
        }
    }, [genre]);

    if (effectType === 'none') return null;

    return (
        <div className="fixed inset-0 pointer-events-none z-[50] overflow-hidden">
            
            {/* --- CRT / SCI-FI EFFECT --- */}
            {effectType === 'crt' && (
                <>
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-[51] bg-[length:100%_2px,3px_100%] pointer-events-none" />
                    <div className="absolute inset-0 bg-blue-500/5 animate-pulse z-[50]" />
                    <style>{`
                        @keyframes scanline { 0% { transform: translateY(-100%); } 100% { transform: translateY(100%); } }
                    `}</style>
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-400/10 to-transparent h-[20%] w-full z-[52]" style={{ animation: 'scanline 8s linear infinite' }} />
                </>
            )}

            {/* --- GRAIN / HORROR / NOIR EFFECT --- */}
            {effectType === 'grain' && (
                <>
                    <svg className="absolute inset-0 w-full h-full opacity-20 z-[51]">
                        <filter id="noiseFilter">
                            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/>
                        </filter>
                        <rect width="100%" height="100%" filter="url(#noiseFilter)"/>
                    </svg>
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_50%,rgba(0,0,0,0.6)_100%)] z-[52]" />
                    <style>{`
                        @keyframes flicker { 0% { opacity: 0.15; } 5% { opacity: 0.25; } 10% { opacity: 0.15; } 100% { opacity: 0.15; } }
                    `}</style>
                    <div className="absolute inset-0 bg-black z-[53]" style={{ animation: 'flicker 4s infinite' }} />
                </>
            )}

            {/* --- MAGIC / FANTASY / ROMANCE EFFECT --- */}
            {effectType === 'magic' && (
                <>
                    <div className="absolute inset-0 bg-yellow-200/5 mix-blend-screen z-[51]" />
                    <style>{`
                        @keyframes float-up { 0% { transform: translateY(100vh) scale(0.5); opacity: 0; } 50% { opacity: 0.8; } 100% { transform: translateY(-10vh) scale(1.2); opacity: 0; } }
                    `}</style>
                    {[...Array(15)].map((_, i) => (
                        <div key={i} 
                             className="absolute bg-white rounded-full blur-[1px] shadow-[0_0_10px_white]"
                             style={{
                                 width: Math.random() * 4 + 2 + 'px',
                                 height: Math.random() * 4 + 2 + 'px',
                                 left: Math.random() * 100 + '%',
                                 top: Math.random() * 100 + '%',
                                 animation: `float-up ${Math.random() * 10 + 10}s linear infinite`,
                                 animationDelay: `-${Math.random() * 10}s`
                             }}
                        />
                    ))}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0)_0%,rgba(255,215,0,0.1)_100%)] z-[50]" />
                </>
            )}

            {/* --- ACTION EFFECT --- */}
            {effectType === 'action' && (
                <div className="absolute inset-0 border-[20px] border-white/0 mix-blend-overlay z-[51]">
                   {/* Subtle vignette to focus center */}
                   <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_60%,rgba(0,0,0,0.3)_100%)]" />
                </div>
            )}
        </div>
    );
};
