'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  const { doc } = useLibrary();
  const place = doc.lastLocation;
  const readHref = place?.sectionId ? `/ler/${place.sectionId}${place.paragraphId ? `?p=${place.paragraphId}` : ''}` : '/indice';
  return (
    <nav>
      {LINKS.slice(0, 2).map((link) => <NavLink key={link.href} link={link} pathname={pathname} />)}
      <Link href={readHref} className={pathname.startsWith('/ler') ? 'nav-read active' : 'nav-read'} aria-label="Continuar a leitura">
        <ReadIcon />
        <span>Ler</span>
      </Link>
      {LINKS.slice(2).map((link) => <NavLink key={link.href} link={link} pathname={pathname} />)}
    </nav>
  );
}

function NavLink({ link, pathname }: { link: typeof LINKS[number]; pathname: string }) {
  const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
  return (
    <Link href={link.href} className={active ? 'active' : undefined}>
      <span className="nav-icon" aria-hidden="true">{link.icon}</span>
      <span>{link.label}</span>
    </Link>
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

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <LibraryProvider>
      <div className="app">
        <header className="top">
          <Link href="/" className="brand">
            <img src="/book-icon.png" alt="" width={36} height={36} className="brand-icon" />
            <span>Princípio Divino</span>
          </Link>
          <Menu />
        </header>
        <main>{children}</main>
      </div>
    </LibraryProvider>
  );
}
