import { useEffect, useRef, useState, useCallback, memo } from 'react';
import { useNavigate } from 'react-router';
import gsap from 'gsap';

interface WorkItem {
  id: string;
  title: string;
  titleZh: string;
  category: string;
  year: string;
  description: string;
  images: string[];
}

/* Optimized carousel card — memoized to prevent re-render on scroll */
const CarouselCard = memo(function CarouselCard({
  work, i, activeIndex, isDarkBg, scrollOffset, onClick, onActivate,
}: {
  work: WorkItem; i: number; activeIndex: number; isDarkBg: boolean;
  scrollOffset: number; onClick: () => void; onActivate: () => void;
}) {
  const itemWidth = CARD_WIDTH + SPACING;
  const itemOffset = i * itemWidth;
  const relativeOffset = itemOffset + scrollOffset;
  const absOffset = Math.abs(relativeOffset);
  const isActive = i === activeIndex;
  const zOffset = -absOffset * 0.5;
  const rotateY = relativeOffset * 0.08;
  const scale = isActive ? 1 : Math.max(0.6, 1 - absOffset * 0.001);
  const opacity = isActive ? 1 : Math.max(0.3, 1 - absOffset * 0.002);

  return (
    <div
      className="carousel-card"
      onClick={() => { if (isActive) onClick(); else onActivate(); }}
      style={{
        position: 'absolute',
        width: `${CARD_WIDTH}px`,
        height: `${CARD_HEIGHT}px`,
        left: `${-CARD_WIDTH / 2}px`,
        top: `${-CARD_HEIGHT / 2}px`,
        transform: `translateX(${itemOffset}px) translateZ(${zOffset}px) rotateY(${rotateY}deg) scale(${scale})`,
        transformStyle: 'preserve-3d',
        opacity,
        cursor: 'pointer',
        zIndex: isActive ? 10 : 5 - Math.floor(absOffset / itemWidth),
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          background: isDarkBg ? '#1a1a1a' : '#fff',
          border: isDarkBg ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.08)',
          overflow: 'hidden',
          position: 'relative',
          boxShadow: isActive ? (isDarkBg ? '0 20px 60px rgba(0,0,0,0.5)' : '0 20px 60px rgba(0,0,0,0.15)') : (isDarkBg ? '0 4px 20px rgba(0,0,0,0.3)' : '0 4px 20px rgba(0,0,0,0.06)'),
        }}
      >
        <img
          src={work.images[0]}
          alt={work.title}
          loading="lazy"
          style={{
            width: '100%',
            height: '75%',
            objectFit: 'cover',
            display: 'block',
            pointerEvents: 'none',
          }}
          draggable={false}
        />
        <div style={{ padding: '16px', position: 'absolute', bottom: 0, left: 0, right: 0, background: isDarkBg ? '#1a1a1a' : '#fff' }}>
          <div style={{ fontSize: '14px', fontWeight: 400, color: isDarkBg ? '#fff' : '#000', letterSpacing: '-0.01em', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {work.title}
          </div>
          <div style={{ fontSize: '11px', color: isDarkBg ? '#888' : '#a0a0a0' }}>
            {work.titleZh}
          </div>
        </div>
      </div>
    </div>
  );
});

const works: WorkItem[] = [
  {
    id: 'temporal-slices',
    title: 'Temporal Slices',
    titleZh: '时间切片',
    category: 'Generative Art · Interactive Design / 生成艺术 · 交互设计',
    year: '2025',
    description: 'From a dendrochronological perspective, algorithmic noise is transformed into readable natural archives. / 以树木年代学的视角，将算法噪声转化为可读取的自然档案。',
    images: ['/images/work1-1.jpg', '/images/work1-3.jpg', '/images/work1-5.jpg', '/images/work1-7.jpg'],
  },
  {
    id: 'plant-dual-temporalities',
    title: 'Plant Dual Temporalities',
    titleZh: '植物双时序',
    category: 'Generative Art · Data Visualization / 生成艺术 · 数据可视化',
    year: '2026',
    description: 'In the Anthropocene context, plant growth serves as a survival archive negotiating urban space, human intervention, and noise pollution. / 在人类世的语境下，植物的生长是对城市物理空间、人为干预甚至噪音污染进行博弈的生存档案。',
    images: ['/images/work2-1.png', '/images/work2d-1.jpg', '/images/work2-3.png', '/images/work2-5.png'],
  },
  {
    id: 'temporal-mismatch',
    title: 'Temporal Mismatch',
    titleZh: '城市植物时间：时间性错配',
    category: 'Generative Art · Data Visualization / 生成艺术 · 数据可视化',
    year: '2026',
    description: 'In the Anthropocene climate crisis, extinction often occurs through silent "missed connections." Two interactive modules: Fruit & Bird, Flower & Pollinator. / 在人类世的气候危机中，物种灭绝往往发生在无声的"错过"之中。',
    images: ['/images/work3a-1.png', '/images/work3b-1.png', '/images/work3a-4.png', '/images/work3b-5.png'],
  },
  {
    id: 'plant-temporal-trauma',
    title: 'Plant Temporal Trauma',
    titleZh: '植物时间性创伤',
    category: 'Generative Art · Data Visualization / 生成艺术 · 数据可视化',
    year: '2026',
    description: 'Two interactive modules: developmental temporal blockage (canopy pruning and decay) and phenological disorder (off-season blooming and extreme cold damage). / 两个交互板块：发育时序性阻断和物候失序。',
    images: ['/images/work4a-1.png', '/images/work4b-1.png', '/images/work4a-6.png', '/images/work4b-4.png'],
  },
  {
    id: 'changjiang-seven',
    title: 'Changjiang Seven',
    titleZh: '长江七言',
    category: 'Kinetic Typography Poster / 动态字体海报',
    year: '2024',
    description: 'Sound rhythms drive typographic transformations, with original recordings of seven dialects seamlessly fused with the letterforms. / 借助声音的节奏驱动字体变化，七大方言的原声录音与字体融合。',
    images: ['/images/work7-1.jpg', '/images/work7-2.jpg', '/images/work7-3.jpg', '/images/work7-4.jpg'],
  },
  {
    id: 'rhetoric-of-blank',
    title: 'The Proportion of Blank Space in Chinese Painting',
    titleZh: '无画的修辞',
    category: 'Book · Information Design / 书籍 · 信息设计',
    year: '2025',
    description: 'The Tao of blank space — using void as substance. Through data-driven analysis of blank-space ratios in master paintings, abstract aesthetics are transformed into quantifiable visual maps. / 留白之道，以虚为有，通过数据化手段解析空白比例。',
    images: ['/images/work5-1.jpg', '/images/work5-6.jpg', '/images/work5-8.jpg', '/images/work5-2.jpg'],
  },
  {
    id: 'chair-of-memory',
    title: 'Chair of Memory',
    titleZh: '晒记忆的椅子',
    category: 'Social Design / 社会设计',
    year: '2026',
    description: 'Based on sociological fieldwork and cognitive experiments in Nanjing Xiaoxihu community, cyanotype techniques preserve the memory traces of "wild" street chairs. / 基于田野调查与认知实验，以蓝晒工艺留存街巷中"野生"椅子的记忆痕迹。',
    images: ['/images/work8-2.jpg', '/images/work8-1.jpg', '/images/work8-5.jpg', '/images/work8-7.jpg'],
  },
  {
    id: 'batik-vitalita',
    title: 'BATIK Vitalit\u00e0',
    titleZh: '蜡生',
    category: 'Packaging Design / 包装设计',
    year: '2024',
    description: 'Rooted in Guizhou\'s intangible batik heritage, fused with modern packaging design language to create culturally resonant coffee packaging. / 以贵州非遗蜡染为灵魂，融合现代包装设计语言。',
    images: ['/images/work6-1.jpg', '/images/work6-3.jpg', '/images/work6-5.jpg', '/images/work6-7.jpg'],
  },
  {
    id: 'accept-all-voices',
    title: 'Accept All Voices',
    titleZh: '包罗万语',
    category: 'Brand Design / 品牌设计',
    year: '2025',
    description: 'Based on fractal forms derived from graphics, representing the cultural history each language carries, dedicated to raising awareness of racial discrimination and cultural preservation. / 基于图形衍生分形形态，代表语言承载的文化历史。',
    images: ['/images/work9-banner.jpg', '/images/work9-poster1.jpg', '/images/work9-panel1.jpg', '/images/work9-iphone.jpg'],
  },
];

const PERSPECTIVE = 800;
const CARD_WIDTH = 280;
const CARD_HEIGHT = 380;
const SPACING = 60;

export default function Home() {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [hoveredWork, setHoveredWork] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const offsetRef = useRef(0);
  const targetRef = useRef(0);

  // Entrance animation
  useEffect(() => {
    const cols = document.querySelectorAll('.home-col');
    gsap.fromTo(cols, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, delay: 0.2 });
  }, []);

  // Smooth animation loop
  useEffect(() => {
    const animate = () => {
      offsetRef.current += (targetRef.current - offsetRef.current) * 0.08;
      setScrollOffset(offsetRef.current);
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY * 0.5;
    const newTarget = targetRef.current + delta;
    const maxScroll = (works.length - 1) * (CARD_WIDTH + SPACING);
    targetRef.current = Math.max(-maxScroll * 0.3, Math.min(maxScroll * 0.3, newTarget));
    // Update active index based on scroll
    const itemWidth = CARD_WIDTH + SPACING;
    const rawIndex = Math.round(-targetRef.current / itemWidth);
    const clampedIndex = Math.max(0, Math.min(works.length - 1, rawIndex));
    setActiveIndex(clampedIndex);
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.clientX);
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    targetRef.current += dx * 0.5;
    setStartX(e.clientX);
    const itemWidth = CARD_WIDTH + SPACING;
    const rawIndex = Math.round(-targetRef.current / itemWidth);
    const clampedIndex = Math.max(0, Math.min(works.length - 1, rawIndex));
    setActiveIndex(clampedIndex);
  }, [isDragging, startX]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    setIsDragging(true);
    setStartX(e.touches[0].clientX);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging) return;
    const dx = e.touches[0].clientX - startX;
    targetRef.current += dx * 0.8;
    setStartX(e.touches[0].clientX);
    const itemWidth = CARD_WIDTH + SPACING;
    const rawIndex = Math.round(-targetRef.current / itemWidth);
    const clampedIndex = Math.max(0, Math.min(works.length - 1, rawIndex));
    setActiveIndex(clampedIndex);
  }, [isDragging, startX]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  const goToSlide = (index: number) => {
    const itemWidth = CARD_WIDTH + SPACING;
    targetRef.current = -index * itemWidth;
    setActiveIndex(index);
  };

  const currentWork = works[activeIndex];

  const isDarkBg = activeIndex >= 4;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: isDarkBg ? '#0a0a0a' : '#ebebeb', overflow: 'hidden', transition: 'background 0.6s ease', color: isDarkBg ? '#fff' : '#000' }}>
      {/* LEFT: Navigation + Work List */}
      <div className="home-col" style={{ width: '25%', minWidth: '220px', padding: '32px 24px', display: 'flex', flexDirection: 'column', opacity: 0, borderRight: isDarkBg ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(0,0,0,0.06)', zIndex: 10 }}>
        <div style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)', fontWeight: 400, letterSpacing: '-0.03em', lineHeight: 1, marginBottom: '48px', cursor: 'pointer', color: isDarkBg ? '#fff' : '#000' }} onClick={() => navigate('/')}>
          刘子寒
        </div>

        {/* Work list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
          {works.map((w, i) => (
            <div
              key={w.id}
              onClick={() => goToSlide(i)}
              onMouseEnter={() => setHoveredWork(i)}
              onMouseLeave={() => setHoveredWork(null)}
              style={{
                fontSize: '13px',
                color: i === activeIndex ? (isDarkBg ? '#fff' : '#000') : (hoveredWork === i ? (isDarkBg ? '#aaa' : '#666') : (isDarkBg ? '#444' : '#c0c0c0')),
                fontWeight: i === activeIndex ? 500 : 400,
                cursor: 'pointer',
                transition: 'color 0.3s',
                lineHeight: 1.7,
                padding: '2px 0',
              }}
            >
              <div>{w.title}</div>
              {i === activeIndex && (
                <div style={{ fontSize: '11px', color: isDarkBg ? '#666' : '#a0a0a0', fontWeight: 400, marginTop: '2px' }}>
                  {w.category} / {w.year}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Plant line art decoration */}
        <PlantLineArt />

        <div style={{ marginTop: 'auto', fontSize: '11px', color: '#c0c0c0', paddingTop: '24px' }}>
          Portfolio 2025
        </div>
      </div>

      {/* CENTER: 3D Carousel */}
      <div
        ref={containerRef}
        className="home-col"
        style={{
          width: '50%',
          position: 'relative',
          opacity: 0,
          overflow: 'hidden',
          cursor: isDragging ? 'grabbing' : 'grab',
          perspective: `${PERSPECTIVE}px`,
        }}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Mobile bio - only visible on small screens */}
        <div className="mobile-bio" style={{ position: 'absolute', top: '16px', left: 0, right: 0, zIndex: 20, textAlign: 'center', pointerEvents: 'none' }}>
          <div style={{ fontSize: '22px', fontWeight: 400, letterSpacing: '-0.02em', marginBottom: '4px', color: 'inherit' }}>刘子寒</div>
          <div style={{ fontSize: '12px', color: '#888', marginBottom: '6px' }}>Liu Zihan · 视觉传达设计</div>
          <div style={{ fontSize: '11px', color: '#999', lineHeight: 1.5, maxWidth: '280px', margin: '0 auto' }}>Generative Art · Data Visualization / 生成艺术 · 数据可视化 · 交互系统</div>
        </div>

        {/* 3D Carousel Container */}
        <div
          ref={carouselRef}
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transformStyle: 'preserve-3d',
            transform: `translate(-50%, -50%) translateX(${scrollOffset}px)`,
            willChange: 'transform',
          }}
        >
          {works.map((work, i) => (
            <CarouselCard
              key={work.id}
              work={work}
              i={i}
              activeIndex={activeIndex}
              isDarkBg={isDarkBg}
              scrollOffset={scrollOffset}
              onClick={() => navigate(`/work/${work.id}`)}
              onActivate={() => goToSlide(i)}
            />
          ))}
        </div>

        {/* Scroll indicator */}
        <div style={{ position: 'absolute', bottom: '40px', left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: '12px', pointerEvents: 'none' }}>
          {works.map((_, i) => (
            <div
              key={i}
              style={{
                width: i === activeIndex ? '24px' : '6px',
                height: '6px',
                borderRadius: '3px',
                background: i === activeIndex ? (isDarkBg ? '#fff' : '#000') : (isDarkBg ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.2)'),
                transition: 'all 0.3s ease',
              }}
            />
          ))}
        </div>

        {/* Drag hint */}
        <div style={{ position: 'absolute', bottom: '24px', right: '32px', fontSize: '11px', color: isDarkBg ? '#555' : '#c0c0c0', pointerEvents: 'none', letterSpacing: '0.04em' }}>
          Drag / Scroll to navigate
        </div>
      </div>

      {/* RIGHT: Nav + Work Info */}
      <div className="home-col" style={{ width: '25%', minWidth: '220px', padding: '32px 3vw', display: 'flex', flexDirection: 'column', opacity: 0, zIndex: 10, borderLeft: isDarkBg ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
        {/* Top nav */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '48px' }}>
          <div style={{ display: 'flex', gap: '20px', fontSize: '12px' }}>
            <span style={{ color: isDarkBg ? '#fff' : '#000', textDecoration: 'underline', textUnderlineOffset: '3px' }}>Work / 作品</span>
            <button onClick={() => navigate('/about')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'inherit', fontSize: '12px', color: isDarkBg ? '#666' : '#a0a0a0' }}>About / 简介</button>
          </div>
          <div style={{ fontSize: '11px', color: isDarkBg ? '#555' : '#a0a0a0' }}>
            {String(activeIndex + 1).padStart(2, '0')} / {String(works.length).padStart(2, '0')}
          </div>
        </div>

        {/* Work info */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ fontSize: '12px', color: isDarkBg ? '#666' : '#a0a0a0', marginBottom: '12px', letterSpacing: '0.02em' }}>
            {currentWork.category} / {currentWork.year}
          </div>
          <h1 style={{ fontSize: 'clamp(1.2rem, 1.8vw, 1.6rem)', fontWeight: 400, lineHeight: 1.1, letterSpacing: '-0.01em', color: isDarkBg ? '#fff' : '#000', marginBottom: '6px' }}>
            {currentWork.title}
          </h1>
          <div style={{ fontSize: '13px', color: isDarkBg ? '#888' : '#a0a0a0', marginBottom: '20px' }}>
            {currentWork.titleZh}
          </div>
          <p style={{ fontSize: '13px', lineHeight: 1.7, color: isDarkBg ? '#ccc' : '#000', maxWidth: '320px' }}>
            {currentWork.description}
          </p>

          <div
            onClick={() => navigate(`/work/${currentWork.id}`)}
            style={{
              marginTop: '20px',
              fontSize: '12px',
              color: isDarkBg ? '#888' : '#a0a0a0',
              letterSpacing: '0.04em',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
            }}
          >
            <span style={{ fontSize: '16px' }}>&#8594;</span>
            <span>View Project / 查看项目</span>
          </div>
        </div>

        <div style={{ marginTop: 'auto' }}>
          <div style={{ fontSize: '12px', color: isDarkBg ? '#666' : '#a0a0a0', marginBottom: '8px' }}>Contact / 联系</div>
          <a href="mailto:zihanliu.huhu@gmail.com" style={{ fontSize: '13px', color: isDarkBg ? '#fff' : '#000', textDecoration: 'underline', textUnderlineOffset: '3px' }}>zihanliu.huhu@gmail.com</a>
          <div style={{ marginTop: '16px', fontSize: '11px', color: isDarkBg ? '#555' : '#a0a0a0' }}>Nanjing, China / 南京</div>
        </div>
      </div>

      {/* Mobile responsive */}
      <style>{`
        @media (max-width: 768px) {
          body > div > div { flex-direction: column !important; }
          .home-col { width: 100% !important; min-width: auto !important; border-right: none !important; border-bottom: 1px solid rgba(0,0,0,0.06); padding: 24px 5vw !important; }
          .home-col:nth-child(1) { order: 2; }
          .home-col:nth-child(2) { order: 1; min-height: 70vh; }
          .home-col:nth-child(3) { order: 3; }
          .carousel-card { transform: scale(1.25) translateZ(0) !important; }
          .mobile-bio { display: block !important; }
        }
        .mobile-bio { display: none; }
      `}</style>
    </div>
  );
}

