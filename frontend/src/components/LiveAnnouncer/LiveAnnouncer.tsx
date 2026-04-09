import { useState, useCallback, createContext, useContext, type ReactNode } from 'react';
import styles from './LiveAnnouncer.module.css';

interface AnnouncerContextType {
  announce: (message: string) => void;
}

const AnnouncerContext = createContext<AnnouncerContextType>({ announce: () => {} });

export function useAnnounce() {
  return useContext(AnnouncerContext).announce;
}

export function LiveAnnouncerProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState('');

  const announce = useCallback((text: string) => {
    setMessage('');
    requestAnimationFrame(() => setMessage(text));
  }, []);

  return (
    <AnnouncerContext.Provider value={{ announce }}>
      {children}
      <div
        className={styles.srOnly}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {message}
      </div>
    </AnnouncerContext.Provider>
  );
}
