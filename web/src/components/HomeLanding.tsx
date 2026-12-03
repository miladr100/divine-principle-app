'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const PHRASES = ['Ouvir', 'Ler', 'Rolar', 'Destacar'];

export function HomeLanding({ quote, reflection }: { day: number; quote: string; reflection: string; sectionId?: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const total = 4;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    if (reduced || paused) return;
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % total), 5200);
    return () => window.clearTimeout(timer);
  }, [index, paused, reduced]);

  function go(next: number) {
    setIndex((next + total) % total);
  }

  return (
    <div className="home-landing">
      <section className="home-hero">
        <span className="home-orb" aria-hidden="true" />
        <span className="home-orb home-orb-b" aria-hidden="true" />
        <div className="home-hero-copy">
          <p className="home-kicker">
            <img src="/book-icon.png" alt="" width={28} height={28} />
            Princípio Divino
          </p>
          <h1>Leia, ouça e guarde o que estudar.</h1>
          <p>Crie a conta para usar o Princípio Divino com o estudo acompanhando você.</p>
          <div className="home-cta">
            <Link className="home-primary" href="/criar-conta">Criar conta</Link>
            <Link className="home-secondary" href="/entrar">Entrar</Link>
          </div>
        </div>
      </section>

      <ul className="home-words">
        {PHRASES.map((phrase) => <li key={phrase}>{phrase}</li>)}
      </ul>

      <section>
        <h2>Como funciona</h2>
        <div className="home-steps">
          <article className="home-step">
            <b>1</b>
            <h3>Crie a conta</h3>
            <p>E-mail e senha. O que você marcar deixa de ficar só neste aparelho.</p>
          </article>
          <article className="home-step">
            <b>2</b>
            <h3>Abra o texto</h3>
            <p>O índice leva ao capítulo. Dá para ouvir e deixar a página rolar.</p>
          </article>
          <article className="home-step">
            <b>3</b>
            <h3>Marque o trecho</h3>
            <p>Destaque, nota ou marcador. Na volta, a leitura abre na mesma frase.</p>
          </article>
        </div>
      </section>

      <section
        className="home-stage"
        aria-roledescription="carrossel"
        aria-label="O que dá para fazer"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') go(index + 1);
          if (event.key === 'ArrowLeft') go(index - 1);
        }}
      >
        <div className="home-viewport">
          <div className="home-track" style={{ transform: `translateX(-${index * 100}%)` }}>
            <article className="home-slide" aria-hidden={index !== 0}>
              <p className="eyebrow">Ler</p>
              <h2>O livro, capítulo por capítulo</h2>
              <p>A parte, o capítulo e a seção ficam no índice. A barra embaixo segue para o trecho seguinte.</p>
              <Link className="home-secondary" href="/criar-conta">Criar conta</Link>
            </article>
            <article className="home-slide" aria-hidden={index !== 1}>
              <p className="eyebrow">Ouvir</p>
              <h2>A frase acompanha a leitura em voz</h2>
              <p>O play ilumina o que está sendo lido. A rolagem segue no ritmo que você escolher em Ajustes.</p>
              <Link className="home-secondary" href="/criar-conta">Criar conta</Link>
            </article>
            <article className="home-slide" aria-hidden={index !== 2}>
              <p className="eyebrow">Estudar</p>
              <h2>Selecione uma frase, salve e compartilhe</h2>
              <p>Destaque, nota, marcador, cópia ou compartilhar. O estudo reunido fica na sua conta.</p>
              <Link className="home-secondary" href="/criar-conta">Criar conta</Link>
            </article>
            <article className="home-slide" aria-hidden={index !== 3}>
              <p className="eyebrow">Hoje</p>
              <p className="quote">“{quote}”</p>
              <p>{reflection}</p>
              <Link className="home-secondary" href="/criar-conta">Criar conta para ler</Link>
            </article>
          </div>
        </div>
        <div className="home-slide-nav">
          <button type="button" aria-label="Banner anterior" onClick={() => go(index - 1)}>‹</button>
          <div className="home-dots">
            {['Ler', 'Ouvir', 'Estudar', 'Hoje'].map((label, dot) => (
              <button key={label} type="button" className={dot === index ? 'on' : undefined} aria-label={label} aria-current={dot === index ? 'true' : undefined} onClick={() => go(dot)} />
            ))}
          </div>
          <button type="button" aria-label="Próximo banner" onClick={() => go(index + 1)}>›</button>
        </div>
      </section>

      <section className="home-invite">
        <h2>Crie a conta para usar o Princípio Divino.</h2>
        <p>Leva um minuto. Depois, a leitura, o áudio e as marcas acompanham a sua conta.</p>
        <Link className="home-primary" href="/criar-conta">Criar conta</Link>
      </section>
    </div>
  );
}
