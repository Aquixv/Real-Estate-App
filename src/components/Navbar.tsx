"use client";

import { useState, useEffect } from 'react';
import { useSession, signOut } from '@/lib/auth-client';
import { useRouter, redirect } from 'next/navigation';
import Link from 'next/link';
import styles from './navbar.module.css';
import { ChevronDown, XIcon, SunIcon, MoonIcon } from './NavIcons';

const PROPERTY_TYPES = [
  { label: 'Houses', param: 'House' },
  { label: 'Flats / Apartments', param: 'Flat+%2F+Apartment' },
  { label: 'Lands', param: 'Land' },
  { label: 'Commercial Property', param: 'Commercial' },
];
const NAV_DROPDOWNS = [
  {
    id: 'buy',
    label: 'Buy',
    items: PROPERTY_TYPES.map((t) => ({
      label: t.label,
      href: `/properties?category=For+Sale&type=${t.param}`,
    })),
    viewAll: { label: 'View all properties for sale', href: '/properties?category=For+Sale' },
  },
  {
    id: 'rent',
    label: 'Rent',
    items: PROPERTY_TYPES.map((t) => ({
      label: t.label,
      href: `/properties?category=For+Rent&type=${t.param}`,
    })),
    viewAll: { label: 'View all properties for rent', href: '/properties?category=For+Rent' },
  },
  {
    id: 'agents',
    label: 'Agents',
    items: [
      { label: 'Estate Agents', href: '/agent' },
      { label: 'Become An Agent', href: '/become-agent' },
    ],
  },
  {
    id: 'sell',
    label: 'Sell',
    items: [
      { label: 'List Property for Sale', href: '/dashboard/new' },
    ],
  },
];
type DropdownConfig = (typeof NAV_DROPDOWNS)[number];

function BrandLogo() {
  return (
    <span className={styles.logoPlaceholder}>
      <img className={styles.logo} src="/images/Logo.png" alt="Logo" />
    </span>
  );
}
function NotBrandLogo() {
  return (
    <span className={styles.logoPlaceholder}>
      <img className={styles.fakelogo} src="/images/Logo.png" alt="Logo" />
    </span>
  );
}
interface AuthControlsProps {
  userName?: string | null;
  isPending: boolean;
  isMobile?: boolean;
  onSignOut: () => void;
  onNavigate: () => void;
}

function AuthControls({
  userName,
  isPending,
  isMobile = false,
  onSignOut,
  onNavigate,
}: AuthControlsProps) {
  if (isPending) return null;

  if (userName) {
    if (isMobile) {
      return (
        <>
          <Link
          href="/dashboard"
          style={{textAlign:'center', fontSize: '0.9rem', fontWeight: 600, whiteSpace: 'nowrap', textDecoration: 'none', color: 'inherit' }}
        >
          {userName}
        </Link>
          <button onClick={onSignOut} className={styles.ctaButton} type="button">
            Sign out
          </button>
        </>
      );
    }

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Link
          href="/dashboard"
          style={{ fontSize: '0.9rem', fontWeight: 600, whiteSpace: 'nowrap', textDecoration: 'none', color: 'inherit' }}
        >
          {userName}
        </Link>
        <button onClick={onSignOut} className={styles.ctaButton} type="button">
          Sign out
        </button>
      </div>
    );
  }

  const signInLink = (
    <Link href="/sign-in" className={styles.ghostButton} onClick={onNavigate}>
      Sign in
    </Link>
  );

  const registerLink = (
    <Link href="/register" className={styles.ctaButton} onClick={onNavigate}>
      Register
    </Link>
  );

  return isMobile ? (
    <>
      {registerLink}
      {signInLink}
    </>
  ) : (
    <>
      {signInLink}
      {registerLink}
    </>
  );
}

interface NavDropdownProps {
  dropdown: DropdownConfig;
  isOpen: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}

function NavDropdown({ dropdown, isOpen, onToggle, onNavigate }: NavDropdownProps) {
  return (
    <div className={styles.dropdown}>
      <div className={styles.link} onClick={onToggle}>
        {dropdown.label} <ChevronDown isOpen={isOpen} />
      </div>
      <div className={`${styles.dropdownContent} ${isOpen ? styles.mobileOpen : ''}`}>
        {dropdown.items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={styles.dropdownItem}
            onClick={onNavigate}
          >
            {item.label}
          </Link>
        ))}
        {dropdown.viewAll && (
          <>
            <div className={styles.divider} />
            <Link
              href={dropdown.viewAll.href}
              className={styles.viewAllItem}
              onClick={onNavigate}
            >
              {dropdown.viewAll.label}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [activeMobileDropdown, setActiveMobileDropdown] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const saved = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (saved) {
      setTheme(saved);
      document.documentElement.setAttribute('data-theme', saved);
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  };

  const closeMenu = () => {
    setIsOpen(false);
    setActiveMobileDropdown(null);
  };

  const toggleMobileDropdown = (id: string) => {
    setActiveMobileDropdown((prev) => (prev === id ? null : id));
  };
// useEffect(() => {
//   document.body.style.overflow = isOpen ? "hidden" : "";
//   return () => {
//     document.body.style.overflow = "";
//   };
// }, [isOpen]);
  const handleSignOut = async () => {
    await signOut();
    closeMenu();
    router.refresh();
  };

  return (
    <header className={styles.header}>
      <nav className={styles.nav}>
        <Link href="/" className={styles.logo} onClick={closeMenu}>
          <BrandLogo />
        </Link>

        <button
          type="button"
          className={styles.mobileToggle}
          onClick={() => setIsOpen(true)}
          aria-label="Open menu"
        >
          <span className={styles.hamburger} />
        </button>

        <div
          className={`${styles.overlay} ${isOpen ? styles.overlayOpen : ''}`}
          onClick={closeMenu}
          aria-hidden="true"
        />

        <div className={`${styles.menuContainer} ${isOpen ? styles.sidebarOpen : ''}`}>
          <div className={styles.sidebarHeader}>
            <NotBrandLogo/>
            <button
              type="button"
              className={styles.closeButton}
              onClick={closeMenu}
              aria-label="Close menu"
            >
              <XIcon />
            </button>
          </div>

          <div className={styles.mobileAuthWrapper}>
            <AuthControls
              userName={session?.user?.name}
              isPending={isPending}
              isMobile
              onSignOut={handleSignOut}
              onNavigate={closeMenu}
            />
          </div>

          <div className={styles.navLinks}>
            {NAV_DROPDOWNS.map((dropdown) => (
              <NavDropdown
                key={dropdown.id}
                dropdown={dropdown}
                isOpen={activeMobileDropdown === dropdown.id}
                onToggle={() => toggleMobileDropdown(dropdown.id)}
                onNavigate={closeMenu}
              />
            ))}
          </div>

          <div className={styles.ctaWrapper}>
            <div className={styles.themeToggleWrapper}>
              <button
                type="button"
                onClick={toggleTheme}
                className={styles.themeToggle}
                aria-label="Toggle Dark Mode"
              >
                {theme === 'dark' ? <MoonIcon /> : <SunIcon />}
              </button>
            </div>

            <div className={styles.desktopAuthOnly}>
              <AuthControls
                userName={session?.user?.name}
                isPending={isPending}
                onSignOut={handleSignOut}
                onNavigate={closeMenu}
              />
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}