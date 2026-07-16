import { useEffect, useState } from 'react';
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
  '/images/work6-1.jpg', '/images/work6-2.jpg', '/images/work6-3.jpg',
  '/images/work6-4.jpg', '/images/work6-5.jpg', '/images/work6-6.jpg',
  '/images/work6-7.jpg', '/images/work6-8.jpg', '/images/work6-9.jpg',
];

/* PixelReveal — disabled, renders plain image */
function PixelReveal({ src, className = '', style = {} }: { src: string; delay?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={className} style={{ position: 'relative', overflow: 'hidden', width: '100%', height: '100%', ...style }}>
      <img src={src} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
    </div>
  );
}

export default function Work8Detail() {
  const navigate = useNavigate();
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  useEffect(() => {
    gsap.fromTo('.obys-col', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, delay: 0.2 });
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
              onClick={() => { if (p.id !== 'batik-vitalita') window.scrollTo(0,0); navigate(`/work/${p.id}`); }}
              style={{ fontSize: '13px', color: p.id === 'batik-vitalita' ? '#fff' : '#555', fontWeight: p.id === 'batik-vitalita' ? 500 : 400, cursor: 'pointer', transition: 'color 0.3s', lineHeight: 1.6 }}>
              {p.title}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 'auto', fontSize: '11px', color: '#333' }}>Portfolio</div>
      </div>

      {/* CENTER: Gallery */}
      <div className="obys-col" style={{ width: '55%', padding: '32px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0 }}>

        <div style={{ width: '80%', cursor: 'pointer' }} onClick={() => setLightboxImage(images[0])}>
          <PixelReveal src={images[0]} delay={0} style={{ width: '100%', aspectRatio: '3/4' }} />
        </div>

        <div style={{ width: '90%', display: 'flex', gap: '16px', marginTop: '40px', alignItems: 'flex-start' }}>
          <div style={{ width: '50%', cursor: 'pointer' }} onClick={() => setLightboxImage(images[1])}>
            <PixelReveal src={images[1]} delay={100} style={{ width: '100%', aspectRatio: '1/1' }} />
          </div>
          <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ cursor: 'pointer' }} onClick={() => setLightboxImage(images[2])}>
              <PixelReveal src={images[2]} delay={200} style={{ width: '100%', aspectRatio: '1/1' }} />
            </div>
            <div style={{ padding: '16px', borderLeft: '1px solid rgba(255,255,255,0.15)' }}>
              <div style={{ fontSize: '10px', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>Batik &bull; Tradition</div>
              <div style={{ fontSize: '18px', color: '#fff', fontWeight: 300, lineHeight: 1.4 }}>蜡染新生</div>
            </div>
          </div>
        </div>

        <div style={{ width: '85%', marginTop: '24px', cursor: 'pointer' }} onClick={() => setLightboxImage(images[3])}>
          <PixelReveal src={images[3]} delay={300} style={{ width: '100%', aspectRatio: '16/9' }} />
        </div>

        <div style={{ width: '90%', display: 'flex', gap: '16px', marginTop: '24px' }}>
          <div style={{ width: '33%', cursor: 'pointer' }} onClick={() => setLightboxImage(images[4])}>
            <PixelReveal src={images[4]} delay={400} style={{ width: '100%', aspectRatio: '3/4' }} />
          </div>
          <div style={{ width: '33%', cursor: 'pointer' }} onClick={() => setLightboxImage(images[5])}>
            <PixelReveal src={images[5]} delay={500} style={{ width: '100%', aspectRatio: '3/4' }} />
          </div>
          <div style={{ width: '34%', cursor: 'pointer' }} onClick={() => setLightboxImage(images[6])}>
            <PixelReveal src={images[6]} delay={600} style={{ width: '100%', aspectRatio: '3/4' }} />
          </div>
        </div>

        <div style={{ width: '90%', display: 'flex', gap: '16px', marginTop: '24px', alignItems: 'flex-start' }}>
          <div style={{ width: '55%', cursor: 'pointer' }} onClick={() => setLightboxImage(images[7])}>
            <PixelReveal src={images[7]} delay={700} style={{ width: '100%', aspectRatio: '4/3' }} />
          </div>
          <div style={{ width: '45%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: '10px', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>Packaging Design</div>
              <div style={{ fontSize: '16px', color: '#ccc', fontWeight: 300, lineHeight: 1.5 }}>以非遗蜡染为魂，现代包装为形</div>
            </div>
            <div style={{ cursor: 'pointer' }} onClick={() => setLightboxImage(images[8])}>
              <PixelReveal src={images[8]} delay={800} style={{ width: '100%', aspectRatio: '1/1' }} />
            </div>
          </div>
        </div>

        <div style={{ width: '60%', marginTop: '40px', marginBottom: '16px' }}>
          <div style={{ fontSize: '10px', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '12px' }}>Awards / 获奖</div>
          <img src="/images/work6-ktk.gif" alt="KTK Award" style={{ width: '100%', display: 'block', border: '1px solid rgba(255,255,255,0.08)' }} />
        </div>

        {/* work6-extra removed */}
      </div>

      {/* RIGHT */}
      <div className="obys-col" style={{ width: '27%', minWidth: '200px', padding: '32px 3vw 32px 32px', display: 'flex', flexDirection: 'column', opacity: 0, borderLeft: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '48px', fontSize: '12px' }}>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span style={{ color: '#fff', textDecoration: 'underline', textUnderlineOffset: '3px' }}>Work / 作品</span>
            <button onClick={() => navigate('/about')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'inherit', fontSize: '12px', color: '#666' }}>About / 简介</button>
          </div>
          <span style={{ color: '#444' }}>08</span>
        </div>
        <div style={{ marginBottom: '32px' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '12px' }}>Packaging Design / 2024</div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', fontWeight: 400, lineHeight: 1.1, letterSpacing: '-0.01em', color: '#fff', marginBottom: '8px' }}>
            BATIK Vitalit&agrave;
          </h1>
          <div style={{ fontSize: '13px', color: '#888' }}>蜡生</div>
        </div>
        <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#ccc', marginBottom: '32px' }}>
          Rooted in Guizhou's intangible batik heritage, fused with modern packaging design language to create culturally resonant coffee packaging. The interwoven blue-and-white batik patterns convey the warmth of handcraft, while the clean modern layout reflects the brand's international vision. / 以贵州非遗蜡染为灵魂，融合现代包装设计语言，打造兼具文化底蕴与当代审美的咖啡包装设计。
        </div>
        <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#aaa', marginBottom: '48px', paddingBottom: '32px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Year / 年份</div><div style={{ marginBottom: '16px', color: '#ddd' }}>2024</div>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Category / 类别</div><div style={{ marginBottom: '16px', color: '#ddd' }}>包装设计</div>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tools / 工具</div><div style={{ marginBottom: '16px', color: '#ddd' }}>Illustrator, Photoshop</div>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Awards / 获奖</div><div style={{ color: '#ddd' }}>2025 Hiiibrand Awards — Shortlist</div>
        </div>
        <div style={{ marginTop: '24px' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>Contact / 联系</div>
          <a href="mailto:zihanliu.huhu@gmail.com" style={{ fontSize: '13px', color: '#fff', textDecoration: 'underline', textUnderlineOffset: '3px' }}>zihanliu.huhu@gmail.com</a>
        </div>
      </div>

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
