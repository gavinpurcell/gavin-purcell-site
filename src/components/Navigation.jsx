import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navigation.css';

const navLinks = [
  { href: '/about', label: 'About' },
  { href: '/work', label: 'Work' },
  { href: '/speaking', label: 'Speaking' },
  { href: '/#aifh', label: 'AI For Humans' },
  { href: '/blog', label: 'Writing' },
  { href: '/contact', label: 'Get in touch', cta: true },
];

export default function Navigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [overHero, setOverHero] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const menuButton = useRef(null);
  const isHomePage = location.pathname === '/';

  // Over the blue hero the nav is white type on nothing; past it, blue on paper.
  useEffect(() => {
    if (!isHomePage) return undefined;
    // The hero can run taller than the viewport on short phones, so measure it.
    const onScroll = () => {
      const heroH = document.querySelector('.hero')?.offsetHeight || window.innerHeight;
      setOverHero(window.scrollY < heroH - 80);
      // The hero can be taller than a phone screen; once it moves, the bar needs
      // its own ink or the hero's type scrolls straight through the logo.
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHomePage]);

  const followLink = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setMobileMenuOpen(false);
    // ScrollToTop handles route changes. Selecting the current link again
    // should also bring its destination back into view.
    const { pathname, hash } = event.currentTarget;
    if (location.pathname !== pathname || location.hash !== hash) return;
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo({ top: 0 });
  };

  const renderLink = (link, className) => (
    <Link
      key={link.href}
      to={link.href}
      onClick={followLink}
      aria-current={location.pathname === link.href ? 'page' : undefined}
      className={className}
    >
      {link.label}
    </Link>
  );

  const onBlue = isHomePage && overHero && !mobileMenuOpen;

  return (
    <nav
      aria-label="Main"
      className={`nav ${onBlue ? 'nav-on-blue' : 'nav-on-paper'} ${onBlue && scrolled ? 'nav-solid' : ''} ${mobileMenuOpen ? 'nav-open' : ''}`}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && mobileMenuOpen) {
          setMobileMenuOpen(false);
          menuButton.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMobileMenuOpen(false);
      }}
    >
      <div className="nav-container">
        <Link to="/" onClick={followLink} className="nav-logo">
          Gavin Purcell
        </Link>

        <div className="nav-links nav-links-desktop">
          {navLinks.map((link) => renderLink(link, `nav-link ${link.cta ? 'nav-link-cta' : ''}`))}
        </div>

        <button
          ref={menuButton}
          type="button"
          className="nav-toggle"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-expanded={mobileMenuOpen}
          aria-controls={mobileMenuOpen ? 'mobile-menu' : undefined}
        >
          {mobileMenuOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="nav-mobile" id="mobile-menu">
          {navLinks.map((link) => renderLink(link, 'nav-mobile-link'))}
        </div>
      )}
    </nav>
  );
}
