/**
 * usePixelOffice.ts
 * 
 * Hook que controla a visibilidade e estado do Pixel Office Panel.
 * Expõe: showPixelOffice (toggle), isPixelOfficeVisible.
 */

import { useCallback, useState } from 'react';
import { vscode } from '../vscodeApi.js';

export function usePixelOffice() {
  const [isPixelOfficeVisible, setIsPixelOfficeVisible] = useState(false);

  const showPixelOffice = useCallback(() => {
    setIsPixelOfficeVisible(v => !v);
  }, []);

  const hidePixelOffice = useCallback(() => {
    setIsPixelOfficeVisible(false);
  }, []);

  return { isPixelOfficeVisible, showPixelOffice, hidePixelOffice };
}
