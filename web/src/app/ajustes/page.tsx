'use client';

import { useLibrary } from '@/lib/library';
import { Appearance, ReadingDepth, ScrollAtEnd } from '@/lib/public';

const APPEARANCES: { key: Appearance; label: string }[] = [
  { key: 'light', label: 'Claro' },
  { key: 'blue', label: 'Azul' },
  { key: 'dark', label: 'Escuro' }
];

const DEPTHS: { key: ReadingDepth; label: string; hint: string; colors: string[] }[] = [
  { key: 'red', label: 'Somente vermelho', hint: 'O essencial', colors: ['#ff6b6b'] },
  { key: 'blue', label: 'Vermelho e azul', hint: 'Mais contexto', colors: ['#ff6b6b', '#48b7ff'] },
  { key: 'yellow', label: 'Até o amarelo', hint: 'Quase o texto todo', colors: ['#ff6b6b', '#48b7ff', '#e5c84a'] },
  { key: 'full', label: 'Texto integral', hint: 'Todas as cores', colors: ['#ff6b6b', '#48b7ff', '#e5c84a', '#f4f4f4'] }
];

const RATES = [0.75, 1, 1.25, 1.5, 2];

export default function SettingsPage() {
  const { doc, setSettings } = useLibrary();
  const settings = doc.settings;
  const changeSpeed = (delta: number) => {
    const next = Math.round(Math.min(3, Math.max(0.25, settings.scrollSpeed + delta)) * 100) / 100;
    setSettings({ scrollSpeed: next });
  };

  return (
    <div className="settings">
      <header>
        <h1>Ajustes</h1>
        <p className="muted">A aparência, a leitura, o áudio e a rolagem deste navegador.</p>
      </header>

      <section className="panel">
        <h2>Aparência</h2>
        <div className="segment" role="radiogroup" aria-label="Aparência">
          {APPEARANCES.map((item) => (
            <button key={item.key} type="button" role="radio" aria-checked={settings.appearance === item.key} className={settings.appearance === item.key ? 'on' : ''} onClick={() => setSettings({ appearance: item.key })}>
              <AppearanceMark tone={item.key} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Leitura</h2>
        <div className="switch-row">
          <div>
            <strong>Cores originais</strong>
            <span>Mantém o vermelho, o azul e o amarelo do livro.</span>
          </div>
          <button type="button" className={settings.showEditorialColors ? 'switch on' : 'switch'} role="switch" aria-checked={settings.showEditorialColors} aria-label="Mostrar cores originais" onClick={() => setSettings({ showEditorialColors: !settings.showEditorialColors })} />
        </div>
        <div className="choices" role="radiogroup" aria-label="Profundidade da leitura">
          {DEPTHS.map((item) => (
            <button key={item.key} type="button" role="radio" aria-checked={settings.readingDepth === item.key} className={settings.readingDepth === item.key ? 'choice on' : 'choice'} onClick={() => setSettings({ readingDepth: item.key })}>
              <span className="dots" aria-hidden="true">{item.colors.map((color) => <i key={color} style={{ background: color }} />)}</span>
              <span className="choice-copy">
                <strong>{item.label}</strong>
                <span>{item.hint}</span>
              </span>
              <span className="tick" aria-hidden="true" />
            </button>
          ))}
        </div>
        <div className="meter">
          <button type="button" aria-label="Diminuir a fonte" onClick={() => setSettings({ fontSize: Math.max(14, settings.fontSize - 1) })}>A−</button>
          <p className="sample" style={{ fontSize: settings.fontSize }}>A leitura acompanha este tamanho.</p>
          <button type="button" aria-label="Aumentar a fonte" onClick={() => setSettings({ fontSize: Math.min(30, settings.fontSize + 1) })}>A+</button>
        </div>
      </section>

      <section className="panel">
        <h2>Áudio</h2>
        <div className="switch-row">
          <div>
            <strong>Continuar a seção</strong>
            <span>Ao terminar o trecho, segue para o próximo.</span>
          </div>
          <button type="button" className={settings.autoContinueSection ? 'switch on' : 'switch'} role="switch" aria-checked={settings.autoContinueSection} aria-label="Continuar para a próxima seção" onClick={() => setSettings({ autoContinueSection: !settings.autoContinueSection })} />
        </div>
        <div className="segment rates" role="radiogroup" aria-label="Velocidade da voz">
          {RATES.map((rate) => (
            <button key={rate} type="button" role="radio" aria-checked={settings.speechRate === rate} className={settings.speechRate === rate ? 'on' : ''} onClick={() => setSettings({ speechRate: rate })}>{rate}x</button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Rolagem</h2>
        <div className="meter">
          <button type="button" aria-label="Diminuir a rolagem" onClick={() => changeSpeed(-0.25)}>−</button>
          <p className="sample speed">{settings.scrollSpeed.toFixed(2)}x</p>
          <button type="button" aria-label="Aumentar a rolagem" onClick={() => changeSpeed(0.25)}>+</button>
        </div>
        <div className="segment" role="radiogroup" aria-label="No fim da página">
          {([
            ['stop', 'Parar no fim'],
            ['next', 'Próxima página']
          ] as [ScrollAtEnd, string][]).map(([key, label]) => (
            <button key={key} type="button" role="radio" aria-checked={settings.scrollAtEnd === key} className={settings.scrollAtEnd === key ? 'on' : ''} onClick={() => setSettings({ scrollAtEnd: key })}>{label}</button>
          ))}
        </div>
      </section>
    </div>
  );
}

function AppearanceMark({ tone }: { tone: Appearance }) {
  if (tone === 'light') {
    return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor" /><path d="M12 2.5v2.2M12 19.3v2.2M4.8 4.8l1.6 1.6M17.6 17.6l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.8 19.2l1.6-1.6M17.6 6.4l1.6-1.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;
  }
  if (tone === 'dark') {
    return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 3.2a8.2 8.2 0 1 0 5.3 12.6A8.4 8.4 0 0 1 15.5 3.2Z" fill="currentColor" /></svg>;
  }
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2c2.8 3.2 4.2 6 4.2 8.8a4.2 4.2 0 0 1-8.4 0c0-2.8 1.4-5.6 4.2-8.8Z" fill="currentColor" /></svg>;
}
