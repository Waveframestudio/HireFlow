import { useEffect, useState } from 'react';

/**
 * Hook para manejar animaciones suaves y sutiles de apertura y cierre en menús desplegables.
 * Mantiene el menú en el DOM durante la animación de salida (140ms) antes de desmontarlo.
 *
 * @param isOpen - Estado booleano de visibilidad del dropdown
 * @param duration - Duración de la animación de salida en ms (por defecto 140ms)
 */
export function useDropdownAnimation(isOpen: boolean, duration: number = 140) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    let timeoutId: any;
    if (isOpen) {
      setShouldRender(true);
      setIsClosing(false);
    } else if (shouldRender) {
      setIsClosing(true);
      timeoutId = setTimeout(() => {
        setShouldRender(false);
        setIsClosing(false);
      }, duration);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isOpen, duration, shouldRender]);

  return {
    shouldRender,
    isClosing,
    dropdownClass: isClosing ? 'animate-dropdown-out' : 'animate-dropdown-in',
    dropdownUpClass: isClosing ? 'animate-dropdown-up-out' : 'animate-dropdown-up-in',
  };
}
