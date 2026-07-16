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
  { id: 'batik-vitalita', title: 'BATIK Vitalit\u00e0', titleZh: '蜡生' },
  { id: 'accept-all-voices', title: 'Accept All Voices', titleZh: '包罗万语' },
];

const panelImages = ['/images/work8-1.jpg'];
const posterImages = ['/images/work8-2.jpg', '/images/work8-3.jpg', '/images/work8-4.jpg'];
const bookletImages = ['/images/work8-5.jpg', '/images/work8-6.jpg', '/images/work8-7.jpg', '/images/work8-8.jpg'];

export default function Work7Detail() {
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
            <div key={p.id} onClick={() => { if (p.id !== 'chair-of-memory') window.scrollTo(0,0); navigate(`/work/${p.id}`); }}
              style={{ fontSize: '13px', color: p.id === 'chair-of-memory' ? '#fff' : '#555', fontWeight: p.id === 'chair-of-memory' ? 500 : 400, cursor: 'pointer', transition: 'color 0.3s', lineHeight: 1.6 }}>
              {p.title}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 'auto', fontSize: '11px', color: '#c0c0c0' }}>Portfolio</div>
      </div>

      {/* CENTER: Gallery */}
      <div className="obys-col" style={{ width: '55%', padding: '32px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0 }}>

        {/* Exhibition Panel */}
        <div style={{ width: '85%', marginBottom: '8px' }}>
          <div style={{ fontSize: '10px', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '12px' }}>Exhibition Panel / 展板</div>
          <div style={{ cursor: 'pointer' }} onClick={() => setLightboxImage(panelImages[0])}>
            <img src={panelImages[0]} alt="Panel" style={{ width: '100%', height: 'auto', display: 'block' }} />
          </div>
        </div>

        {/* Poster Design */}
        <div style={{ width: '90%', marginTop: '40px' }}>
          <div style={{ fontSize: '10px', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '12px' }}>Poster Design / 海报设计</div>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {posterImages.map((src, i) => (
              <div key={i} style={{ width: i === 0 ? '100%' : 'calc(50% - 8px)', cursor: 'pointer' }} onClick={() => setLightboxImage(src)}>
                <img src={src} alt={`Poster ${i+1}`} style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
            ))}
          </div>
        </div>

        {/* Booklet Design */}
        <div style={{ width: '90%', marginTop: '40px', marginBottom: '60px' }}>
          <div style={{ fontSize: '10px', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '12px' }}>Booklet Design / 手册设计</div>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {bookletImages.map((src, i) => (
              <div key={i} style={{ width: 'calc(50% - 8px)', cursor: 'pointer' }} onClick={() => setLightboxImage(src)}>
                <img src={src} alt={`Booklet ${i+1}`} style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT */}
      <div className="obys-col" style={{ width: '27%', minWidth: '200px', padding: '32px 3vw 32px 32px', display: 'flex', flexDirection: 'column', opacity: 0, borderLeft: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '48px', fontSize: '12px' }}>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span style={{ color: '#fff', textDecoration: 'underline', textUnderlineOffset: '3px' }}>Work / 作品</span>
            <button onClick={() => navigate('/about')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'inherit', fontSize: '12px', color: '#666' }}>About / 简介</button>
          </div>
          <span style={{ color: '#666' }}>07</span>
        </div>
        <div style={{ marginBottom: '32px' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '12px' }}>Social Design / 2026</div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', fontWeight: 400, lineHeight: 1.1, letterSpacing: '-0.01em', color: '#fff', marginBottom: '8px' }}>
            Chair of Memory
          </h1>
          <div style={{ fontSize: '13px', color: '#666' }}>晒记忆的椅子</div>
        </div>
        <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#ccc', marginBottom: '32px' }}>
          Chair of Memory is a sociological fieldwork and cognitive experiment based in Nanjing's Xiaoxihu community. The work turns its gaze toward the "wild" street chairs — cobbled together from diverse materials in varied forms. These chairs serve as microcosms, reflecting grassroots folk wisdom and the texture of everyday urban life. / 基于南京小西湖社区的田野调查与认知实验，以蓝晒工艺留存街巷中"野生"椅子的记忆痕迹。
        </div>
        <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#444', marginBottom: '32px' }}>
          在媒介上，作品特意提取具有时间哲学意味的"蓝晒"工艺，将旧椅子实物曝光，留存下褪色与显影的虚影。在此，椅子成为一种"缺席的在场"——人虽不在，却刻印下生命活动的痕迹。
        </div>
        <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#ccc', marginBottom: '48px', paddingBottom: '32px', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Year / 年份</div><div style={{ marginBottom: '16px' }}>2026</div>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Category / 类别</div><div style={{ marginBottom: '16px' }}>社会设计 · 蓝晒工艺</div>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tools / 工具</div><div>蓝晒工艺, Photography, InDesign</div>
        </div>
        <div style={{ marginTop: 'auto' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>Contact / 联系</div>
          <a href="mailto:zihanliu.huhu@gmail.com" style={{ fontSize: '13px', color: '#fff', textDecoration: 'underline', textUnderlineOffset: '3px' }}>zihanliu.huhu@gmail.com</a>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxImage && (
        <div onClick={() => setLightboxImage(null)} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'zoom-out' }}>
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
      `}</style>
    </div>
  );
}
