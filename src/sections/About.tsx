import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const items = section.querySelectorAll('.animate-in');
    const triggers: ScrollTrigger[] = [];
    items.forEach((item, i) => {
      const tl = gsap.fromTo(item, { y: 40, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: i * 0.1,
        scrollTrigger: { trigger: item, start: 'top 85%', toggleActions: 'play none none reverse' },
      });
      if (tl.scrollTrigger) triggers.push(tl.scrollTrigger);
    });
    return () => { triggers.forEach((t) => t.kill()); };
  }, []);

  return (
    <section id="about" ref={sectionRef} style={{ position: 'relative', zIndex: 10, background: '#ebebeb', padding: '8vh 3vw' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        <div className="animate-in" style={{ fontSize: '12px', color: '#a0a0a0', letterSpacing: '0.04em', marginBottom: '32px', textTransform: 'uppercase' }}>
          About / 简介
        </div>
        <p className="animate-in" style={{ fontSize: '15px', lineHeight: 1.7, color: '#000', marginBottom: '32px', maxWidth: '700px' }}>
          研究兴趣涵盖生成艺术、信息设计与交互系统的交叉地带，关注技术如何重塑视觉叙事的可能性。致力于将计算思维融入设计实践，探索算法生成与视觉传达的边界。
        </p>
        <div className="animate-in" style={{ display: 'flex', flexWrap: 'wrap', gap: '48px' }}>
          <div>
            <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '8px' }}>Research Focus</div>
            <div style={{ fontSize: '13px', lineHeight: 1.8, color: '#000' }}>
              <div>Generative Art</div>
              <div>Data Visualization</div>
              <div>Interactive Systems</div>
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '8px' }}>Location</div>
            <div style={{ fontSize: '13px', lineHeight: 1.8, color: '#000' }}>
              <div>Nanjing, China</div>
              <div style={{ color: '#a0a0a0' }}>南京艺术学院</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
