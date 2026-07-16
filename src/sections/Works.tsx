import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import PixelImage from './PixelGallery';

gsap.registerPlugin(ScrollTrigger);

const works = [
  {
    id: 'temporal-slices', title: 'Temporal Slices', titleZh: '时间切片', year: '2025', category: '生成艺术 · 交互设计',
    description: '以树木年代学的视角，将算法噪声转化为可读取的自然档案。', image: '/images/work1-1.jpg',
  },
  {
    id: 'phantom-threads', title: 'Phantom Threads', titleZh: '幻影织体', year: '2025', category: '数据可视化',
    description: '将社交媒体的情绪波动编织成不断生长的数字织物。', image: '/images/work1-3.jpg',
  },
  {
    id: 'echo-lattice', title: 'Echo Lattice', titleZh: '回声 lattice', year: '2024', category: '装置艺术',
    description: '声音在空间中留下的物理痕迹，由发光节点共同记忆。', image: '/images/work1-5.jpg',
  },
  {
    id: 'mycelium-map', title: 'Mycelium Map', titleZh: '菌丝地图', year: '2024', category: '信息设计',
    description: '模拟真菌网络的扩散算法，重新绘制城市的食物供应链。', image: '/images/work1-7.jpg',
  },
];

/** Smooth image zoom to full-screen then navigate */
function ImageZoomTransition({ imageSrc, onComplete }: { imageSrc: string; onComplete: () => void }) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    const image = imageRef.current;
    if (!overlay || !image) return;
    const tl = gsap.timeline({ onComplete });
    tl.fromTo(image, { scale: 0.3, opacity: 0.5 }, { scale: 1, opacity: 1, duration: 0.8, ease: 'power3.inOut' });
    tl.to(overlay, { opacity: 0, duration: 0.3, ease: 'power2.in', delay: 0.1 });
    return () => { tl.kill(); };
  }, [onComplete]);

  return (
    <div ref={overlayRef} style={{ position: 'fixed', inset: 0, zIndex: 100, background: '#ebebeb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div ref={imageRef} style={{ width: '100vw', height: '100vh', backgroundImage: `url(${imageSrc})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
    </div>
  );
}

export default function Works() {
  const sectionRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const [zoomWork, setZoomWork] = useState<(typeof works)[0] | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const cards = section.querySelectorAll('.work-card');
    const triggers: ScrollTrigger[] = [];
    cards.forEach((card) => {
      const text = card.querySelector('.work-text');
      const tl = gsap.fromTo(text, { y: 40, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 85%', toggleActions: 'play none none reverse' },
      });
      if (tl.scrollTrigger) triggers.push(tl.scrollTrigger);
    });
    return () => { triggers.forEach((t) => t.kill()); };
  }, []);

  const handleZoomComplete = useCallback(() => {
    if (zoomWork) { navigate('/work/temporal-slices'); }
  }, [zoomWork, navigate]);

  return (
    <>
      <section id="works" ref={sectionRef} style={{ position: 'relative', zIndex: 10, background: '#ebebeb', padding: '10vh 3vw' }}>
        <div style={{ fontSize: '12px', color: '#a0a0a0', letterSpacing: '0.04em', marginBottom: '64px', textTransform: 'uppercase' }}>
          Selected Works / 作品
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '100px' }}>
          {works.map((work, index) => (
            <div key={work.id} className="work-card" style={{
              display: 'flex', flexDirection: index % 2 === 0 ? 'row' : 'row-reverse', gap: '40px', alignItems: 'flex-start', cursor: work.id === 'temporal-slices' ? 'pointer' : 'default',
              // Mobile: stack
              flexWrap: 'wrap',
            }}>
              <div style={{ width: '50%', minWidth: '280px', flex: '1 1 280px', aspectRatio: '16/10', position: 'relative', overflow: 'hidden' }}
                onClick={work.id === 'temporal-slices' ? () => setZoomWork(work) : undefined}>
                <PixelImage imageSrc={work.image} />
              </div>
              <div className="work-text" style={{ flex: '1 1 250px', paddingTop: '12px' }}>
                <div style={{ fontSize: '12px', color: '#a0a0a0', letterSpacing: '0.04em', marginBottom: '12px' }}>{work.year} / {work.category}</div>
                <h2 style={{ fontSize: 'clamp(1.4rem, 2.5vw, 2.2rem)', fontWeight: 400, lineHeight: 1.1, letterSpacing: '-0.015em', marginBottom: '6px', color: '#000' }}>{work.title}</h2>
                <div style={{ fontSize: '14px', color: '#a0a0a0', marginBottom: '20px' }}>{work.titleZh}</div>
                <p style={{ fontSize: '15px', lineHeight: 1.7, color: '#000', maxWidth: '400px' }}>{work.description}</p>
                {work.id === 'temporal-slices' && (
                  <div onClick={() => setZoomWork(work)} style={{ marginTop: '20px', fontSize: '12px', color: '#a0a0a0', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px' }}>&#8594;</span>
                    <span>查看交互作品 View Interactive Work</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
      {zoomWork && <ImageZoomTransition imageSrc={zoomWork.image} onComplete={handleZoomComplete} />}
    </>
  );
}
