'use client';

import { useEffect, useRef, useState } from 'react';
import { InstallIllustration, type InstallScene } from './InstallIllustration';

type InstallPrompt = Event & { prompt: () => Promise<void> };

type Platform = 'iphone' | 'android';
const IPHONE: { title: string; note: string; scene: InstallScene }[] = [
  {
    title: 'Abra o Safari, entre no site e toque em Compartilhar.',
    note: 'O botão fica na barra de baixo e tem uma seta para cima. No iOS mais recente, toque primeiro em ••• e depois em Compartilhar.',
    scene: 'safari-share'
  },
  {
    title: 'Deslize o menu e toque em Adicionar à Tela de Início.',
    note: 'Se a opção não aparecer, confira se a página está no Safari, e não no navegador de dentro de outra conversa.',
    scene: 'safari-add'
  },
  {
    title: 'Confira o nome e toque em Adicionar.',
    note: 'O nome já vem como Princípio Divino. Basta confirmar no canto superior.',
    scene: 'safari-confirm'
  },
  {
    title: 'Pronto. O site abre pelo ícone da tela de início.',
    note: 'O toque abre a leitura em tela cheia, sem digitar o endereço de novo.',
    scene: 'home'
  }
];

const ANDROID: { title: string; note: string; scene: InstallScene }[] = [
  {
    title: 'Abra o navegador do celular e toque no menu.',
    note: 'O menu costuma ser os três pontos no canto superior direito.',
    scene: 'android-menu'
  },
  {
    title: 'Toque em Adicionar à tela inicial.',
    note: 'Dependendo da versão do navegador, a opção também pode aparecer como Instalar.',
    scene: 'android-add'
  },
  {
    title: 'Confirme em Adicionar.',
    note: 'Em alguns segundos o ícone do site aparece sozinho na tela inicial.',
    scene: 'confirm'
  },
  {
    title: 'Pronto. O site abre pelo ícone da tela de início.',
    note: 'Quando o site é atualizado, o ícone passa a abrir a versão nova, sem baixar nada da loja.',
    scene: 'home'
  }
];

export default function InstallPage() {
  const [platform, setPlatform] = useState<Platform>('iphone');
  const prompt = useRef<InstallPrompt | null>(null);
  const steps = platform === 'iphone' ? IPHONE : ANDROID;

  useEffect(() => {
    const agent = navigator.userAgent;
    if (/android/i.test(agent)) setPlatform('android');
    const onPrompt = (event: Event) => {
      event.preventDefault();
      prompt.current = event as InstallPrompt;
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  const installNow = async () => {
    if (prompt.current) {
      await prompt.current.prompt();
      prompt.current = null;
      return;
    }
    document.getElementById('passos')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const share = () => {
    const url = `${location.origin}/instalar`;
    const text = 'Veja como colocar o site Princípio Divino na tela inicial.';
    navigator.share?.({ title: 'Instalar o site', text, url }).catch(() => navigator.clipboard.writeText(url));
  };

  return (
    <div className="install">
      <header className="install-hero">
        <h1>Abra em 1 segundo</h1>
        <p>Coloque o ícone do site na tela inicial. Um toque abre o Princípio Divino, sem digitar o endereço e sem ocupar espaço de um download da loja.</p>
        <div className="install-points">
          <span>Abre num toque</span>
          <span>Quase sem espaço</span>
          <span>Tela cheia</span>
        </div>
      </header>

      <div className="install-launch">
        <button type="button" className="install-now" onClick={installNow}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="6" y="2.5" width="12" height="19" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M12 7.5v6M9.5 11.2 12 13.8l2.5-2.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Instalar agora em 1 segundo
        </button>
      </div>

      <div className="install-tabs" role="tablist" aria-label="Celular">
        <button type="button" role="tab" aria-selected={platform === 'iphone'} className={platform === 'iphone' ? 'on' : ''} onClick={() => setPlatform('iphone')}>iPhone</button>
        <button type="button" role="tab" aria-selected={platform === 'android'} className={platform === 'android' ? 'on' : ''} onClick={() => setPlatform('android')}>Android</button>
      </div>

      <div className="install-sheet" id="passos">
        <ol className="install-steps">
          {steps.map((step, index) => (
            <li key={step.title} className="install-step">
              <p className="install-count"><b>{index + 1}</b> Passo {index + 1} de {steps.length}</p>
              <h2>{step.title}</h2>
              <p>{step.note}</p>
              <InstallIllustration scene={step.scene} platform={platform} />
            </li>
          ))}
        </ol>

        <section className="install-share">
          <p className="eyebrow">Enviar o guia</p>
          <h2>Mostre para a família e os amigos</h2>
          <p>Mande esta página para quem quiser o site na tela inicial do celular.</p>
          <button type="button" className="install-now" onClick={share}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 16V3m-4 4 4-4 4 4m0 4h3v10H5V11h3" />
            </svg>
            Enviar estas instruções
          </button>
        </section>

        <section className="install-faq">
          <h2>Perguntas frequentes</h2>
          <details className="faq" open>
            <summary>O ícone ocupa muito espaço no celular?</summary>
            <p>Quase nenhum. Nada é baixado da loja. O ícone só abre este site, em tela cheia.</p>
          </details>
          <details className="faq">
            <summary>Não encontro a opção de adicionar à tela.</summary>
            <p>No iPhone, a página precisa estar aberta no Safari. No Android, abra o site no navegador do celular. O navegador interno do WhatsApp não mostra essa opção.</p>
          </details>
          <details className="faq">
            <summary>Se eu apagar o ícone, perco os destaques e as notas?</summary>
            <p>Não. Apagar o ícone só remove o atalho. Os destaques e as notas continuam neste navegador.</p>
          </details>
        </section>
      </div>
    </div>
  );
}
