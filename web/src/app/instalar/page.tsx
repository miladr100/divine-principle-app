'use client';

import { useEffect, useRef, useState } from 'react';

type InstallPrompt = Event & { prompt: () => Promise<void> };

type Platform = 'iphone' | 'android';
type AndroidBrowser = 'chrome' | 'samsung';
type Scene = 'safari-share' | 'safari-add' | 'safari-confirm' | 'home' | 'chrome-dots' | 'chrome-menu' | 'confirm' | 'samsung-menu' | 'samsung-add';

const IPHONE: { title: string; note: string; scene: Scene }[] = [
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

const CHROME: { title: string; note: string; scene: Scene }[] = [
  {
    title: 'Abra o Chrome e toque nos três pontos.',
    note: 'O menu ⋮ fica no canto superior direito.',
    scene: 'chrome-dots'
  },
  {
    title: 'Toque em Adicionar à tela inicial.',
    note: 'O nome pode variar um pouco conforme o celular. É a opção que coloca este site na tela.',
    scene: 'chrome-menu'
  },
  {
    title: 'Confirme em Adicionar.',
    note: 'Em alguns segundos o ícone do site aparece sozinho na tela inicial.',
    scene: 'confirm'
  },
  {
    title: 'Pronto. O site abre pelo ícone da tela de início.',
    note: 'Quando o site é atualizado, o ícone passa a abrir a versão nova, sem baixar nada na loja.',
    scene: 'home'
  }
];

const SAMSUNG: { title: string; note: string; scene: Scene }[] = [
  {
    title: 'Abra o Samsung Internet e toque no menu.',
    note: 'O botão de três linhas fica no canto inferior direito.',
    scene: 'samsung-menu'
  },
  {
    title: 'Toque em Adicionar página a e depois em Tela inicial.',
    note: 'Essa opção coloca o atalho deste site na tela do celular.',
    scene: 'samsung-add'
  },
  {
    title: 'Confira o nome e toque em Adicionar.',
    note: 'O nome já vem como Princípio Divino.',
    scene: 'confirm'
  },
  {
    title: 'Pronto. O site abre pelo ícone da tela de início.',
    note: 'O toque abre a leitura em tela cheia, sem digitar o endereço de novo.',
    scene: 'home'
  }
];

export default function InstallPage() {
  const [platform, setPlatform] = useState<Platform>('iphone');
  const [browser, setBrowser] = useState<AndroidBrowser>('chrome');
  const prompt = useRef<InstallPrompt | null>(null);
  const steps = platform === 'iphone' ? IPHONE : browser === 'chrome' ? CHROME : SAMSUNG;

  useEffect(() => {
    const agent = navigator.userAgent;
    if (/android/i.test(agent)) setPlatform('android');
    if (/samsungbrowser/i.test(agent)) setBrowser('samsung');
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
        <p className="eyebrow">Tela inicial</p>
        <h1>Instalar o site</h1>
        <p>Coloque o ícone na tela inicial do celular. Um toque abre o Princípio Divino, sem digitar o endereço e sem ocupar espaço de um download da loja.</p>
        <button type="button" className="install-now" onClick={installNow}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="6" y="2.5" width="12" height="19" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M12 7.5v6M9.5 11.2 12 13.8l2.5-2.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Instalar agora em 1 segundo
        </button>
        <div className="install-points">
          <span>Abre num toque</span>
          <span>Quase sem espaço</span>
          <span>Tela cheia</span>
        </div>
      </header>

      <div className="segment install-switch" role="tablist" aria-label="Celular">
        <button type="button" role="tab" aria-selected={platform === 'iphone'} className={platform === 'iphone' ? 'on' : ''} onClick={() => setPlatform('iphone')}>iPhone</button>
        <button type="button" role="tab" aria-selected={platform === 'android'} className={platform === 'android' ? 'on' : ''} onClick={() => setPlatform('android')}>Android</button>
      </div>

      {platform === 'android' ? (
        <div className="segment install-switch browsers" role="tablist" aria-label="Navegador no Android">
          <button type="button" role="tab" aria-selected={browser === 'chrome'} className={browser === 'chrome' ? 'on' : ''} onClick={() => setBrowser('chrome')}>Chrome</button>
          <button type="button" role="tab" aria-selected={browser === 'samsung'} className={browser === 'samsung' ? 'on' : ''} onClick={() => setBrowser('samsung')}>Samsung Internet</button>
        </div>
      ) : null}

      <ol className="install-steps" id="passos">
        {steps.map((step, index) => (
          <li key={step.title} className="panel install-step">
            <div>
              <p className="install-count">Passo {index + 1} de {steps.length}</p>
              <h2>{step.title}</h2>
              <p>{step.note}</p>
            </div>
            <Phone scene={step.scene} />
          </li>
        ))}
      </ol>

      <section className="panel install-share">
        <h2>Enviar estas instruções</h2>
        <p>Mande esta página para quem quiser o site na tela inicial do celular.</p>
        <button type="button" className="action primary" onClick={share}>Enviar</button>
      </section>

      <section className="panel">
        <h2>Perguntas frequentes</h2>
        <details className="faq">
          <summary>O ícone ocupa muito espaço no celular?</summary>
          <p>Quase nenhum. Nada é baixado da loja. O ícone só abre este site.</p>
        </details>
        <details className="faq">
          <summary>Não encontro a opção de adicionar à tela.</summary>
          <p>No iPhone, a página precisa estar aberta no Safari. No Android, use o Chrome ou o Samsung Internet. O navegador interno do WhatsApp não mostra essa opção.</p>
        </details>
        <details className="faq">
          <summary>Se eu apagar o ícone, perco os destaques e as notas?</summary>
          <p>Não. Apagar o ícone só remove o atalho. Os destaques e as notas continuam neste navegador.</p>
        </details>
      </section>
    </div>
  );
}

function Phone({ scene }: { scene: Scene }) {
  return (
    <div className="phone" aria-hidden="true">
      <div className="phone-bar"><b>9:41</b></div>
      {scene === 'safari-share' ? <SafariShare /> : null}
      {scene === 'safari-add' ? <MenuList highlight="Adicionar à Tela de Início" items={['Copiar', 'Adicionar à Tela de Início', 'Favorito']} /> : null}
      {scene === 'safari-confirm' ? <Confirm action="Adicionar" /> : null}
      {scene === 'home' ? <HomeGrid /> : null}
      {scene === 'chrome-dots' ? <ChromeTop /> : null}
      {scene === 'chrome-menu' ? <MenuList highlight="Adicionar à tela inicial" items={['Nova guia', 'Favoritos', 'Adicionar à tela inicial', 'Compartilhar']} /> : null}
      {scene === 'confirm' ? <Confirm action="Adicionar" /> : null}
      {scene === 'samsung-menu' ? <SamsungBar /> : null}
      {scene === 'samsung-add' ? <MenuList highlight="Tela inicial" items={['Adicionar página a', 'Tela inicial', 'Favoritos']} /> : null}
    </div>
  );
}

function SafariShare() {
  return (
    <>
      <div className="phone-page">
        <img src="/book-icon.png" alt="" width={36} height={36} />
        <strong>Princípio Divino</strong>
      </div>
      <div className="phone-toolbar">
        <i>‹</i>
        <i className="hit">↑</i>
        <i>•</i>
      </div>
    </>
  );
}

function ChromeTop() {
  return (
    <>
      <div className="phone-url">principio.vercel.app <b className="hit">⋮</b></div>
      <div className="phone-page">
        <img src="/book-icon.png" alt="" width={36} height={36} />
        <strong>Princípio Divino</strong>
      </div>
    </>
  );
}

function SamsungBar() {
  return (
    <>
      <div className="phone-page">
        <img src="/book-icon.png" alt="" width={36} height={36} />
        <strong>Princípio Divino</strong>
      </div>
      <div className="phone-toolbar">
        <i>‹</i>
        <i>□</i>
        <i className="hit">≡</i>
      </div>
    </>
  );
}

function MenuList({ items, highlight }: { items: string[]; highlight: string }) {
  return (
    <div className="phone-sheet">
      {items.map((item) => <div key={item} className={item === highlight ? 'hit' : ''}>{item}</div>)}
    </div>
  );
}

function Confirm({ action }: { action: string }) {
  return (
    <div className="phone-sheet confirm">
      <img src="/book-icon.png" alt="" width={42} height={42} />
      <strong>Princípio Divino</strong>
      <small>principio.vercel.app</small>
      <div className="phone-actions"><span>Cancelar</span><span className="hit">{action}</span></div>
    </div>
  );
}

function HomeGrid() {
  return (
    <div className="phone-home">
      <div><img src="/book-icon.png" alt="" width={42} height={42} /><span>Princípio</span></div>
      <div className="ghost" /><div className="ghost" /><div className="ghost" />
    </div>
  );
}
