import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import gsap from 'gsap';

const allProjects = [
  { id: 'temporal-slices', title: 'Temporal Slices', titleZh: '时间切片' },
  { id: 'plant-dual-temporalities', title: 'Plant Dual Temporalities', titleZh: '植物双时序' },
  { id: 'temporal-mismatch', title: 'Temporal Mismatch', titleZh: '时间性错配' },
  { id: 'plant-temporal-trauma', title: 'Plant Temporal Trauma', titleZh: '植物时间性创伤' },
  { id: 'changjiang-seven', title: 'Changjiang Seven', titleZh: '长江七言' },
  { id: 'rhetoric-of-blank', title: 'Rhetoric of Blank', titleZh: '无画的修辞' },
  { id: 'chair-of-memory', title: 'Chair of Memory', titleZh: '晒记忆的椅子' },
  { id: 'batik-vitalita', title: 'BATIK Vitalità', titleZh: '蜡生' },
  { id: 'accept-all-voices', title: 'Accept All Voices', titleZh: '包罗万语' },
];

const images = [
  '/images/work7-1.jpg',
  '/images/work7-2.jpg',
  '/images/work7-3.jpg',
  '/images/work7-4.jpg',
  '/images/work7-5.jpg',
];

/* PixelReveal — disabled, renders plain image */
function PixelReveal({ src, className = '', style = {} }: { src: string; delay?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={className} style={{ position: 'relative', overflow: 'hidden', width: '100%', height: '100%', ...style }}>
      <img src={src} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
    </div>
  );
}

