import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import DualEcoCanvas from '@/sections/DualEcoCanvas';
import gsap from 'gsap';

const allProjects = [
  { id: 'temporal-slices', title: 'Temporal Slices', titleZh: '时间切片' },
  { id: 'plant-dual-temporalities', title: 'Plant Dual Temporalities', titleZh: '植物双时序' },
  { id: 'temporal-mismatch', title: 'Temporal Mismatch', titleZh: '时间性错配' },
  { id: 'plant-temporal-trauma', title: 'Plant Temporal Trauma', titleZh: '植物时间性创伤' },
  { id: 'changjiang-seven', title: 'Changjiang Seven', titleZh: '长江七言' },
  { id: 'rhetoric-of-blank', title: 'Rhetoric of Blank', titleZh: '无画的修辞' },
  { id: 'chair-of-memory', title: 'Chair of Memory', titleZh: '晒记忆的椅子' },
  { id: 'batik-vitalita', title: 'BATIK Vitalit\u00e0', titleZh: '蜡生' },
  { id: 'accept-all-voices', title: 'Accept All Voices', titleZh: '包罗万语' },
];

export default function Work2Detail() {
  const navigate = useNavigate();
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [showCanvas, setShowCanvas] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const cols = document.querySelectorAll('.obys-col');
    gsap.fromTo(cols, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, delay: 0.2 });
  }, [showCanvas]);

  useEffect(() => {
    const arrow = scrollHintRef.current?.querySelector('.scroll-arrow');
    if (arrow) gsap.to(arrow, { y: 8, duration: 1, ease: 'power1.inOut', repeat: -1, yoyo: true });
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); });
    }, { threshold: 0.3 });
    obs.observe(v);
    return () => obs.disconnect();
  }, []);

  if (showCanvas) return <DualEcoCanvas onBack={() => setShowCanvas(false)} />;

  return (
    <>
      <div style={{ display: 'flex', minHeight: '100vh', background: '#ebebeb' }} className="project-detail-layout">
        {/* LEFT */}
        <div className="obys-col" style={{ width: '18%', minWidth: '160px', padding: '32px 24px', display: 'flex', flexDirection: 'column', opacity: 0, borderRight: '1px solid rgba(0,0,0,0.06)' }}>
          <div style={{ marginBottom: '48px' }}>
            <button onClick={() => navigate('/')} style={{ fontSize: '13px', color: '#000', background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'inherit' }}>&#8592; Back / 返回</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {allProjects.map((p) => (
              <div key={p.id} onClick={() => { if (p.id !== 'plant-dual-temporalities') window.scrollTo(0,0); navigate(`/work/${p.id}`); }}
                style={{ fontSize: '13px', color: p.id === 'plant-dual-temporalities' ? '#000' : '#c0c0c0', fontWeight: p.id === 'plant-dual-temporalities' ? 500 : 400, cursor: 'pointer', transition: 'color 0.3s', lineHeight: 1.6 }}>
                {p.title}
              </div>
            ))}
          </div>
        </div>

        {/* CENTER: Video + Gallery + Exhibition panels */}
        <div className="obys-col" style={{ width: '55%', padding: '32px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0 }}>
          {/* VIDEO */}
          <div style={{ width: '75%', position: 'relative' }}>
            <video ref={videoRef} src="/images/work2d-video.mp4" muted={isMuted} loop playsInline
              onClick={() => { const v = videoRef.current; v?.paused ? v.play() : v?.pause(); }}
              style={{ width: '100%', height: 'auto', display: 'block', cursor: 'pointer' }} />
            <button
              onClick={() => setIsMuted(!isMuted)}
              style={{ position: 'absolute', bottom: '16px', right: '16px', width: '36px', height: '36px', borderRadius: '50%', border: '1px solid rgba(0,0,0,0.2)', background: 'rgba(255,255,255,0.7)', color: '#000', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5 }}>
              {isMuted ? '🔇' : '🔊'}
            </button>
            <div ref={scrollHintRef} style={{ position: 'absolute', bottom: '16px', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', pointerEvents: 'none' }}>
              <span style={{ fontSize: '12px', color: '#fff', letterSpacing: '0.04em', textShadow: '0 1px 4px rgba(0,0,0,0.5)', whiteSpace: 'nowrap', fontWeight: 500 }}>
                向下滑动，体验交互 &#183; Scroll down to interact
              </span>
              <span className="scroll-arrow" style={{ fontSize: '18px', color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>&#8595;</span>
            </div>
          </div>

          {/* Exhibition Panels - 3 panels */}
          <div style={{ width: '90%', marginTop: '40px' }}>
            <div style={{ fontSize: '10px', color: '#a0a0a0', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '12px' }}>Exhibition Panels / 展板</div>
            <div style={{ cursor: 'pointer' }} onClick={() => setLightboxImage('/images/work2d-1.jpg')}>
              <img src="/images/work2d-1.jpg" alt="Panel 1" style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>
          </div>
          <div style={{ width: '90%', display: 'flex', gap: '16px', marginTop: '16px' }}>
            <div style={{ width: '50%', cursor: 'pointer' }} onClick={() => setLightboxImage('/images/work2d-2.jpg')}>
              <img src="/images/work2d-2.jpg" alt="Panel 2" style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>
            <div style={{ width: '50%', cursor: 'pointer' }} onClick={() => setLightboxImage('/images/work2d-3.jpg')}>
              <img src="/images/work2d-3.jpg" alt="Panel 3" style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>
          </div>

          {/* Original Gallery */}
          <div style={{ width: '100%', position: 'relative', height: '85vh', marginTop: '40px' }}>
            <div style={{ position: 'absolute', left: '3%', top: '0', width: '52%', cursor: 'pointer', zIndex: 2 }}
              onClick={() => setLightboxImage('/images/work2-1.png')}>
              <img src="/images/work2-1.png" alt="Work 2-1" style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>
            <div style={{ position: 'absolute', right: '5%', top: '8%', width: '42%', cursor: 'pointer', zIndex: 3 }}
              onClick={() => setLightboxImage('/images/work2-2.png')}>
              <img src="/images/work2-2.png" alt="Work 2-2" style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>
            <div style={{ position: 'absolute', right: '15%', top: '25%', width: '18%', aspectRatio: '1/1', borderRadius: '50%', overflow: 'hidden', zIndex: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}
              onClick={() => setLightboxImage('/images/work2-3.png')}>
              <img src="/images/work2-3.png" alt="Work 2-3" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </div>
            <div style={{ position: 'absolute', left: '8%', bottom: '5%', width: '22%', aspectRatio: '1/1', overflow: 'hidden', zIndex: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.12)' }}
              onClick={() => setLightboxImage('/images/work2-4.png')}>
              <img src="/images/work2-4.png" alt="Work 2-4" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </div>
          </div>

          <div style={{ width: '80%', marginTop: '32px', cursor: 'pointer' }}
            onClick={() => setLightboxImage('/images/work2-3.png')}>
            <img src="/images/work2-3.png" alt="Work 2-3 wide" style={{ width: '100%', height: 'auto', display: 'block' }} />
          </div>

          <div style={{ display: 'flex', width: '90%', gap: '16px', marginTop: '24px', justifyContent: 'center' }}>
            <div style={{ width: '48%', cursor: 'pointer' }} onClick={() => setLightboxImage('/images/work2-4.png')}>
              <img src="/images/work2-4.png" alt="Work 2-4" style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>
            <div style={{ width: '48%', cursor: 'pointer' }} onClick={() => setLightboxImage('/images/work2-5.png')}>
              <img src="/images/work2-5.png" alt="Work 2-5" style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>
          </div>

          <div style={{ width: '65%', marginTop: '24px', cursor: 'pointer' }} onClick={() => setLightboxImage('/images/work2-6.png')}>
            <img src="/images/work2-6.png" alt="Work 2-6" style={{ width: '100%', height: 'auto', display: 'block' }} />
          </div>

          <div style={{ width: '75%', marginTop: '40px', position: 'relative', cursor: 'pointer' }} onClick={() => setShowCanvas(true)}>
            <img src="/images/work2-enter.png" alt="Enter Interactive" style={{ width: '100%', height: 'auto', display: 'block' }} />
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.25)' }}>
              <span style={{ color: '#fff', fontSize: '14px', letterSpacing: '0.04em' }}>&#9654; Enter Interactive / 进入交互</span>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="obys-col" style={{ width: '27%', minWidth: '200px', padding: '32px 3vw 32px 32px', display: 'flex', flexDirection: 'column', opacity: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '48px', fontSize: '12px' }}>
            <div style={{ display: 'flex', gap: '16px' }}>
              <span style={{ color: '#000', textDecoration: 'underline', textUnderlineOffset: '3px' }}>Work / 作品</span>
              <button onClick={() => navigate('/about')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'inherit', fontSize: '12px', color: '#a0a0a0' }}>About / 简介</button>
            </div>
            <span style={{ color: '#a0a0a0' }}>02</span>
          </div>
          <div style={{ marginBottom: '32px' }}>
            <div style={{ fontSize: '12px', color: '#a0a0a0', marginBottom: '12px' }}>Generative Art &#183; Data Visualization / 2026</div>
            <h1 style={{ fontSize: 'clamp(1.2rem, 2vw, 1.6rem)', fontWeight: 400, lineHeight: 1.1, letterSpacing: '-0.01em', color: '#000', marginBottom: '6px' }}>
              Plant Dual Temporalities
            </h1>
            <div style={{ fontSize: '13px', color: '#a0a0a0' }}>植物双时序</div>
          </div>
          <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#000', marginBottom: '32px' }}>
            In the Anthropocene context, plant growth is no longer merely a passive response to sunlight and rain, but a survival archive negotiating urban space, human intervention, and even noise pollution. / 在人类世的语境下，植物的生长是对城市物理空间、人为干预甚至噪音污染进行博弈的生存档案。
          </div>
          <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#000', marginBottom: '48px', paddingBottom: '32px', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
            <div style={{ marginBottom: '8px', fontSize: '11px', color: '#a0a0a0', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Year / 年份</div><div style={{ marginBottom: '16px' }}>2026</div>
            <div style={{ marginBottom: '8px', fontSize: '11px', color: '#a0a0a0', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tools / 工具</div><div>Processing, Canvas 2D, Web Audio</div>
          </div>
          <div style={{ marginTop: 'auto' }}>
            <div style={{ fontSize: '12px', color: '#a0a0a0', marginBottom: '8px' }}>Contact / 联系</div>
            <a href="mailto:zihanliu.huhu@gmail.com" style={{ fontSize: '13px', color: '#000', textDecoration: 'underline', textUnderlineOffset: '3px' }}>zihanliu.huhu@gmail.com</a>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 3vw', fontSize: '11px', color: '#a0a0a0', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
        <span>Portfolio</span><span>All rights reserved</span>
      </div>
      {lightboxImage && (
        <div onClick={() => setLightboxImage(null)} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'zoom-out' }}>
          <img src={lightboxImage} alt="" style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain' }} />
        </div>
      )}
      <style>{`@media (max-width: 768px) { .project-detail-layout { flex-direction: column !important; } .obys-col { width: 100% !important; min-width: auto !important; border-right: none !important; border-bottom: 1px solid rgba(0,0,0,0.06); padding: 24px 5vw !important; } }`}</style>
    </>
  );
}
