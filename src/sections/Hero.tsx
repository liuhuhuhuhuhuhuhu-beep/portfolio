import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const galleryImages = [
  { src: '/images/work1-1.jpg', width: '75%' },
  { src: '/images/work1-3.jpg', width: '60%' },
  { src: '/images/work1-5.jpg', width: '70%' },
  { src: '/images/work1-7.jpg', width: '55%' },
  { src: '/images/work1-9.jpg', width: '65%' },
  { src: '/images/work1-2.jpg', width: '50%' },
  { src: '/images/work1-4.jpg', width: '72%' },
  { src: '/images/work1-6.jpg', width: '58%' },
];

export default function Hero() {
  const colRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    // Entrance animation
    const cols = colRefs.current.filter(Boolean);
    gsap.fromTo(
      cols,
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12, delay: 0.2 }
    );
  }, []);

  return (
    <section
      id="hero"
      style={{
        minHeight: '100vh',
        display: 'flex',
        background: '#ebebeb',
        // Mobile: stack vertically
        flexDirection: 'row',
      }}
    >
      {/* LEFT COLUMN - Personal info */}
      <div
        ref={(el) => { colRefs.current[0] = el; }}
        className="hero-col"
        style={{
          width: '22%',
          minWidth: '200px',
          padding: '40px 32px',
          display: 'flex',
          flexDirection: 'column',
          opacity: 0,
          borderRight: '1px solid rgba(0,0,0,0.06)',
        }}
      >
        <div style={{ marginBottom: '48px' }}>
          <div style={{ fontSize: '13px', color: '#a0a0a0', marginBottom: '12px', letterSpacing: '0.02em' }}>
            Portfolio 2025
          </div>
        </div>

        <div style={{ marginBottom: '40px' }}>
          <h1 style={{
            fontSize: 'clamp(1.8rem, 3vw, 2.8rem)',
            fontWeight: 400,
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
            color: '#000',
            marginBottom: '12px',
            wordBreak: 'keep-all',
          }}>
            刘子寒
          </h1>
          <div style={{ fontSize: '14px', color: '#a0a0a0', letterSpacing: '0.02em' }}>
            Designer · Researcher
          </div>
        </div>

        <p style={{
          fontSize: '13px',
          lineHeight: 1.7,
          color: '#000',
          marginBottom: '40px',
          maxWidth: '280px',
        }}>
          视觉传达与系统设计师。探索算法生成、数据可视化与视觉传达的交叉领域，将计算思维融入设计实践。
        </p>

        <div style={{ marginTop: 'auto' }}>
          <div style={{ fontSize: '12px', color: '#a0a0a0', marginBottom: '8px' }}>Contact</div>
          <a href="mailto:3258000593@qq.com" style={{
            fontSize: '13px', color: '#000', textDecoration: 'underline', textUnderlineOffset: '3px',
          }}>
            3258000593@qq.com
          </a>
        </div>
      </div>

      {/* CENTER COLUMN - Scrolling image gallery */}
      <div
        ref={(el) => { colRefs.current[1] = el; }}
        className="hero-col"
        style={{
          width: '50%',
          padding: '40px 0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px',
          overflowY: 'auto',
          opacity: 0,
          borderRight: '1px solid rgba(0,0,0,0.06)',
          // Hide scrollbar
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {/* Top images */}
        {galleryImages.slice(0, 3).map((img, i) => (
          <div key={i} style={{ width: img.width, flexShrink: 0 }}>
            <img
              src={img.src}
              alt={`Work ${i + 1}`}
              style={{
                width: '100%',
                height: 'auto',
                display: 'block',
                filter: 'grayscale(20%)',
                transition: 'filter 0.4s',
              }}
              onMouseEnter={(e) => { (e.target as HTMLImageElement).style.filter = 'grayscale(0%)'; }}
              onMouseLeave={(e) => { (e.target as HTMLImageElement).style.filter = 'grayscale(20%)'; }}
            />
          </div>
        ))}

        {/* Circle mask */}
        <div style={{
          width: '55%',
          maxWidth: '300px',
          aspectRatio: '1 / 1',
          borderRadius: '50%',
          overflow: 'hidden',
          position: 'relative',
          margin: '24px 0',
          flexShrink: 0,
        }}>
          <img
            src="/images/photo.jpg"
            alt="Portrait"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        </div>

        {/* Bottom images */}
        {galleryImages.slice(3).map((img, i) => (
          <div
            key={i + 3}
            style={{
              width: img.width,
              alignSelf: i % 2 === 0 ? 'flex-start' : 'flex-end',
              paddingLeft: i % 2 === 0 ? '5%' : 0,
              paddingRight: i % 2 === 0 ? 0 : '5%',
              flexShrink: 0,
            }}
          >
            <img
              src={img.src}
              alt={`Work ${i + 4}`}
              style={{
                width: '100%',
                height: 'auto',
                display: 'block',
                filter: 'grayscale(20%)',
                transition: 'filter 0.4s',
              }}
              onMouseEnter={(e) => { (e.target as HTMLImageElement).style.filter = 'grayscale(0%)'; }}
              onMouseLeave={(e) => { (e.target as HTMLImageElement).style.filter = 'grayscale(20%)'; }}
            />
          </div>
        ))}
      </div>

      {/* RIGHT COLUMN - Skills & resume */}
      <div
        ref={(el) => { colRefs.current[2] = el; }}
        className="hero-col"
        style={{
          width: '28%',
          minWidth: '220px',
          padding: '40px 3vw 40px 32px',
          display: 'flex',
          flexDirection: 'column',
          opacity: 0,
        }}
      >
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '48px',
          fontSize: '12px',
        }}>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span style={{ color: '#000', textDecoration: 'underline', textUnderlineOffset: '3px' }}>About</span>
            <span style={{ color: '#a0a0a0' }}>Work</span>
          </div>
        </div>

        {/* Bio */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '12px' }}>
            About / 简介
          </div>
          <p style={{ fontSize: '13px', lineHeight: 1.7, color: '#000' }}>
            刘子寒，南京艺术学院视觉传达与系统设计硕士。致力于探索算法生成、数据可视化与视觉传达的交叉领域。研究兴趣涵盖生成艺术、信息设计与交互系统。
          </p>
        </div>

        {/* Education */}
        <div style={{ marginBottom: '32px', paddingBottom: '24px', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
          <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '12px' }}>
            Education / 教育
          </div>
          <div style={{ fontSize: '13px', lineHeight: 1.8, color: '#000' }}>
            <div style={{ display: 'flex', gap: '12px' }}>
              <span style={{ color: '#a0a0a0', fontSize: '11px' }}>2022-25</span>
              <span>南京艺术学院 硕士</span>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <span style={{ color: '#a0a0a0', fontSize: '11px' }}>2018-22</span>
              <span>南京艺术学院 本科</span>
            </div>
          </div>
        </div>

        {/* Skills */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '12px' }}>
            Skills / 技能
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {['Processing', 'p5.js', 'TouchDesigner', 'Adobe Suite', 'Figma', 'C4D', 'Python'].map((s) => (
              <span key={s} style={{
                fontSize: '11px', color: '#000', border: '1px solid rgba(0,0,0,0.12)',
                padding: '3px 10px', letterSpacing: '0.02em',
              }}>{s}</span>
            ))}
          </div>
        </div>

        {/* Awards */}
        <div style={{ marginTop: 'auto' }}>
          <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '12px' }}>
            Awards / 奖项
          </div>
          <div style={{ fontSize: '12px', lineHeight: 1.8, color: '#000' }}>
            <div>靳埭强设计奖 全国铜奖</div>
            <div>Hiiibrand 品牌/书籍 入围</div>
            <div>米兰设计周 全国二等奖</div>
            <div style={{ color: '#a0a0a0', fontSize: '11px', marginTop: '4px' }}>国家奖学金 · 江苏省优秀毕业生</div>
          </div>
        </div>
      </div>

      {/* Mobile CSS */}
      <style>{`
        @media (max-width: 768px) {
          #hero {
            flex-direction: column !important;
          }
          .hero-col {
            width: 100% !important;
            min-width: auto !important;
            border-right: none !important;
            border-bottom: 1px solid rgba(0,0,0,0.06);
            padding: 24px 5vw !important;
          }
        }
        .hero-col::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
}