export default function Work5Detail() {
  const navigate = useNavigate();
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.fromTo('.obys-col', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, delay: 0.2 });
  }, []);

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

  return (
    <div className="work-detail-layout" style={{ display: 'flex', minHeight: '100vh', background: '#0a0a0a', color: '#fff' }}>
      {/* LEFT */}
      <div className="obys-col" style={{ width: '18%', minWidth: '160px', padding: '32px 24px', display: 'flex', flexDirection: 'column', opacity: 0, borderRight: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ marginBottom: '48px' }}>
          <button onClick={() => navigate('/')} style={{ fontSize: '13px', color: '#fff', background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'inherit' }}>&#8592; Back / 返回</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {allProjects.map((p) => (
            <div key={p.id}
              onClick={() => { if (p.id !== 'changjiang-seven') window.scrollTo(0,0); navigate(`/work/${p.id}`); }}
              style={{ fontSize: '13px', color: p.id === 'changjiang-seven' ? '#fff' : '#555', fontWeight: p.id === 'changjiang-seven' ? 500 : 400, cursor: 'pointer', transition: 'color 0.3s', lineHeight: 1.6 }}>
              {p.title}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 'auto', fontSize: '11px', color: '#333' }}>Portfolio</div>
      </div>

      {/* CENTER: Video + Gallery */}
      <div className="obys-col" style={{ width: '55%', padding: '32px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0 }}>

        {/* VIDEO */}
        <div style={{ width: '75%', position: 'relative' }}>
          <video ref={videoRef} src="/images/work6-video.mp4" muted={isMuted} loop playsInline
            onClick={() => { const v = videoRef.current; v?.paused ? v.play() : v?.pause(); }}
            style={{ width: '100%', height: 'auto', display: 'block', cursor: 'pointer' }} />
          <button
            onClick={() => setIsMuted(!isMuted)}
            style={{ position: 'absolute', bottom: '16px', right: '16px', width: '36px', height: '36px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(0,0,0,0.4)', color: '#fff', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5 }}>
            {isMuted ? '🔇' : '🔊'}
          </button>
          <div ref={scrollHintRef} style={{ position: 'absolute', bottom: '16px', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', pointerEvents: 'none' }}>
            <span style={{ fontSize: '12px', color: '#fff', letterSpacing: '0.04em', textShadow: '0 1px 4px rgba(0,0,0,0.5)', whiteSpace: 'nowrap', fontWeight: 500 }}>
              向下滑动欣赏作品 &middot; Scroll down
            </span>
            <span className="scroll-arrow" style={{ fontSize: '18px', color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>&#8595;</span>
          </div>
        </div>

        {/* Gallery */}
        {/* Row 1: Large poster + two small */}
        <div style={{ width: '90%', display: 'flex', gap: '16px', marginTop: '40px', alignItems: 'flex-start' }}>
          <div style={{ width: '58%', cursor: 'pointer' }} onClick={() => setLightboxImage(images[0])}>
            <PixelReveal src={images[0]} delay={0} style={{ width: '100%', aspectRatio: '3/4' }} />
          </div>
          <div style={{ width: '40%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ cursor: 'pointer' }} onClick={() => setLightboxImage(images[1])}>
              <PixelReveal src={images[1]} delay={150} style={{ width: '100%', aspectRatio: '4/3' }} />
            </div>
            <div style={{ padding: '16px', borderLeft: '1px solid rgba(255,255,255,0.15)' }}>
              <div style={{ fontSize: '10px', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>Dialect &bull; Sound</div>
              <div style={{ fontSize: '18px', color: '#fff', fontWeight: 300, lineHeight: 1.4 }}>七大方言</div>
            </div>
          </div>
        </div>

        {/* Row 2: Wide exhibition photo */}
        <div style={{ width: '85%', marginTop: '24px', cursor: 'pointer' }} onClick={() => setLightboxImage(images[2])}>
          <PixelReveal src={images[2]} delay={250} style={{ width: '100%', aspectRatio: '16/9' }} />
        </div>

        {/* Row 3: Two detail images */}
        <div style={{ width: '90%', display: 'flex', gap: '16px', marginTop: '24px' }}>
          <div style={{ width: '50%', cursor: 'pointer' }} onClick={() => setLightboxImage(images[3])}>
            <PixelReveal src={images[3]} delay={350} style={{ width: '100%', aspectRatio: '1/1' }} />
          </div>
          <div style={{ width: '50%', cursor: 'pointer' }} onClick={() => setLightboxImage(images[4])}>
            <PixelReveal src={images[4]} delay={450} style={{ width: '100%', aspectRatio: '1/1' }} />
          </div>
        </div>

        {/* Bottom spacer */}
        <div style={{ height: '60px' }} />
      </div>

      {/* RIGHT */}
      <div className="obys-col" style={{ width: '27%', minWidth: '200px', padding: '32px 3vw 32px 32px', display: 'flex', flexDirection: 'column', opacity: 0, borderLeft: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '48px', fontSize: '12px' }}>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span style={{ color: '#fff', textDecoration: 'underline', textUnderlineOffset: '3px' }}>Work / 作品</span>
            <button onClick={() => navigate('/about')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'inherit', fontSize: '12px', color: '#666' }}>About / 简介</button>
          </div>
          <span style={{ color: '#444' }}>07</span>
        </div>
        <div style={{ marginBottom: '32px' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '12px' }}>Kinetic Typography Poster / 2024</div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', fontWeight: 400, lineHeight: 1.1, letterSpacing: '-0.01em', color: '#fff', marginBottom: '8px' }}>
            The Seven Dialects of the Yangtze
          </h1>
          <div style={{ fontSize: '13px', color: '#888' }}>长江七言</div>
        </div>
        <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#ccc', marginBottom: '32px' }}>
          The dialectal background of the Yangtze River basin is a complex and diverse topic. Kinetic poster design uses sound rhythms to drive typographic transformations, creating interaction between sound and letterforms. The specific variations are designed according to the unique characteristics of each of the seven dialects, with original field recordings as the soundtrack. / 动态海报借助声音节奏驱动字体变化，七大方言原声录音与字体融合。
        </div>
        <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#aaa', marginBottom: '48px', paddingBottom: '32px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Year / 年份</div><div style={{ marginBottom: '16px', color: '#ddd' }}>2024</div>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Category / 类别</div><div style={{ marginBottom: '16px', color: '#ddd' }}>Kinetic Typography Poster / 动态字体海报</div>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tools / 工具</div><div style={{ marginBottom: '16px', color: '#ddd' }}>After Effects, Illustrator, TouchDesigner</div>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Awards / 获奖</div><div style={{ color: '#ddd' }}>2024 Kan Tai-Keung Design Award — National Bronze Award / 靳埭强设计奖 全国铜奖<br/>2026 Milan Design Week — National Second Prize / 米兰设计周 全国二等奖<br/>2026 Platinum Originality International Graphic Design Competition — Shortlist / 白金创意 入围奖</div>
        </div>
        <div style={{ marginTop: 'auto' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>Contact / 联系</div>
          <a href="mailto:zihanliu.huhu@gmail.com" style={{ fontSize: '13px', color: '#fff', textDecoration: 'underline', textUnderlineOffset: '3px' }}>zihanliu.huhu@gmail.com</a>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxImage && (
        <div onClick={() => setLightboxImage(null)} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'zoom-out' }}>
          <img src={lightboxImage} alt="" style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain' }} />
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .work-detail-layout { flex-direction: column !important; }
          .work-detail-layout > .obys-col:nth-child(1) { order: 3; width: 100% !important; min-width: auto !important; border-right: none !important; border-bottom: 1px solid rgba(255,255,255,0.06); padding: 24px 5vw !important; }
          .work-detail-layout > .obys-col:nth-child(2) { order: 2; width: 100% !important; padding: 24px 5vw !important; }
          .work-detail-layout > .obys-col:nth-child(3) { order: 1; width: 100% !important; min-width: auto !important; border-left: none !important; border-bottom: 1px solid rgba(255,255,255,0.1); padding: 24px 5vw !important; }
        }
        canvas { display: block; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 3vw', fontSize: '11px', color: '#555', borderTop: '1px solid rgba(255,255,255,0.06)', background: '#0a0a0a' }}>
        <span>Portfolio</span><span>All rights reserved</span>
      </div>
    </div>
  );
}
