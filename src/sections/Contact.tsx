import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const items = section.querySelectorAll('.contact-animate');
    const triggers: ScrollTrigger[] = [];
    items.forEach((item, i) => {
      const tl = gsap.fromTo(item, { y: 30, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: i * 0.1,
        scrollTrigger: { trigger: section, start: 'top 70%', toggleActions: 'play none none reverse' },
      });
      if (tl.scrollTrigger) triggers.push(tl.scrollTrigger);
    });
    return () => { triggers.forEach((t) => t.kill()); };
  }, []);

  return (
    <section id="contact" ref={sectionRef} style={{ position: 'relative', zIndex: 10, background: '#1a1a1a', minHeight: '50vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '12vh 3vw' }}>
      <div style={{ maxWidth: '600px' }}>
        <div className="contact-animate" style={{ fontSize: '12px', color: '#a0a0a0', letterSpacing: '0.04em', marginBottom: '28px', textTransform: 'uppercase' }}>Contact / 联系</div>
        <h2 className="contact-animate" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 400, lineHeight: 1.1, letterSpacing: '-0.015em', color: '#ffffff', marginBottom: '28px' }}>期待与你交流</h2>
        <a href="mailto:3258000593@qq.com" className="contact-animate" style={{ fontSize: '15px', color: '#a0a0a0', textDecoration: 'none', transition: 'color 0.3s', display: 'inline-block' }}
          onMouseEnter={(e) => { (e.target as HTMLElement).style.color = '#ffffff'; }}
          onMouseLeave={(e) => { (e.target as HTMLElement).style.color = '#a0a0a0'; }}>3258000593@qq.com</a>
      </div>
      <div className="contact-animate" style={{ position: 'absolute', bottom: '24px', right: '3vw', fontSize: '11px', color: '#606060', letterSpacing: '0.04em' }}>Based in Nanjing, China</div>
    </section>
  );
}