// Subtle plant line art decoration
function PlantLineArt() {
  return (
    <div style={{
      position: 'fixed',
      bottom: '80px',
      left: '2vw',
      width: '18vw',
      height: '40vh',
      pointerEvents: 'none',
      opacity: 0.04,
      zIndex: 0,
    }}>
      <svg viewBox="0 0 200 400" width="100%" height="100%" fill="none" stroke="#000" strokeWidth="0.5">
        <path d="M100 400 Q 95 350 100 300 Q 105 250 100 200 Q 95 150 100 100 Q 103 50 100 0" />
        <path d="M100 350 Q 70 340 50 320 Q 40 300 30 280" />
        <path d="M100 280 Q 75 270 55 250 Q 45 230 35 210" />
        <path d="M100 200 Q 70 190 50 170 Q 42 150 38 130" />
        <path d="M100 130 Q 78 120 62 100 Q 55 80 52 60" />
        <path d="M100 320 Q 130 310 150 290 Q 162 270 168 250" />
        <path d="M100 240 Q 128 230 148 210 Q 158 190 165 170" />
        <path d="M100 160 Q 125 150 142 130 Q 150 110 155 90" />
        <ellipse cx="30" cy="275" rx="8" ry="4" transform="rotate(-30 30 275)" />
        <ellipse cx="35" cy="205" rx="7" ry="3.5" transform="rotate(-25 35 205)" />
        <ellipse cx="40" cy="125" rx="6" ry="3" transform="rotate(-20 40 125)" />
        <ellipse cx="52" cy="55" rx="5" ry="2.5" transform="rotate(-15 52 55)" />
        <ellipse cx="168" cy="245" rx="8" ry="4" transform="rotate(30 168 245)" />
        <ellipse cx="162" cy="165" rx="7" ry="3.5" transform="rotate(25 162 165)" />
        <ellipse cx="152" cy="85" rx="6" ry="3" transform="rotate(20 152 85)" />
      </svg>
    </div>
  );
}
