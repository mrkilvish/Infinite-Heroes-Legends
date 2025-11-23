
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { useEffect, useState, useCallback } from 'react';

export const useScreenOptimizer = () => {
  const [viewMode, setViewMode] = useState<'auto' | 'mobile' | 'desktop'>('auto');

  const optimize = useCallback(() => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const isActuallyMobile = width < 768;
      
      // Determine effective mode based on user selection or auto-detection
      const isMobile = viewMode === 'auto' ? isActuallyMobile : viewMode === 'mobile';

      // Toggle classes on body for easy CSS targeting
      document.body.classList.toggle('is-mobile', isMobile);
      document.body.classList.toggle('is-desktop', !isMobile);

      // Comic Book Aspect Ratio (Standard)
      const ASPECT_RATIO = 0.666; // Width / Height (2:3)

      let pageHeight, pageWidth, perspective;

      if (isMobile) {
        // --- MOBILE / SINGLE PAGE LOGIC ---
        // On mobile, we optimize for SINGLE PAGE VIEW.
        // We want the page to be as big as possible.
        // Max width: 95% of screen.
        // Max height: 85% of screen (leave room for UI).
        
        const maxWidth = width * 0.95;
        const maxHeight = height * 0.85;

        // Try calculating based on width first
        pageWidth = maxWidth;
        pageHeight = pageWidth / ASPECT_RATIO;

        // If height is too tall, constrain by height
        if (pageHeight > maxHeight) {
          pageHeight = maxHeight;
          pageWidth = pageHeight * ASPECT_RATIO;
        }

        perspective = '2000px';
      } else {
        // --- DESKTOP / SPREAD LOGIC ---
        // On desktop, we optimize for SPREAD VIEW (Two pages).
        // Max width: 90% of screen / 2 (since we show 2 pages).
        const maxDoubleWidth = width * 0.90;
        const maxHeight = height * 0.90;

        pageHeight = maxHeight;
        pageWidth = pageHeight * ASPECT_RATIO;

        // If double width is too wide
        if (pageWidth * 2 > maxDoubleWidth) {
          pageWidth = maxDoubleWidth / 2;
          pageHeight = pageWidth / ASPECT_RATIO;
        }

        perspective = '3500px';
      }

      // Inject CSS Variables
      const root = document.documentElement;
      root.style.setProperty('--page-height', `${pageHeight}px`);
      root.style.setProperty('--page-width', `${pageWidth}px`);
      root.style.setProperty('--scene-perspective', perspective);
      
      const textScale = isMobile ? (width < 380 ? '0.85' : '1') : '1';
      root.style.setProperty('--text-scale-factor', textScale);
  }, [viewMode]);

  useEffect(() => {
    optimize();
    window.addEventListener('resize', optimize);
    return () => window.removeEventListener('resize', optimize);
  }, [optimize]);

  return { viewMode, setViewMode };
};
