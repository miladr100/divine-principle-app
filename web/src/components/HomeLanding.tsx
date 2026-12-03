'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';

const FEATURES = [
  { title: 'Ler', text: 'Parte, capítulo e seção no índice. A barra embaixo leva ao trecho seguinte.', icon: <BookIcon /> },
  { title: 'Ouvir', text: 'O play lê em voz alta e ilumina a frase que está sendo lida.', icon: <PlayIcon /> },
  { title: 'Rolar', text: 'A página desce sozinha, no ritmo que você escolher em Ajustes.', icon: <ScrollIcon /> },
  { title: 'Destacar', text: 'Selecione uma frase para destacar, anotar, salvar e compartilhar.', icon: <MarkIcon /> }
];

const STEPS = [
  { title: 'Crie a conta', text: 'Nome, e-mail e senha. Leva um minuto.' },
  { title: 'Abra o texto', text: 'Escolha a seção no índice ou continue de onde parou.' },
  { title: 'Guarde o estudo', text: 'Destaques, notas e marcadores ficam na sua conta.' }
];

export function HomeLanding({ quote, reflection }: { day: number; quote: string; reflection: string; sectionId?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const items = root.current?.querySelectorAll<HTMLElement>('[data-reveal]');
    if (!items?.length) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing" ref={root}>
      <section className="landing-hero">
        <div className="landing-glow" aria-hidden="true" />
        <div className="landing-copy">
          <p className="landing-kicker">
            <img src="/book-icon.png" alt="" width={26} height={26} />
            Princípio Divino
          </p>
          <h1>Leia, ouça e <em>estude</em> o Princípio Divino.</h1>
          <p className="landing-lede">O livro inteiro, com leitura em voz, rolagem automática e o seu estudo guardado na conta.</p>
          <div className="landing-cta">
            <Link className="landing-btn primary" href="/criar-conta">Criar conta</Link>
            <Link className="landing-btn ghost" href="/entrar">Já tenho conta</Link>
          </div>
          <ul className="landing-perks">
            <li>Celular e computador</li>
            <li>Continua de onde parou</li>
            <li>Instale o site na tela inicial</li>
          </ul>
        </div>

        <div className="landing-preview" aria-hidden="true">
          <div className="preview-card">
            <p className="preview-eyebrow">Capítulo 1 · O Princípio da Criação</p>
            <p className="preview-title">A Ação de Dar e Receber</p>
            <p className="preview-line speaking">Por meio da ação da Energia Primária Universal, os elementos sujeito e objeto de cada ser formam uma base comum e entram em interação.</p>
            <p className="preview-line">Analisemos, em detalhes, <mark>Deus e Sua Criação</mark> em termos da Energia Primária Universal e da ação de dar e receber.</p>
            <div className="preview-bar">
              <span className="preview-key">‹</span>
              <span className="preview-key play"><PlayIcon /></span>
              <span className="preview-name">Rolar</span>
              <span className="preview-key">›</span>
            </div>
          </div>
          <span className="preview-chip chip-a"><PlayIcon /> Ouvindo</span>
          <span className="preview-chip chip-b"><MarkIcon /> Destaque salvo</span>
        </div>
      </section>

      <section className="landing-section">
        <header className="landing-head" data-reveal>
          <p className="eyebrow">O que você encontra</p>
          <h2>Tudo para ler com calma e estudar a fundo</h2>
        </header>
        <div className="landing-features">
          {FEATURES.map((feature, index) => (
            <article key={feature.title} className="landing-feature" data-reveal style={{ transitionDelay: `${index * 70}ms` }}>
              <span className="landing-icon">{feature.icon}</span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section">
        <header className="landing-head" data-reveal>
          <p className="eyebrow">Como começar</p>
          <h2>Três passos</h2>
        </header>
        <ol className="landing-steps">
          {STEPS.map((step, index) => (
            <li key={step.title} data-reveal style={{ transitionDelay: `${index * 90}ms` }}>
              <b>{index + 1}</b>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="landing-quote" data-reveal>
        <p className="eyebrow">Frase de hoje</p>
        <blockquote>“{quote}”</blockquote>
        <p>{reflection}</p>
      </section>

      <section className="landing-final" data-reveal>
        <h2>Comece o seu estudo hoje.</h2>
        <p>Crie a conta e a leitura, o áudio e as marcas passam a acompanhar você.</p>
        <div className="landing-cta">
          <Link className="landing-btn primary" href="/criar-conta">Criar conta</Link>
          <Link className="landing-btn ghost" href="/entrar">Entrar</Link>
        </div>
      </section>
    </div>
  );
}

function BookIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" />
      <path d="M12 6.5v13" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}

function ScrollIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="3" width="12" height="18" rx="6" />
      <path d="M12 7v4" />
      <path d="m9 15 3 3 3-3" />
    </svg>
  );
}

function MarkIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m14.5 4.5 5 5L10 19H5v-5l9.5-9.5Z" />
      <path d="M4 22h16" />
    </svg>
  );
}
