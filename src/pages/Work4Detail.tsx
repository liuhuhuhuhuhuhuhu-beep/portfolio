import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import DevBlockCanvas from '@/sections/DevBlockCanvas';
import PhenoDisorderCanvas from '@/sections/PhenoDisorderCanvas';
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

type SubWork = 'dev-block' | 'pheno-disorder';

const workAImages = ['/images/work4a-1.png', '/images/work4a-2.png', '/images/work4a-3.png', '/images/work4a-4.png', '/images/work4a-5.png', '/images/work4a-6.png', '/images/work4a-7.png', '/images/work4a-8.png', '/images/work4a-9.png', '/images/work4a-10.png'];
const workBImages = ['/images/work4b-1.png', '/images/work4b-2.png', '/images/work4b-3.png', '/images/work4b-4.png', '/images/work4b-5.png', '/images/work4b-6.png', '/images/work4b-7.png', '/images/work4b-8.png', '/images/work4b-9.png', '/images/work4b-10.png', '/images/work4b-11.png'];

export default function Work4Detail() {
  const navigate = useNavigate();
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [activeSubWork, setActiveSubWork] = useState<SubWork>('dev-block');
  const [showCanvas, setShowCanvas] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cols = document.querySelectorAll('.obys-col');
    gsap.fromTo(cols, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, delay: 0.2 });
  }, [activeSubWork, showCanvas]);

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
  }, [activeSubWork]);

  if (showCanvas) {
    if (activeSubWork === 'dev-block') return <DevBlockCanvas onBack={() => setShowCanvas(false)} />;
    return <PhenoDisorderCanvas onBack={() => setShowCanvas(false)} />;
  }

  const currentImages = activeSubWork === 'dev-block' ? workAImages : workBImages;
  const currentVideo = activeSubWork === 'dev-block' ? '/images/work4a-video.mp4' : '/images/work4b-video.mp4';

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
              <div key={p.id} onClick={() => { if (p.id !== 'plant-temporal-trauma') { navigate(`/work/${p.id}`); window.scrollTo(0,0); } }}
                style={{ fontSize: '13px', color: p.id === 'plant-temporal-trauma' ? '#000' : '#c0c0c0', fontWeight: p.id === 'intervention' ? 500 : 400, cursor: 'pointer', transition: 'color 0.3s', lineHeight: 1.6 }}>
                {p.title}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 'auto', fontSize: '11px', color: '#c0c0c0' }}>Portfolio</div>
        </div>

        {/* CENTER: Tab bar on top + Video + Layered Gallery */}
        <div className="obys-col" style={{ width: '55%', padding: '32px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0 }}>

          {/* Tab bar — at the top of center, horizontal like Work3 */}
          <div style={{ width: '75%', display: 'flex', marginBottom: '24px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
            <button onClick={() => setActiveSubWork('dev-block')} style={{ flex: 1, padding: '12px 16px', fontSize: '13px', background: activeSubWork === 'dev-block' ? '#000' : 'transparent', color: activeSubWork === 'dev-block' ? '#fff' : '#888', border: 'none', borderBottom: activeSubWork === 'dev-block' ? '2px solid #000' : '2px solid transparent', cursor: 'pointer', transition: 'all 0.3s', fontFamily: 'inherit' }}>
              Developmental Temporal Blockage / 发育时序性阻断
            </button>
            <button onClick={() => setActiveSubWork('pheno-disorder')} style={{ flex: 1, padding: '12px 16px', fontSize: '13px', background: activeSubWork === 'pheno-disorder' ? '#000' : 'transparent', color: activeSubWork === 'pheno-disorder' ? '#fff' : '#888', border: 'none', borderBottom: activeSubWork === 'pheno-disorder' ? '2px solid #000' : '2px solid transparent', cursor: 'pointer', transition: 'all 0.3s', fontFamily: 'inherit' }}>
              Phenological Disorder / 物候失序
            </button>
          </div>

          {/* VIDEO */}
          <div style={{ width: '75%', position: 'relative', marginBottom: '32px' }}>
            <video ref={videoRef} key={currentVideo} src={currentVideo} muted loop playsInline
              onClick={() => { const v = videoRef.current; v?.paused ? v.play() : v?.pause(); }}
              style={{ width: '100%', height: 'auto', display: 'block', cursor: 'pointer' }} />
            <div ref={scrollHintRef} style={{ position: 'absolute', bottom: '16px', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', pointerEvents: 'none' }}>
              <span style={{ fontSize: '12px', color: '#fff', letterSpacing: '0.04em', textShadow: '0 1px 4px rgba(0,0,0,0.5)', whiteSpace: 'nowrap', fontWeight: 500 }}>
                向下滑动，体验交互 &#183; Scroll down to interact
              </span>
              <span className="scroll-arrow" style={{ fontSize: '18px', color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>&#8595;</span>
            </div>
          </div>

          {/* Layered Gallery — rhythmic, overlapping, varied sizes */}
          <div style={{ width: '90%', position: 'relative', minHeight: '200vh' }}>

            {/* Row 1: Large left + small right */}
            <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', alignItems: 'flex-start' }}>
              <div style={{ width: '62%', cursor: 'pointer' }} onClick={() => setLightboxImage(currentImages[0])}>
                <img src={currentImages[0]} alt="1" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
              <div style={{ width: '36%', paddingTop: '8%' }}>
                <div style={{ cursor: 'pointer' }} onClick={() => setLightboxImage(currentImages[1])}>
                  <img src={currentImages[1]} alt="2" style={{ width: '100%', height: 'auto', display: 'block' }} />
                </div>
                <div style={{ fontSize: '10px', color: '#a0a0a0', marginTop: '12px', letterSpacing: '0.05em' }}>
                  {activeSubWork === 'dev-block' ? '树冠移除后的截面轨迹' : '温度扰动下的花期错位'}
                </div>
              </div>
            </div>

            {/* Row 2: Circle overlay + medium image */}
            <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', position: 'relative' }}>
              <div style={{ width: '45%', cursor: 'pointer' }} onClick={() => setLightboxImage(currentImages[2])}>
                <img src={currentImages[2]} alt="3" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
              <div style={{ width: '50%', position: 'relative' }}>
                <div style={{ cursor: 'pointer' }} onClick={() => setLightboxImage(currentImages[3])}>
                  <img src={currentImages[3]} alt="4" style={{ width: '100%', height: 'auto', display: 'block' }} />
                </div>
                {/* Circle overlay */}
                <div style={{ position: 'absolute', bottom: '-15%', right: '-8%', width: '45%', aspectRatio: '1/1', borderRadius: '50%', overflow: 'hidden', boxShadow: '0 8px 30px rgba(0,0,0,0.15)', cursor: 'pointer', zIndex: 5 }}
                  onClick={() => setLightboxImage(currentImages[4])}>
                  <img src={currentImages[4]} alt="5" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </div>
              </div>
            </div>

            {/* Row 3: Offset small + large */}
            <div style={{ display: 'flex', gap: '16px', marginTop: '18%', marginBottom: '16px', paddingLeft: '8%' }}>
              <div style={{ width: '35%', paddingTop: '12%' }}>
                <div style={{ cursor: 'pointer' }} onClick={() => setLightboxImage(currentImages[5])}>
                  <img src={currentImages[5]} alt="6" style={{ width: '100%', height: 'auto', display: 'block' }} />
                </div>
              </div>
              <div style={{ width: '58%', cursor: 'pointer' }} onClick={() => setLightboxImage(currentImages[6])}>
                <img src={currentImages[6]} alt="7" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
            </div>

            {/* Row 4: Full width + circle accent */}
            <div style={{ position: 'relative', marginBottom: '40px' }}>
              <div style={{ width: '75%', marginLeft: '5%', cursor: 'pointer' }} onClick={() => setLightboxImage(currentImages[7])}>
                <img src={currentImages[7]} alt="8" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
              {/* Small circle accent */}
              {currentImages[8] && (
                <div style={{ position: 'absolute', top: '-10%', right: '5%', width: '22%', aspectRatio: '1/1', borderRadius: '50%', overflow: 'hidden', boxShadow: '0 6px 20px rgba(0,0,0,0.12)', cursor: 'pointer', zIndex: 5 }}
                  onClick={() => setLightboxImage(currentImages[8])}>
                  <img src={currentImages[8]} alt="9" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </div>
              )}
            </div>

            {/* Row 5: Two column uneven */}
            {currentImages[9] && (
              <div style={{ display: 'flex', gap: '16px', marginBottom: '40px' }}>
                <div style={{ width: '55%', cursor: 'pointer' }} onClick={() => setLightboxImage(currentImages[9])}>
                  <img src={currentImages[9]} alt="10" style={{ width: '100%', height: 'auto', display: 'block' }} />
                </div>
                {currentImages[10] && (
                  <div style={{ width: '42%', paddingTop: '6%' }}>
                    <div style={{ cursor: 'pointer' }} onClick={() => setLightboxImage(currentImages[10])}>
                      <img src={currentImages[10]} alt="11" style={{ width: '100%', height: 'auto', display: 'block' }} />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Enter interactive */}
          <div style={{ width: '75%', marginTop: '40px', marginBottom: '60px', position: 'relative', cursor: 'pointer' }} onClick={() => setShowCanvas(true)}>
            <div style={{ padding: '40px', border: '1px solid rgba(0,0,0,0.2)', textAlign: 'center' }}>
              <span style={{ color: '#000', fontSize: '14px', letterSpacing: '0.04em' }}>&#9654; Enter Interactive / 进入交互</span>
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
            <span style={{ color: '#a0a0a0' }}>04</span>
          </div>
          <div style={{ marginBottom: '32px' }}>
            <div style={{ fontSize: '12px', color: '#a0a0a0', marginBottom: '12px' }}>Generative Art &middot; Data Visualization / 2026</div>
            <h1 style={{ fontSize: 'clamp(1.2rem, 2vw, 1.6rem)', fontWeight: 400, lineHeight: 1.1, letterSpacing: '-0.01em', color: '#000', marginBottom: '6px' }}>
              Plant Temporal Trauma
            </h1>
            <div style={{ fontSize: '13px', color: '#a0a0a0' }}>植物时间性创伤</div>
          </div>
          <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#000', marginBottom: '32px' }}>
            {activeSubWork === 'dev-block'
              ? 'Developmental Temporal Blockage: Human interventions such as excessive pruning and trunk cutting disrupt the plant\'s original growth rhythm, resulting in fractured cross-sections and structurally vulnerable new growth. / 发育时序性阻断：人类对城市植物的干预手段使植物丧失原有生长节奏。'
              : 'Phenological Disorder: Climate anomalies cause disruptions in phenological events such as flowering and leafing periods, with off-season blooming and extreme cold damage appearing alternately, creating a disordered timeline. / 物候失序：气候异常导致物候事件紊乱，反季节开花与极寒冻害交替出现。'}
          </div>
          <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#000', marginBottom: '48px', paddingBottom: '32px', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
            <div style={{ marginBottom: '8px', fontSize: '11px', color: '#a0a0a0', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Year / 年份</div><div style={{ marginBottom: '16px' }}>2026</div>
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

      {lightboxImage && (
        <div onClick={() => setLightboxImage(null)} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'zoom-out' }}>
          <img src={lightboxImage} alt="" style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain' }} />
        </div>
      )}

      <style>{`@media (max-width: 768px) { .project-detail-layout { flex-direction: column !important; } .project-detail-layout > .obys-col:nth-child(1) { order: 3; width: 100% !important; min-width: auto !important; border-right: none !important; border-bottom: 1px solid rgba(0,0,0,0.06); padding: 24px 5vw !important; } .project-detail-layout > .obys-col:nth-child(2) { order: 2; width: 100% !important; padding: 24px 5vw !important; } .project-detail-layout > .obys-col:nth-child(3) { order: 1; width: 100% !important; min-width: auto !important; border-left: none !important; border-bottom: 1px solid rgba(0,0,0,0.1); padding: 24px 5vw !important; } }`}</style>
    </>
  );
}
