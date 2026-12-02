import React, { useEffect } from 'react';
import { IsoWorldCanvas } from './engine/IsoWorldCanvas';
import { useGameStore } from './store/gameStore';
import { BuildingInspector } from './ui/BuildingInspector';
import { BuildToolbar } from './ui/BuildToolbar';
import { GameModals } from './ui/GameModals';
import { TopResourceBar } from './ui/TopResourceBar';

export const App: React.FC = () => {
  const runTick = useGameStore((s) => s.runTick);
  const toastMessage = useGameStore((s) => s.toastMessage);
  const showToast = useGameStore((s) => s.showToast);
  const setMode = useGameStore((s) => s.setMode);

  // 1-second simulation tick for timers, rents, crops, energy & dispatches
  useEffect(() => {
    const id = window.setInterval(() => {
      runTick();
    }, 1000);
    return () => window.clearInterval(id);
  }, [runTick]);

  // Auto-clear toast messages
  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => {
      useGameStore.setState({ toastMessage: null });
    }, 3400);
    return () => window.clearTimeout(t);
  }, [toastMessage, showToast]);

  // ESC shortcut to exit build/move/demolish mode or close modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const st = useGameStore.getState();
        if (st.activeModal !== 'none') {
          st.setActiveModal('none');
        } else if (st.mode !== 'pointer') {
          setMode('pointer');
        } else {
          st.selectBuilding(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setMode]);

  return (
    <div className="game-shell">
      <IsoWorldCanvas />

      <div className="ui-overlay">
        <TopResourceBar />

        {toastMessage && <div className="floating-toast">{toastMessage}</div>}

        <BuildingInspector />
        <BuildToolbar />
      </div>

      <GameModals />
    </div>
  );
};
