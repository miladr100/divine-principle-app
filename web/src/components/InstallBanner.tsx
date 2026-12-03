'use client';

import { useEffect, useRef, useState } from 'react';

type InstallPrompt = Event & { prompt: () => Promise<void> };

function runningInstalled() {
  return window.matchMedia('(display-mode: standalone)').matches
    || window.matchMedia('(display-mode: fullscreen)').matches
    || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function InstallBanner() {
  const [visible, setVisible] = useState(false);
  const prompt = useRef<InstallPrompt | null>(null);

  useEffect(() => {
    if (runningInstalled()) return;
    setVisible(true);
    const onPrompt = (event: Event) => {
      event.preventDefault();
      prompt.current = event as InstallPrompt;
    };
    const onInstalled = () => setVisible(false);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (!visible) return null;

  async function install() {
    if (prompt.current) {
      await prompt.current.prompt();
      prompt.current = null;
      return;
    }
    window.location.assign('/instalar');
  }

  return (
    <button type="button" className="install-banner" onClick={install}>
      <span className="install-banner-copy">
        <strong>Instale o site na tela inicial</strong>
        <small>Um toque abre a leitura, sem digitar o endereço.</small>
      </span>
      <span className="install-banner-go">Instalar agora</span>
    </button>
  );
}
