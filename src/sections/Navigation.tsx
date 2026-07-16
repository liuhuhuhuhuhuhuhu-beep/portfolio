import { useEffect, useState } from 'react';

interface NavigationProps {
  onScrollTo: (id: string) => void;
}

export default function Navigation({ onScrollTo }: NavigationProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 100);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'hero', label: '首页 Home' },
    { id: 'about', label: '简介 About' },
    { id: 'works', label: '作品 Works' },
    { id: 'contact', label: '联系 Contact' },
  ];

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, height: '64px', zIndex: 50,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 3vw',
      background: scrolled ? 'rgba(235,235,235,0.95)' : 'transparent',
      backdropFilter: scrolled ? 'blur(12px)' : 'none',
      WebkitBackdropFilter: scrolled ? 'blur(12px)' : 'none',
      transition: 'background 0.4s ease, backdrop-filter 0.4s ease',
    }}>
      <button onClick={() => onScrollTo('hero')} style={{
        fontSize: '16px', fontWeight: 400, letterSpacing: '0.01em',
        background: 'none', border: 'none', cursor: 'pointer', color: '#000', fontFamily: 'inherit',
      }}>刘子寒</button>

      {/* Desktop nav */}
      <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }} className="desktop-nav">
        {navItems.map((item) => (
          <button key={item.id} onClick={() => onScrollTo(item.id)} className="nav-link" style={{
            fontSize: '13px', fontWeight: 400, letterSpacing: '0.02em', color: '#000',
            background: 'none', border: 'none', cursor: 'pointer', position: 'relative', padding: '4px 0', fontFamily: 'inherit',
          }}>{item.label}</button>
        ))}
      </div>

      {/* Mobile hamburger */}
      <button className="mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)} style={{
        display: 'none', background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', padding: '8px',
      }}>&#9776;</button>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div style={{
          position: 'fixed', inset: 0, top: '64px', background: 'rgba(235,235,235,0.98)',
          zIndex: 49, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '40px', gap: '24px',
        }}>
          {navItems.map((item) => (
            <button key={item.id} onClick={() => { onScrollTo(item.id); setMenuOpen(false); }} style={{
              fontSize: '18px', color: '#000', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit',
            }}>{item.label}</button>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </nav>
  );
}
