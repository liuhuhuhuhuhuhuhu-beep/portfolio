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
  { id: 'batik-vitalita', title: 'BATIK Vitalit\u00e0', titleZh: '蜡生' },
  { id: 'accept-all-voices', title: 'Accept All Voices', titleZh: '包罗万语' },
];

const panelImages = [
  '/images/work9-panel1.jpg',
  '/images/work9-panel2.jpg',
  '/images/work9-panel3.jpg',
];

const posterImages = [
  '/images/work9-poster1.jpg',
  '/images/work9-poster2.jpg',
  '/images/work9-poster3.jpg',
  '/images/work9-poster4.jpg',
];

const productImages = [
  '/images/work9-iphone.jpg',
  '/images/work9-totebag.jpg',
  '/images/work9-detail1.jpg',
  '/images/work9-detail2.jpg',
];

/* PixelReveal \u2014 disabled, renders plain image */
function PixelReveal({ src, className = '', style = {} }: { src: string; delay?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={className} style={{ position: 'relative', overflow: 'hidden', width: '100%', height: '100%', ...style }}>
      <img src={src} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
    </div>
  );
}

export default function Work9Detail() {
  const navigate = useNavigate();
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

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
      entries.forEach((e) => {
        if (e.isIntersecting) { v.play().catch(() => {}); } else { v.pause(); }
      });
    }, { threshold: 0.3 });
    obs.observe(v);
    return () => obs.disconnect();
  }, []);

  return (
    <div className="work-detail-layout" style={{ display: 'flex', minHeight: '100vh', background: '#0a0a0a', color: '#fff' }}>
      {/* LEFT */}
      <div className="obys-col" style={{ width: '18%', minWidth: '160px', padding: '32px 24px', display: 'flex', flexDirection: 'column', opacity: 0, borderRight: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ marginBottom: '48px' }}>
          <button onClick={() => navigate('/')} style={{ fontSize: '13px', color: '#fff', background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'inherit' }}>&#8592; Back / &#36820;&#22238;</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {allProjects.map((p) => (
            <div key={p.id} onClick={() => { if (p.id !== 'accept-all-voices') window.scrollTo(0,0); navigate(`/work/${p.id}`); }}
              style={{ fontSize: '13px', color: p.id === 'accept-all-voices' ? '#fff' : '#555', fontWeight: p.id === 'accept-all-voices' ? 500 : 400, cursor: 'pointer', transition: 'color 0.3s', lineHeight: 1.6 }}>
              {p.title}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 'auto', fontSize: '11px', color: '#333' }}>Portfolio</div>
      </div>

      {/* CENTER: Video + Three Sections with editorial layout */}
      <div className="obys-col" style={{ width: '55%', padding: '32px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0 }}>

        {/* VIDEO */}
        <div style={{ width: '75%', position: 'relative' }}>
          <video ref={videoRef} src="/images/work9-video.mp4" muted={isMuted} loop playsInline
            onClick={() => { const v = videoRef.current; v?.paused ? v.play() : v?.pause(); }}
            style={{ width: '100%', height: 'auto', display: 'block', cursor: 'pointer' }} />
          <button
            onClick={() => setIsMuted(!isMuted)}
            style={{ position: 'absolute', bottom: '16px', right: '16px', width: '36px', height: '36px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(0,0,0,0.4)', color: '#fff', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5 }}
          >
            {isMuted ? '&#128263;' : '&#128266;'}
          </button>
          <div ref={scrollHintRef} style={{ position: 'absolute', bottom: '16px', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', pointerEvents: 'none' }}>
            <span style={{ fontSize: '12px', color: '#fff', letterSpacing: '0.04em', textShadow: '0 1px 4px rgba(0,0,0,0.5)', whiteSpace: 'nowrap', fontWeight: 500 }}>
              &#21521;&#19979;&#28369;&#21160;&#27427;&#36175;&#20316;&#21697; &#183; Scroll down
            </span>
            <span className="scroll-arrow" style={{ fontSize: '18px', color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>&#8595;</span>
          </div>
        </div>

        {/* ============ SECTION 1: PANEL DESIGN / &#23637;&#26495;&#35774;&#35745; ============ */}
        <div style={{ width: '85%', marginTop: '56px', marginBottom: '8px' }}>
          <div style={{ fontSize: '10px', color: '#666', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '4px' }}>01 / Panel Design</div>
          <h2 style={{ fontSize: '22px', fontWeight: 300, color: '#fff', letterSpacing: '-0.01em' }}>&#23637;&#26495;&#35774;&#35745;</h2>
        </div>

        {/* Panel row 1: large left panel + smaller right panel with label */}
        <div style={{ width: '90%', display: 'flex', gap: '16px', marginTop: '24px', alignItems: 'flex-start' }}>
          <div style={{ width: '62%', cursor: 'pointer' }} onClick={() => setLightboxImage(panelImages[0])}>
            <PixelReveal src={panelImages[0]} delay={0} style={{ width: '100%', aspectRatio: '3/4' }} />
          </div>
          <div style={{ width: '36%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ cursor: 'pointer' }} onClick={() => setLightboxImage(panelImages[1])}>
              <PixelReveal src={panelImages[1]} delay={100} style={{ width: '100%', aspectRatio: '1/1' }} />
            </div>
            <div style={{ padding: '16px', borderLeft: '1px solid rgba(255,255,255,0.15)' }}>
              <div style={{ fontSize: '10px', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>Exhibition &bull; Display</div>
              <div style={{ fontSize: '16px', color: '#fff', fontWeight: 300, lineHeight: 1.4 }}>&#23637;&#35272;&#19982;&#21576;&#29616;</div>
            </div>
          </div>
        </div>

        {/* Panel row 2: full width facade image */}
        <div style={{ width: '85%', marginTop: '24px', cursor: 'pointer' }} onClick={() => setLightboxImage('/images/work9-facade.jpg')}>
          <PixelReveal src='/images/work9-facade.jpg' delay={200} style={{ width: '100%', aspectRatio: '16/9' }} />
        </div>

        {/* Panel row 3: third panel portrait + text block */}
        <div style={{ width: '90%', display: 'flex', gap: '16px', marginTop: '24px', alignItems: 'flex-start' }}>
          <div style={{ width: '45%', cursor: 'pointer' }} onClick={() => setLightboxImage(panelImages[2])}>
            <PixelReveal src={panelImages[2]} delay={300} style={{ width: '100%', aspectRatio: '3/4' }} />
          </div>
          <div style={{ width: '55%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: '10px', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>Brand Language</div>
              <div style={{ fontSize: '16px', color: '#ccc', fontWeight: 300, lineHeight: 1.5 }}>From Fractal Graphics to Exhibition Panels, Each Language Has a Unique Visual Expression / 从分形图形到展板，每一种语言都有独特的视觉表达</div>
            </div>
          </div>
        </div>

        {/* ============ SECTION 2: POSTER DESIGN / &#28023;&#25253;&#35774;&#35745; ============ */}
        <div style={{ width: '85%', marginTop: '64px', marginBottom: '8px' }}>
          <div style={{ fontSize: '10px', color: '#666', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '4px' }}>02 / Poster Design</div>
          <h2 style={{ fontSize: '22px', fontWeight: 300, color: '#fff', letterSpacing: '-0.01em' }}>&#28023;&#25253;&#35774;&#35745;</h2>
        </div>

        {/* Poster row 1: banner wide */}
        <div style={{ width: '85%', marginTop: '24px', cursor: 'pointer' }} onClick={() => setLightboxImage('/images/work9-banner.jpg')}>
          <PixelReveal src='/images/work9-banner.jpg' delay={400} style={{ width: '100%', aspectRatio: '21/9' }} />
        </div>

        {/* Poster row 2: two posters asymmetric (large + small) */}
        <div style={{ width: '90%', display: 'flex', gap: '16px', marginTop: '32px', alignItems: 'flex-start' }}>
          <div style={{ width: '58%', cursor: 'pointer' }} onClick={() => setLightboxImage(posterImages[0])}>
            <PixelReveal src={posterImages[0]} delay={500} style={{ width: '100%', aspectRatio: '2/3' }} />
          </div>
          <div style={{ width: '40%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ cursor: 'pointer' }} onClick={() => setLightboxImage(posterImages[1])}>
              <PixelReveal src={posterImages[1]} delay={600} style={{ width: '100%', aspectRatio: '3/4' }} />
            </div>
            <div style={{ padding: '16px', borderLeft: '1px solid rgba(255,255,255,0.15)' }}>
              <div style={{ fontSize: '10px', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>Diversity &bull; Voices</div>
              <div style={{ fontSize: '16px', color: '#fff', fontWeight: 300, lineHeight: 1.4 }}>Diversity of Voices / 多元之声</div>
            </div>
          </div>
        </div>

        {/* Poster row 3: two posters side by side with circle overlay effect */}
        <div style={{ width: '90%', position: 'relative', height: '55vh', marginTop: '32px' }}>
          <div style={{ position: 'absolute', left: '0', top: '0', width: '48%', cursor: 'pointer', zIndex: 2 }} onClick={() => setLightboxImage(posterImages[2])}>
            <PixelReveal src={posterImages[2]} delay={700} style={{ width: '100%', height: '48vh' }} />
          </div>
          <div style={{ position: 'absolute', right: '5%', top: '10%', width: '42%', cursor: 'pointer', zIndex: 3 }} onClick={() => setLightboxImage(posterImages[3])}>
            <PixelReveal src={posterImages[3]} delay={800} style={{ width: '100%', height: '38vh' }} />
          </div>
          <div style={{ position: 'absolute', left: '38%', bottom: '2%', width: '22%', aspectRatio: '1/1', borderRadius: '50%', overflow: 'hidden', cursor: 'pointer', zIndex: 4, boxShadow: '0 0 40px rgba(255,255,255,0.08)' }} onClick={() => setLightboxImage('/images/work9-banner.jpg')}>
            <PixelReveal src='/images/work9-banner.jpg' delay={900} style={{ width: '100%', height: '100%' }} />
          </div>
        </div>

        {/* ============ SECTION 3: CREATIVE PRODUCTS / &#25991;&#21019;&#35774;&#35745; ============ */}
        <div style={{ width: '85%', marginTop: '64px', marginBottom: '8px' }}>
          <div style={{ fontSize: '10px', color: '#666', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '4px' }}>03 / Creative Products</div>
          <h2 style={{ fontSize: '22px', fontWeight: 300, color: '#fff', letterSpacing: '-0.01em' }}>&#25991;&#21019;&#35774;&#35745;</h2>
        </div>

        {/* Products row 1: large totebag + iPhone beside */}
        <div style={{ width: '90%', display: 'flex', gap: '16px', marginTop: '24px', alignItems: 'flex-start' }}>
          <div style={{ width: '55%', cursor: 'pointer' }} onClick={() => setLightboxImage(productImages[1])}>
            <PixelReveal src={productImages[1]} delay={1000} style={{ width: '100%', aspectRatio: '1/1' }} />
          </div>
          <div style={{ width: '43%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ cursor: 'pointer' }} onClick={() => setLightboxImage(productImages[0])}>
              <PixelReveal src={productImages[0]} delay={1100} style={{ width: '100%', aspectRatio: '3/4' }} />
            </div>
            <div style={{ padding: '16px', borderLeft: '1px solid rgba(255,255,255,0.15)' }}>
              <div style={{ fontSize: '10px', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>Products &bull; Life</div>
              <div style={{ fontSize: '16px', color: '#fff', fontWeight: 300, lineHeight: 1.4 }}>Design in Everyday Life / 生活中的设计</div>
            </div>
          </div>
        </div>

        {/* Products row 2: detail images - one large + one small */}
        <div style={{ width: '85%', display: 'flex', gap: '16px', marginTop: '24px', alignItems: 'flex-start' }}>
          <div style={{ width: '60%', cursor: 'pointer' }} onClick={() => setLightboxImage(productImages[2])}>
            <PixelReveal src={productImages[2]} delay={1200} style={{ width: '100%', aspectRatio: '4/3' }} />
          </div>
          <div style={{ width: '38%', marginTop: '40px', cursor: 'pointer' }} onClick={() => setLightboxImage(productImages[3])}>
            <PixelReveal src={productImages[3]} delay={1300} style={{ width: '100%', aspectRatio: '1/1' }} />
          </div>
        </div>

        {/* Final large closing image */}
        <div style={{ width: '80%', marginTop: '32px', marginBottom: '60px', cursor: 'pointer' }} onClick={() => setLightboxImage('/images/work9-facade.jpg')}>
          <PixelReveal src='/images/work9-facade.jpg' delay={1400} style={{ width: '100%', aspectRatio: '16/9' }} />
        </div>

      </div>

      {/* RIGHT */}
      <div className="obys-col" style={{ width: '27%', minWidth: '200px', padding: '32px 3vw 32px 32px', display: 'flex', flexDirection: 'column', opacity: 0, borderLeft: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '48px', fontSize: '12px' }}>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span style={{ color: '#fff', textDecoration: 'underline', textUnderlineOffset: '3px' }}>Work / &#20316;&#21697;</span>
            <button onClick={() => navigate('/about')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'inherit', fontSize: '12px', color: '#666' }}>About / &#31616;&#20171;</button>
          </div>
          <span style={{ color: '#444' }}>09</span>
        </div>
        <div style={{ marginBottom: '32px' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '12px' }}>Brand Design / 2025</div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', fontWeight: 400, lineHeight: 1.1, letterSpacing: '-0.01em', color: '#fff', marginBottom: '8px' }}>
            Accept All Voices
          </h1>
          <div style={{ fontSize: '13px', color: '#888' }}>&#21253;&#32599;&#19975;&#35821;</div>
        </div>
        <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#ccc', marginBottom: '32px' }}>
          In the wave of globalization, linguistic diversity is not only a cultural phenomenon but also a social resource. Accept All Voices derives fractal forms from a single graphic, representing the rich cultural history each language carries, the crystallization of human wisdom. It also strives to function as a social brand design, hoping to draw focused attention and reflection on issues such as racial discrimination and cultural preservation. / 在全球化的浪潮中，语言的多样性是一种文化现象和社会资源，致力于引起人们对种族歧视和文化保护的关注。
        </div>
        <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#aaa', marginBottom: '48px', paddingBottom: '32px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Year / &#24180;&#20221;</div><div style={{ marginBottom: '16px', color: '#ddd' }}>2025</div>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Category / &#31867;&#21035;</div><div style={{ marginBottom: '16px', color: '#ddd' }}>Brand Design &#183; Poster Design &#183; Creative Products / 品牌设计 &#183; 海报设计 &#183; 文创设计</div>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tools / &#24037;&#20855;</div><div style={{ marginBottom: '16px', color: '#ddd' }}>Illustrator, Photoshop, After Effects, Blender</div>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Scope / &#33539;&#22260;</div><div style={{ color: '#ddd' }}>Panel Design &#183; Poster Design &#183; Creative Products &#183; Visual Identity / 展板设计 &#183; 海报设计 &#183; 文创产品 &#183; 视觉形象</div>
        </div>
        <div style={{ marginTop: 'auto' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>Contact / &#32852;&#31995;</div>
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
