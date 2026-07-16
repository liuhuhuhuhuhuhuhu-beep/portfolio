import { useEffect, useRef, useCallback, useState } from 'react';
import { useNavigate } from 'react-router';
import { useDendroSketch } from '@/sections/DendroSketch';
import gsap from 'gsap';

function Lightbox({ src, onClose }: { src: string; onClose: () => void }) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const o = overlayRef.current, img = imgRef.current;
    if (!o || !img) return;
    gsap.fromTo(o, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' });
    gsap.fromTo(img, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out', delay: 0.1 });
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  return (
    <div ref={overlayRef} onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'zoom-out', opacity: 0 }}>
      <img ref={imgRef} src={src} alt="" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain', opacity: 0 }} />
      <div style={{ position: 'absolute', top: '24px', right: '24px', color: '#fff', fontSize: '14px', letterSpacing: '0.04em' }}>ESC Close</div>
    </div>
  );
}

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

const archiveImages = Array.from({ length: 10 }, (_, i) => `/images/work1-${i + 1}.jpg`);

interface DendroConfig {
  bandWidth: number;
  waveIntensity: number;
  numLines: number;
  strokeWeight: number;
}

function CanvasMode({ onBack }: { onBack: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const configRef = useRef<DendroConfig>({ bandWidth: 100, waveIntensity: 0.5, numLines: 30, strokeWeight: 1.2 });
  const { start, stop, handleMouseDown, handleContextMenu } = useDendroSketch(canvasRef, configRef);
  useEffect(() => { start(); return () => stop(); }, [start, stop]);

  const handleSliderChange = useCallback((key: keyof DendroConfig, value: number) => {
    if (configRef.current) configRef.current[key] = value;
  }, []);

  const sliders = [
    { label: 'Trunk Radius', labelZh: '树干半径', min: 60, max: 150, step: 1, key: 'bandWidth' as const, value: 100 },
    { label: 'Environmental Stress', labelZh: '环境压力', min: 0, max: 1, step: 0.01, key: 'waveIntensity' as const, value: 0.5 },
    { label: 'Ring Count', labelZh: '年轮数量', min: 5, max: 100, step: 1, key: 'numLines' as const, value: 30 },
    { label: 'Precipitation', labelZh: '降水', min: 0.5, max: 5, step: 0.1, key: 'strokeWeight' as const, value: 1.2 },
  ];

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', background: '#ebebeb' }}>
      <div style={{ width: '70%', height: '100%', position: 'relative' }}>
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block', cursor: 'crosshair' }}
          onMouseDown={handleMouseDown} onContextMenu={handleContextMenu} />
      </div>
      <div style={{ width: '30%', height: '100%', overflowY: 'auto', background: '#ebebeb', borderLeft: '1px solid rgba(0,0,0,0.12)', padding: '32px 24px', display: 'flex', flexDirection: 'column' }}>
        <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#a0a0a0', background: 'none', border: 'none', cursor: 'pointer', marginBottom: '24px', padding: 0, fontFamily: 'inherit' }}>
          <span>&#8592;</span> Back / 返回
        </button>
        <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '16px' }}>Parameters / 参数</div>
        {sliders.map((s) => (
          <div key={s.key} style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '11px' }}>
              <span style={{ color: '#000' }}>{s.label} <span style={{ color: '#a0a0a0' }}>&#183; {s.labelZh}</span></span>
              <span style={{ color: '#a0a0a0', fontFamily: 'monospace', fontSize: '10px' }}>{s.value.toFixed(s.key === 'strokeWeight' ? 1 : 0)}</span>
            </div>
            <input type="range" min={s.min} max={s.max} step={s.step} defaultValue={s.value}
              onChange={(e) => handleSliderChange(s.key, parseFloat(e.target.value))}
              style={{ width: '100%', height: '2px', WebkitAppearance: 'none', appearance: 'none', background: 'rgba(0,0,0,0.12)', outline: 'none', cursor: 'pointer' }} />
          </div>
        ))}
        <div style={{ marginTop: '32px', fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '12px' }}>Controls / 操控</div>
        <div style={{ fontSize: '12px', lineHeight: 2, color: '#000', fontFamily: 'monospace' }}>
          <div>[&#8593;&#8595;&#8592;&#8594;] 延伸脉络 Grow</div>
          <div>[Left Click] 植入新标本 New Specimen</div>
          <div>[Right Click] 灾害鉴定 Annotate</div>
          <div>[Space] RWI 提取 Sample</div>
        </div>
        <style>{`
          input[type="range"]::-webkit-slider-thumb { -webkit-appearance:none; width:12px; height:12px; border-radius:50%; background:#000; cursor:pointer; }
          input[type="range"]::-moz-range-thumb { width:12px; height:12px; border-radius:50%; background:#000; cursor:pointer; border:none; }
        `}</style>
      </div>
    </div>
  );
}

