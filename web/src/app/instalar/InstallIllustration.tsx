import styles from './install-illustration.module.css';

export type InstallScene = 'safari-share' | 'safari-add' | 'safari-confirm' | 'home' | 'android-menu' | 'android-add' | 'confirm';

const DOMAIN = 'principio-divino.vercel.app';
const LABEL: Record<InstallScene, string> = {
  'safari-share': 'Toque em Compartilhar',
  'safari-add': 'Escolha Adicionar à Tela de Início',
  'safari-confirm': 'Confirme no canto superior',
  home: 'Abra pelo ícone Princípio',
  'android-menu': 'Toque nos três pontos',
  'android-add': 'Escolha Adicionar à tela inicial',
  confirm: 'Confirme em Adicionar'
};

const ICONS = {
  back: 'm14 6-6 6 6 6',
  forward: 'm10 6 6 6-6 6',
  share: 'M12 16V3m-4 4 4-4 4 4m0 4h3v10H5V11h3',
  more: 'M12 5h.01M12 12h.01M12 19h.01',
  tabs: 'M8 5h12v12H8zM4 9v12h12',
  plus: 'M12 8v8m-4-4h8M5 5h14v14H5z',
  copy: 'M8 8h12v12H8zM4 16V4h12',
  star: 'm12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z',
  check: 'm6 12 4 4 8-8'
};

function Icon({ name }: { name: keyof typeof ICONS }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === 'more' ? 3.5 : 1.8} strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[name]} /></svg>;
}

function SiteIcon() {
  return <img className={styles.siteIcon} src="/book-icon.png" alt="" width={40} height={40} />;
}

function SitePreview() {
  return (
    <div className={styles.site}>
      <div><SiteIcon /><b>Princípio Divino</b></div>
      <i /><i /><i />
    </div>
  );
}

export function InstallIllustration({ scene, platform }: { scene: InstallScene; platform: 'iphone' | 'android' }) {
  const ios = platform === 'iphone';
  const browser = ios ? 'Safari' : 'Chrome';
  const menu = scene === 'safari-add' || scene === 'android-add';
  const confirmation = scene === 'safari-confirm' || scene === 'confirm';
  const home = scene === 'home';
  const browserView = !home && !confirmation;

  return (
    <div className={styles.stage} aria-hidden="true">
      <div className={styles.device} data-platform={platform}>
        <div className={styles.screen} data-home={home}>
          <div className={styles.status}><b>9:41</b><span>▴▴ ◒ ▰</span></div>
          {browserView && (
            <div className={styles.browser} data-safari={ios}>
              <div className={styles.toolbar}>
                <span className={styles.address}>{DOMAIN}</span>
                {!ios && <span className={scene === 'android-menu' ? styles.target : undefined}><Icon name="more" /></span>}
              </div>
              <SitePreview />
              {ios && <div className={styles.safariTools}><Icon name="back" /><Icon name="forward" /><span className={scene === 'safari-share' ? styles.target : undefined}><Icon name="share" /></span><Icon name="tabs" /></div>}
            </div>
          )}
          {menu && (
            <div className={ios ? styles.sheet : styles.chromeMenu}>
              <b className={styles.menuTitle}>{ios ? 'Compartilhar' : 'Menu do Chrome'}</b>
              <div className={styles.menuRow}><Icon name={ios ? 'copy' : 'star'} />{ios ? 'Copiar' : 'Favoritos'}</div>
              <div className={`${styles.menuRow} ${styles.target}`}><Icon name="plus" />{ios ? 'Adicionar à Tela de Início' : 'Adicionar à tela inicial'}</div>
              <div className={styles.menuRow}><Icon name={ios ? 'star' : 'share'} />{ios ? 'Adicionar aos Favoritos' : 'Compartilhar'}</div>
            </div>
          )}
          {confirmation && (
            <div className={ios ? styles.confirmIos : styles.confirmAndroid}>
              {ios && <div className={styles.actions}><span>Cancelar</span><span className={styles.target}>Adicionar</span></div>}
              <b>Adicionar à tela inicial</b>
              <div className={styles.siteIdentity}><SiteIcon /><div><strong>Princípio Divino</strong><small>{DOMAIN}</small></div></div>
              {!ios && <div className={styles.actions}><span>Cancelar</span><span className={styles.target}>Adicionar</span></div>}
            </div>
          )}
          {home && (
            <div className={styles.homeGrid}>
              <div className={styles.shortcut}><span className={styles.target}><SiteIcon /></span><b>Princípio</b></div>
              {Array.from({ length: 5 }, (_, i) => <span className={styles.placeholder} key={i} />)}
            </div>
          )}
          <div className={styles.gesture} />
        </div>
      </div>
      <div className={styles.caption}><Icon name="check" /><span>{home ? 'Tela inicial' : browser} <b>·</b> {LABEL[scene]}</span></div>
    </div>
  );
}
