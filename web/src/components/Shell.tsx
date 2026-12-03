'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isPublicPath } from '@/lib/access';
import { LibraryProvider, useLibrary } from '@/lib/library';

const LINKS = [
  { href: '/', label: 'Início', icon: <HomeIcon /> },
  { href: '/indice', label: 'Índice', icon: '☰' },
  { href: '/pesquisa', label: 'Pesquisa', icon: <SearchIcon /> },
  { href: '/estudo', label: 'Estudo', icon: '✎' },
  { href: '/ajustes', label: 'Ajustes', icon: '⚙' },
  { href: '/instalar', label: 'Instalar o site', icon: <InstallIcon /> }
];

function Menu() {
  const pathname = usePathname();
  const { doc, account } = useLibrary();
  const signedIn = Boolean(account);
  const [open, setOpen] = useState(false);
  const place = doc.lastLocation;
  const readHref = place?.sectionId ? `/ler/${place.sectionId}${place.paragraphId ? `?p=${place.paragraphId}` : ''}` : '/indice';
  const close = () => setOpen(false);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <nav className="bar-nav">
        <MenuLinks pathname={pathname} readHref={readHref} signedIn={signedIn} accountHref={account ? '/conta' : '/entrar'} accountLabel={account ? 'Conta' : 'Entrar'} />
      </nav>
      <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="side-menu" onClick={() => setOpen(true)}>
        <HamburgerIcon />
        <span className="menu-toggle-label">Menu</span>
      </button>
      <div className={open ? 'drawer-root open' : 'drawer-root'} inert={!open} aria-hidden={!open}>
        <button type="button" className="drawer-backdrop" aria-label="Fechar menu" onClick={close} />
        <nav id="side-menu" className="drawer" aria-label="Menu">
          <div className="drawer-head">
            <strong>Menu</strong>
            <button type="button" className="drawer-close" aria-label="Fechar" onClick={close}><CloseIcon /></button>
          </div>
          <MenuLinks pathname={pathname} readHref={readHref} signedIn={signedIn} accountHref={account ? '/conta' : '/entrar'} accountLabel={account ? 'Conta' : 'Entrar'} onNavigate={close} />
        </nav>
      </div>
    </>
  );
}

function MenuLinks({ pathname, readHref, signedIn, accountHref, accountLabel, onNavigate }: { pathname: string; readHref: string; signedIn: boolean; accountHref: string; accountLabel: string; onNavigate?: () => void }) {
  const accountLink = accountHref ? { href: accountHref, label: accountLabel, icon: <AccountIcon /> } : null;
  if (!signedIn) {
    return (
      <>
        <NavLink link={LINKS[0]} pathname={pathname} onNavigate={onNavigate} />
        {accountLink ? <NavLink link={accountLink} pathname={pathname} onNavigate={onNavigate} /> : null}
      </>
    );
  }
  return (
    <>
      {LINKS.slice(0, 2).map((link) => <NavLink key={link.href} link={link} pathname={pathname} onNavigate={onNavigate} />)}
      <Link href={readHref} className={pathname.startsWith('/ler') ? 'nav-read active' : 'nav-read'} aria-label="Continuar a leitura" onClick={onNavigate}>
        <ReadIcon />
        <span>Ler</span>
      </Link>
      {LINKS.slice(2).map((link) => <NavLink key={link.href} link={link} pathname={pathname} onNavigate={onNavigate} />)}
      {accountLink ? <NavLink link={accountLink} pathname={pathname} onNavigate={onNavigate} /> : null}
    </>
  );
}

function NavLink({ link, pathname, onNavigate }: { link: typeof LINKS[number]; pathname: string; onNavigate?: () => void }) {
  const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
  return (
    <Link href={link.href} className={active ? 'active' : undefined} onClick={onNavigate}>
      <span className="nav-icon" aria-hidden="true">{link.icon}</span>
      <span>{link.label}</span>
    </Link>
  );
}

function AccountIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M5 19.2c1.4-3 3.8-4.4 7-4.4s5.6 1.4 7 4.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function HamburgerIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function ReadIcon() {
  return (
    <svg className="nav-svg" width="32" height="32" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 6.4C10.1 5 8 4.4 5.4 4.4H3.8v13.4h1.8c2.3 0 4.4.6 6.4 1.8 2-1.2 4.1-1.8 6.4-1.8h1.8V4.4h-1.6C16 4.4 13.9 5 12 6.4Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 6.4v13.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg className="nav-svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 11.2 12 4l8 7.2" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.2 10.4V20h9.6v-9.6" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round" />
    </svg>
  );
}

function InstallIcon() {
  return (
    <svg className="nav-svg" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="3" width="16" height="18" rx="3" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="M12 8v6.5M9.2 12.2 12 15l2.8-2.8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg className="nav-svg" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <path d="M15.4 15.4 21 21" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { ready, account } = useLibrary();
  const open = isPublicPath(pathname);

  useEffect(() => {
    if (ready && !account && !open) window.location.replace('/entrar');
  }, [ready, account, open]);

  return (
    <div className="app">
      <header className="top">
        <Link href="/" className="brand">
          <img src="/book-icon.png" alt="" width={36} height={36} className="brand-icon" />
          <span>Princípio Divino</span>
        </Link>
        <Menu />
      </header>
      <main>{open || (ready && account) ? children : <p className="auth-wait">Carregando…</p>}</main>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <LibraryProvider>
      <Frame>{children}</Frame>
    </LibraryProvider>
  );
}
