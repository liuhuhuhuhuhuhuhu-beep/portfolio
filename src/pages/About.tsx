import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import gsap from 'gsap';

export default function About() {
  const navigate = useNavigate();
  const colRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const cols = colRefs.current.filter(Boolean);
    gsap.fromTo(cols, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, delay: 0.2 });
  }, []);

  const bioText = 'Exploring the intersection of algorithmic generation, data visualization, and visual communication, integrating computational thinking into design practice. Research interests span generative art, information design, and interactive systems, with a focus on how technology reshapes the possibilities of visual storytelling. / 致力于探索算法生成、数据可视化与视觉传达的交叉领域，研究兴趣涵盖生成艺术、信息设计与交互系统。';

  const education = [
    { level: 'M.A. / 硕士', school: 'Nanjing University of the Arts / 南京艺术学院', major: 'Visual Communication & Systems Design / 视觉传达与系统设计', advisor: 'Prof. Hefang / 何方教授' },
    { level: 'B.A. / 本科', school: 'Nanjing University of the Arts / 南京艺术学院', major: 'Visual Communication & Graphic Design / 视觉传达平面设计', advisor: 'Prof. Hefang / 何方教授' },
  ];

  const publications = [
    {
      category: 'Journal Articles / 期刊论文',
      items: [
        '刘子寒 (2025). Innovative Design Research on Intangible Cultural Heritage Batik from a Cross-Cultural Perspective.《Textile Dyeing and Finishing》(Provincial Journal)',
        '刘子寒 (2026). Digital Decoding of Yangtze River Basin Dialects.《Hunan Packaging》(National Journal, under review)',
      ],
    },
    {
      category: 'Conference Presentations / 会议Publications / 发表',
      items: [
        '刘子寒 (2025). Research on Exhibition Visual Design Strategies from a Multi-Sensory Emotional Healing Perspective. 13th China Design Studies Youth Forum. Keynote Speech',
      ],
    },
    {
      category: 'Thesis / 学位论文',
      items: [
        '刘子寒 (In Progress). Plant Temporal Perception: Encoding and Translation of Plant Temporality Under Human Intervention. M.A. / 硕士Thesis / 学位论文',
      ],
    },
  ];

  const honors = [
    'National Scholarship / 国家奖学金',
    'Ruihua Person of the Year / 瑞华杯年度人物',
    'First-Class University Scholarship / 校一等奖学金',
    'Jiangsu Province Outstanding Graduate / 江苏省优秀毕业生',
  ];

  const awards = [
    'Zijin Award · Digital Innovation Design Competition — National Silver Award',
    'Kan Tai-Keung Design Award — National Bronze Award',
    'Hiiibrand 2025 — Brand Shortlist / Book Shortlist',
    'Platinum Originality International University Graphic Design Competition — Excellence Award',
    'Milan Design Week — National Second Prize',
    'China Creative Design Competition — National Second Prize',
    'Cross-Strait Emerging Design Competition · Huacan Award — National Second Prize',
    'Future Designer — Jiangsu First Prize',
  ];

  const practice = [
    {
      period: '2024 — 至今',
      title: 'Nanjing University of the Arts / Nanjing University of the Arts · Design & Academic Practice',
      items: [
        'NUA 520 Art Museum International Exhibition Visual Design: Responsible for exhibition panels and visual layout for university international exhibitions, collaborating with overseas institutions in Thailand, Milan, and beyond.',
        'Campus Cultural Communication Design: Designing thematic posters, cultural wall displays, and educational brochures for university party branches.',
      ],
    },
    {
      period: '2022 — 至今',
      title: 'Independent Designer · Brand & Publication Design',
      items: [
        'Providing brand identity, publication, and visual communication design services for enterprises and cultural institutions.',
        'Designed annual corporate handbooks (60-80 pages) for Suzhou Shunyun Technology for three consecutive years.',
        'Participated in visual design projects for Nanjing Bank, Kia brand events, museums, and other public cultural spaces.',
      ],
    },
  ];

  const activities = [
    {
      period: '2024 — 至今',
      title: 'Academic Events & International Communication · Nanjing University of the Arts / 南京艺术学院设计学院',
      items: [
        'Assisted Prof. Hefang in organizing international academic events, including visiting scholar reception, cross-cultural communication / 协助何方教授组织国际学术活动',
        'Participated in 15+ university-level lectures and academic seminars / 参与15+大学级讲座与学术研讨会',
      ],
    },
    {
      period: '2025.10 — 2025.12',
      title: 'International Workshops / 国际工作坊',
      items: [
        'Conceptual Typography International Workshop: Participated in the workshop led by German designer Götz Gramlich / 概念字体International Workshops / 国际工作坊',
        'Bauhaus-Universität Weimar Workshop: Participated in the Neologisms and Experimental Typography workshop led by Prof. Markus Weisbeck and Prof. Vera Kunz / 魏玛包豪斯大学工作坊',
      ],
    },
  ];

  const softwares = ['PS', 'AI', 'ID', 'AE', 'TouchDesigner', 'Processing', 'Figma', 'C4D'];

  const english = [
    { label: '雅思', value: '6.5' },
    { label: '六级', value: '550+' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#ebebeb' }}>
      {/* LEFT: Back + Photo + Contact */}
      <div ref={(el) => { colRefs.current[0] = el; }} className="about-col" style={{ width: '25%', minWidth: '220px', padding: '32px 24px', display: 'flex', flexDirection: 'column', opacity: 0, borderRight: '1px solid rgba(0,0,0,0.06)' }}>
        <div style={{ marginBottom: '40px' }}>
          <button onClick={() => navigate('/')} style={{ fontSize: '13px', color: '#000', background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'inherit' }}>
            &#8592; Back / 返回
          </button>
        </div>

        <h1 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.8rem)', fontWeight: 400, lineHeight: 1.05, letterSpacing: '-0.02em', color: '#000', marginBottom: '4px' }}>
          刘子寒
        </h1>
        <div style={{ fontSize: '14px', color: '#a0a0a0', marginBottom: '24px', letterSpacing: '0.02em' }}>
          Liu Zihan
        </div>

        <div style={{ marginBottom: '24px' }}>
          <img
            src="/images/photo.jpg"
            alt="刘子寒"
            style={{ width: '100%', maxWidth: '200px', height: 'auto', display: 'block', border: '1px solid rgba(0,0,0,0.12)' }}
          />
        </div>

        <div style={{ marginBottom: '32px', fontSize: '13px', lineHeight: 2, color: '#000' }}>
          <div>2002.02.11</div>
          <div>+86 15951978323</div>
          <div>zihanliu.huhu@gmail.com</div>
        </div>

        <div style={{ marginTop: 'auto', fontSize: '11px', color: '#c0c0c0' }}>
          Portfolio 2025
        </div>
      </div>

      {/* CENTER: Bio + Details */}
      <div ref={(el) => { colRefs.current[1] = el; }} className="about-col" style={{ width: '45%', padding: '32px 5vw 80px', opacity: 0, borderRight: '1px solid rgba(0,0,0,0.06)' }}>
        <p style={{ fontSize: '15px', lineHeight: 1.7, color: '#000', marginBottom: '48px', maxWidth: '520px' }}>
          {bioText}
        </p>

        <div style={{ height: '1px', background: 'rgba(0,0,0,0.08)', marginBottom: '40px' }} />

        {/* Education */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '16px' }}>
            Education / Education / 教育
          </div>
          {education.map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: '24px', marginBottom: '10px', fontSize: '14px' }}>
              <span style={{ color: '#a0a0a0', minWidth: '40px', fontSize: '13px' }}>{item.level}</span>
              <span style={{ color: '#000' }}>{item.school} · {item.major}</span>
            </div>
          ))}
          <div style={{ fontSize: '13px', color: '#888', marginTop: '6px', marginLeft: '64px' }}>
            指导老师：Prof. Hefang / 何方教授
          </div>
        </div>

        {/* Character */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '16px' }}>
            Character / 性格
          </div>
          <div style={{ fontSize: '14px', lineHeight: 1.7, color: '#000' }}>
            ENTJ、主动、认真、灵活、逻辑性强
          </div>
        </div>

        {/* Softwares */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '16px' }}>
            Softwares / 软件
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {softwares.map((sw, i) => (
              <span key={i} style={{ fontSize: '13px', color: '#000', border: '1px solid rgba(0,0,0,0.12)', padding: '4px 12px' }}>
                {sw}
              </span>
            ))}
          </div>
        </div>

        {/* English Proficiency */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '16px' }}>
            English Proficiency / 英语能力
          </div>
          <div style={{ fontSize: '14px', lineHeight: 1.7, color: '#000' }}>
            {english.map((e, i) => (
              <span key={i}>{e.label} {e.value}{i < english.length - 1 ? ' · ' : ''}</span>
            ))}
          </div>
        </div>

        {/* Publications */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '16px' }}>
            Academic Publications / 论文Publications / 发表
          </div>
          {publications.map((section, i) => (
            <div key={i} style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '12px', color: '#888', marginBottom: '8px' }}>{section.category}</div>
              {section.items.map((item, j) => (
                <div key={j} style={{ display: 'flex', gap: '12px', marginBottom: '8px', fontSize: '13px', lineHeight: 1.6 }}>
                  <span style={{ color: '#a0a0a0', fontSize: '12px', minWidth: '16px' }}>{j + 1}</span>
                  <span style={{ color: '#000' }}>{item}</span>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Honors */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '16px' }}>
            Honors / Honors / 荣誉
          </div>
          {honors.map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: '12px', marginBottom: '8px', fontSize: '14px' }}>
              <span style={{ color: '#a0a0a0', fontSize: '12px', minWidth: '16px' }}>{i + 1}</span>
              <span style={{ color: '#000' }}>{item}</span>
            </div>
          ))}
        </div>

        {/* Awards */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '16px' }}>
            Awards / 奖项
          </div>
          {awards.map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: '12px', marginBottom: '8px', fontSize: '14px' }}>
              <span style={{ color: '#a0a0a0', fontSize: '12px', minWidth: '16px' }}>{i + 1}</span>
              <span style={{ color: '#000' }}>{item}</span>
            </div>
          ))}
        </div>

        {/* Practice */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '16px' }}>
            Work Experience / Practice / 实践经历
          </div>
          {practice.map((item, i) => (
            <div key={i} style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px' }}>
                <span style={{ fontSize: '13px', color: '#000', fontWeight: 500 }}>{item.title}</span>
                <span style={{ fontSize: '11px', color: '#a0a0a0' }}>{item.period}</span>
              </div>
              {item.items.map((sub, j) => (
                <div key={j} style={{ fontSize: '13px', color: '#444', lineHeight: 1.6, marginBottom: '4px', paddingLeft: '12px', borderLeft: '1px solid rgba(0,0,0,0.08)' }}>
                  {sub}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Activities */}
        <div>
          <div style={{ fontSize: '11px', color: '#a0a0a0', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '16px' }}>
            Activities / 活动经历
          </div>
          {activities.map((item, i) => (
            <div key={i} style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px' }}>
                <span style={{ fontSize: '13px', color: '#000', fontWeight: 500 }}>{item.title}</span>
                <span style={{ fontSize: '11px', color: '#a0a0a0' }}>{item.period}</span>
              </div>
              {item.items.map((sub, j) => (
                <div key={j} style={{ fontSize: '13px', color: '#444', lineHeight: 1.6, marginBottom: '4px', paddingLeft: '12px', borderLeft: '1px solid rgba(0,0,0,0.08)' }}>
                  {sub}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT: Nav + Research Focus */}
      <div ref={(el) => { colRefs.current[2] = el; }} className="about-col" style={{ width: '30%', minWidth: '200px', padding: '32px 3vw', display: 'flex', flexDirection: 'column', opacity: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '48px' }}>
          <div style={{ display: 'flex', gap: '20px', fontSize: '12px' }}>
            <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'inherit', fontSize: '12px', color: '#a0a0a0' }}>Work / 作品</button>
            <span style={{ color: '#000', textDecoration: 'underline', textUnderlineOffset: '3px' }}>About / 简介</span>
          </div>
        </div>

        <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#000', marginBottom: '48px' }}>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#a0a0a0', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Research Focus / 研究方向</div>
          <div style={{ marginBottom: '16px' }}>生成艺术 Generative Art</div>
          <div style={{ marginBottom: '16px' }}>数据可视化 Data Visualization</div>
          <div>交互系统 Interactive Systems</div>
        </div>

        <div style={{ marginTop: 'auto' }}>
          <div style={{ fontSize: '12px', color: '#a0a0a0', marginBottom: '8px' }}>Contact / 联系</div>
          <a href="mailto:zihanliu.huhu@gmail.com" style={{ fontSize: '13px', color: '#000', textDecoration: 'underline', textUnderlineOffset: '3px' }}>zihanliu.huhu@gmail.com</a>
          <div style={{ marginTop: '16px', fontSize: '11px', color: '#a0a0a0' }}>Nanjing, China / 南京</div>
        </div>
      </div>

      {/* Mobile */}
      <style>{`
        @media (max-width: 768px) {
          body > div > div { flex-direction: column !important; }
          .about-col { width: 100% !important; min-width: auto !important; border-right: none !important; border-bottom: 1px solid rgba(0,0,0,0.06); padding: 24px 5vw !important; }
          .about-col img { max-width: 160px !important; margin: 0 auto; display: block; }
        }
      `}</style>
    </div>
  );
}