export default function ProjectDetail() {
  const navigate = useNavigate();
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [showCanvas, setShowCanvas] = useState(false);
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

  if (showCanvas) return <CanvasMode onBack={() => setShowCanvas(false)} />;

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
              <div key={p.id} onClick={() => { if (p.id !== 'temporal-slices') { navigate(`/work/${p.id}`); window.scrollTo(0,0); } }}
                style={{ fontSize: '13px', color: p.id === 'temporal-slices' ? '#000' : '#c0c0c0', fontWeight: p.id === 'temporal-slices' ? 500 : 400, cursor: 'pointer', transition: 'color 0.3s', lineHeight: 1.6 }}>
                {p.title}
              </div>
            ))}
          </div>
        </div>

        {/* CENTER: Video + Gallery */}
        <div className="obys-col" style={{ width: '55%', padding: '32px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', opacity: 0 }}>
          {/* VIDEO */}
          <div style={{ width: '75%', position: 'relative' }}>
            <video ref={videoRef} src="/images/work-video.mp4" muted loop playsInline
              onClick={() => { const v = videoRef.current; v?.paused ? v.play() : v?.pause(); }}
              style={{ width: '100%', height: 'auto', display: 'block', cursor: 'pointer' }} />
            {/* Scroll hint */}
            <div ref={scrollHintRef} style={{ position: 'absolute', bottom: '16px', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', pointerEvents: 'none' }}>
              <span style={{ fontSize: '12px', color: '#fff', letterSpacing: '0.04em', textShadow: '0 1px 4px rgba(0,0,0,0.5)', whiteSpace: 'nowrap', fontWeight: 500 }}>
                向下滑动，体验交互 &#183; Scroll down to interact
              </span>
              <span className="scroll-arrow" style={{ fontSize: '18px', color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>&#8595;</span>
            </div>
          </div>

          {/* Gallery */}
          {archiveImages.slice(0, 2).map((src, i) => (
            <div key={i} style={{ width: i === 0 ? '65%' : '70%', position: 'relative', overflow: 'hidden', cursor: 'pointer' }} onClick={() => setLightboxImage(src)}>
              <img src={src} alt={`Archive ${i + 1}`} style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>
          ))}

          {/* Circle mask */}
          <div style={{ width: '55%', maxWidth: '350px', aspectRatio: '1 / 1', borderRadius: '50%', overflow: 'hidden', position: 'relative', margin: '20px 0' }}>
            <img src="/images/work1-4.jpg" alt="Circle" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '45%', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
              <img src="/images/work1-1.jpg" alt="Inner" style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>
          </div>

          {archiveImages.slice(4, 7).map((src, i) => (
            <div key={i + 4} style={{ width: i === 1 ? '70%' : '55%', alignSelf: i % 2 === 0 ? 'flex-start' : 'flex-end', paddingLeft: i % 2 === 0 ? '5%' : 0, paddingRight: i % 2 === 0 ? 0 : '5%', position: 'relative', overflow: 'hidden', cursor: 'pointer' }} onClick={() => setLightboxImage(src)}>
              <img src={src} alt={`Archive ${i + 5}`} style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>
          ))}

          {/* Enter interactive */}
          <div style={{ width: '75%', marginTop: '24px', position: 'relative', cursor: 'pointer' }} onClick={() => setShowCanvas(true)}>
            <img src="/images/work1-10.jpg" alt="Preview" style={{ width: '100%', height: 'auto', display: 'block' }} />
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)' }}>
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
            <span style={{ color: '#a0a0a0' }}>01</span>
          </div>
          <div style={{ marginBottom: '32px' }}>
            <div style={{ fontSize: '12px', color: '#a0a0a0', marginBottom: '12px' }}>Generative Art &#183; Interactive Design / 2025</div>
            <h1 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', fontWeight: 400, lineHeight: 1.1, letterSpacing: '-0.01em', color: '#000', marginBottom: '8px' }}>Temporal Slices</h1>
            <div style={{ fontSize: '13px', color: '#a0a0a0' }}>时间切片</div>
          </div>
          <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#000', marginBottom: '32px' }}>
            Examining generative art from a dendrochronological perspective — every interaction is a virtual geological exploration where algorithmic noise becomes readable climate memory and line density becomes the narrative of tree-ring growth. / 以树木年代学的视角审视生成艺术，每一次交互都是虚拟的地质勘探。
          </div>
          <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#000', marginBottom: '48px', paddingBottom: '32px', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
            <div style={{ marginBottom: '8px', fontSize: '11px', color: '#a0a0a0', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Year / 年份</div><div style={{ marginBottom: '16px' }}>2025</div>
            <div style={{ marginBottom: '8px', fontSize: '11px', color: '#a0a0a0', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tools / 工具</div><div>Processing, Canvas 2D</div>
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
      {lightboxImage && <Lightbox src={lightboxImage} onClose={() => setLightboxImage(null)} />}
      <style>{`@media (max-width: 768px) { .project-detail-layout { flex-direction: column !important; } .obys-col { width: 100% !important; min-width: auto !important; border-right: none !important; border-bottom: 1px solid rgba(0,0,0,0.06); padding: 24px 5vw !important; } }`}</style>
    </>
  );
}
