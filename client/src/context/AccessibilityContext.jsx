import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const AccessibilityContext = createContext(null);
const SCALES = [0.9, 1, 1.15];

export function AccessibilityProvider({ children }) {
  const [scaleIndex, setScaleIndex] = useState(1);
  const [highContrast, setHighContrast] = useState(false);

  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', String(SCALES[scaleIndex]));
  }, [scaleIndex]);

  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', highContrast);
  }, [highContrast]);

  const decreaseFont = useCallback(() => setScaleIndex((i) => Math.max(0, i - 1)), []);
  const resetFont = useCallback(() => setScaleIndex(1), []);
  const increaseFont = useCallback(() => setScaleIndex((i) => Math.min(SCALES.length - 1, i + 1)), []);
  const toggleHighContrast = useCallback(() => setHighContrast((prev) => !prev), []);

  const value = useMemo(
    () => ({
      fontScale: SCALES[scaleIndex],
      highContrast,
      decreaseFont,
      resetFont,
      increaseFont,
      toggleHighContrast,
    }),
    [scaleIndex, highContrast, decreaseFont, resetFont, increaseFont, toggleHighContrast]
  );

  return (
    <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used within AccessibilityProvider');
  return ctx;
}
