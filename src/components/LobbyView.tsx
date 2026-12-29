import React from 'react';
import { Compass, Flame, Grid2x2, KeyRound, Play, Swords, Trophy, Zap } from 'lucide-react';
import { GameRoute, PlayerProgress } from '../types';
import { CHAPTER_INFO, DEVIL_FRUITS, getFruitById } from '../data/bloxFruits';
import { ALL_QUESTIONS, getMasterySummary } from '../utils/questionPool';
import { DevilFruitCube } from './BloxModels';
import { sound } from '../utils/sound';
import { assetUrl } from '../utils/assetUrl';

interface LobbyViewProps {
  progress: PlayerProgress;
  onNavigate: (r: GameRoute) => void;
}

const GAMES: {
  route: GameRoute;
  num: string;
  title: string;
  subtitle: string;
  genre: string;
  desc: string;
  color: string;
  accentFruitId: string;
  artwork?: string;
  icon: React.ReactNode;
}[] = [
  {
    route: 'boss-raid',
    num: 'GAME 01',
    title: 'Đấu Boss Đột Kích & Biến Hình',
    subtitle: 'Raid Boss Transformation Battle',
    genre: 'RPG Hành Động • Biến Hình',
    desc: 'Chọn Trái Ác Quỷ, giải nhanh câu hỏi ERP để tích Thanh Nộ (Fury) 100%, kích hoạt BIẾN HÌNH (Dragon, Kitsune, Buddha, Leopard...) tung chiêu kết liễu Leviathan & Dough King!',
    color: '#f43f5e',
    accentFruitId: 'dragon',
    artwork: '/assets/boss-leviathan.jpg',
    icon: <Swords size={18} />,
  },
  {
    route: 'fruit-fusion',
    num: 'GAME 02',
    title: 'Ghép & Tiến Hóa Trái Ác Quỷ',
    subtitle: 'Blox Fruit Gacha & Memory Puzzle',
    genre: 'Giải Đố Lật Thẻ • Tiến Hóa',
    desc: 'Lật tìm cặp Trái Ác Quỷ & Dạng Biến Hình trên bàn cờ 4×4. Giải đúng câu ERP để dung hợp tiến hóa trái từ Uncommon → Mythical và tích Haki Quan Sát soi xuyên ô ẩn!',
    color: '#a855f7',
    accentFruitId: 'dough',
    artwork: '/assets/char-dough.jpg',
    icon: <Grid2x2 size={18} />,
  },
  {
    route: 'grand-line',
    num: 'GAME 03',
    title: 'Vượt Biển Grand Line 3 Vùng Biển',
    subtitle: 'Sea Voyage Island Hopping Puzzle',
    genre: 'Chiến Thuật Bản Đồ • 6 Chương ERP',
    desc: 'Lái tàu hải tặc chinh phục 12 hòn đảo từ First Sea → Second Sea → Third Sea tương ứng 6 chương ERP. Chọn đường an toàn hay Đảo Ảo Ảnh (Mirage) nhận x3 Beli & Rương Thần Thoại!',
    color: '#38bdf8',
    accentFruitId: 'kitsune',
    artwork: '/assets/char-kitsune.jpg',
    icon: <Compass size={18} />,
  },
  {
    route: 'fruit-slicer',
    num: 'GAME 04',
    title: 'Chém Trái Ác Quỷ Siêu Tốc',
    subtitle: 'Devil Fruit Slicer Speed Arcade',
    genre: 'Giải Trí Phản Xạ • Arcade 60fps',
    desc: '4 Trái Ác Quỷ mang đáp án A, B, C, D bay vút lên bầu trời! Chém đúng Trái chứa đáp án ERP chuẩn trước khi rơi xuống biển để kích hoạt chế độ Làm Chậm Haki & nhân combo!',
    color: '#f59e0b',
    accentFruitId: 'leopard',
    artwork: '/assets/char-leopard.jpg',
    icon: <Flame size={18} />,
  },
  {
    route: 'awakening-cipher',
    num: 'GAME 05',
    title: 'Giải Mã Thức Tỉnh Trái V2',
    subtitle: 'Awakening Lab Cipher & Scramble',
    genre: 'Giải Đố Tư Duy • Thức Tỉnh Z-X-C-V-F',
    desc: 'Bước vào Phòng Thí Nghiệm Thức Tỉnh! Vượt qua 5 ải giải mã ERP (Đúng/Sai thần tốc, Ghép thuật ngữ ERP, Khóa 4 đáp án) để mở khóa huy hiệu Thức Tỉnh V2 cho Trái Ác Quỷ của bạn!',
    color: '#10b981',
    accentFruitId: 'trex',
    artwork: '/assets/char-trex.jpg',
    icon: <KeyRound size={18} />,
  },
];

export const LobbyView: React.FC<LobbyViewProps> = ({ progress, onNavigate }) => {
  const equipped = getFruitById(progress.equippedFruitId);
  const summary = getMasterySummary(progress.questionStats);
  const pct = Math.round((summary.mastered / summary.total) * 100);

  const openRoute = (r: GameRoute) => {
    sound.playClick();
    onNavigate(r);
  };

  return (
    <div className="container-max" style={{ paddingTop: 22, paddingBottom: 56 }}>
      {/* Hero Banner */}
      <section
        className="bf-panel"
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: 0,
          marginBottom: 24,
          borderColor: 'rgba(250, 204, 21, 0.45)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${assetUrl('/assets/hero-banner.jpg')})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.34,
            filter: 'saturate(1.2)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(95deg, rgba(7,13,31,0.95) 0%, rgba(11,22,52,0.78) 55%, rgba(7,13,31,0.88) 100%)',
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            padding: '28px 28px',
            display: 'grid',
            gridTemplateColumns: 'minmax(280px, 1.45fr) minmax(250px, 0.9fr)',
            gap: 24,
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              <span className="badge-pill" style={{ background: 'rgba(250,204,21,0.2)', border: '1px solid #facc15', color: '#fde047' }}>
                <Zap size={12} /> 5 TỰA GAME BLOX FRUITS
              </span>
              <span className="badge-pill" style={{ background: 'rgba(56,189,248,0.2)', border: '1px solid #38bdf8', color: '#7dd3fc' }}>
                {ALL_QUESTIONS.length} CÂU TRẮC NGHIỆM ERP (CÓ SƠ ĐỒ SAP)
              </span>
            </div>

            <h1
              className="font-display"
              style={{
                fontSize: 'clamp(2rem, 3.8vw, 3rem)',
                margin: 0,
                lineHeight: 1.18,
                paddingBottom: 4,
                background: 'linear-gradient(90deg, #ffffff 0%, #fde047 50%, #38bdf8 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              ĐẠI CHIẾN ÔN THI ERP × BLOX FRUITS
            </h1>
            <p style={{ color: '#cbd5e1', fontSize: '0.98rem', lineHeight: 1.6, maxWidth: 620, margin: '12px 0 18px' }}>
              Chinh phục trọn bộ <strong>{ALL_QUESTIONS.length} câu hỏi trắc nghiệm ERP</strong> qua 5 tựa game giải đố & hành động lấy cảm hứng từ nhân vật, Trái Ác Quỷ và dạng Biến Hình trong Roblox Blox Fruits.
            </p>

            {/* Progress Bar */}
            <div style={{ maxWidth: 520 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 800, marginBottom: 6 }}>
                <span style={{ color: '#6ee7b7' }}>Tiến độ chinh phục 300 câu ERP: {summary.mastered}/{summary.total} ({pct}%)</span>
                <span style={{ color: '#fda4af' }}>Cần ôn lại: {summary.needsReview}</span>
              </div>
              <div style={{ height: 12, borderRadius: 99, background: 'rgba(15,23,42,0.85)', border: '1px solid rgba(148,163,184,0.3)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${Math.max(2, pct)}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #10b981, #38bdf8, #facc15)',
                    borderRadius: 99,
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
              <button className="bf-btn" onClick={() => openRoute('boss-raid')}>
                <Play size={17} /> Vào Đấu Boss Ngay
              </button>
              <button className="bf-btn bf-btn-cyan" onClick={() => openRoute('collection')}>
                Đổi Trái Ác Quỷ ({progress.unlockedFruitIds.length}/{DEVIL_FRUITS.length})
              </button>
              <button className="bf-btn bf-btn-ghost" onClick={() => openRoute('codex')}>
                Xem Toàn Bộ 300 Câu
              </button>
            </div>
          </div>

          {/* Right: Equipped Fruit & Transformation Card */}
          <div
            style={{
              background: 'rgba(9, 17, 40, 0.86)',
              border: `2px solid ${equipped.primaryColor}88`,
              borderRadius: 18,
              padding: 18,
              textAlign: 'center',
              boxShadow: `0 0 32px ${equipped.glowColor}44`,
            }}
          >
            <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#94a3b8', letterSpacing: '0.08em' }}>
              TRÁI ÁC QUỶ ĐANG TRANG BỊ
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, margin: '12px 0' }}>
              <DevilFruitCube fruit={equipped} size={84} className="bf-float" />
              {equipped.portraitUrl && (
                <img
                  src={assetUrl(equipped.portraitUrl)}
                  alt={equipped.transformName}
                  style={{
                    width: 88,
                    height: 88,
                    borderRadius: 14,
                    objectFit: 'cover',
                    border: `2px solid ${equipped.secondaryColor}`,
                    boxShadow: `0 0 18px ${equipped.glowColor}`,
                  }}
                />
              )}
            </div>
            <div className="font-display" style={{ fontSize: '1.6rem', color: equipped.secondaryColor }}>
              {equipped.name} — {equipped.viName}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#cbd5e1', marginTop: 4 }}>{equipped.transformBonus}</div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginTop: 12, fontSize: '0.78rem', fontWeight: 800 }}>
              <span style={{ color: '#fde047' }}>LV.{progress.level}</span>
              <span style={{ color: '#38bdf8' }}>Mastery {progress.fruitMastery[equipped.id] || 1}</span>
              <span style={{ color: '#34d399' }}>Thức tỉnh: {progress.awakenedFruitIds.length}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Games Showcase Grid */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
        <h2 className="font-display" style={{ fontSize: '2rem', margin: 0, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Trophy size={26} color="#facc15" /> CHỌN 1 TRONG 5 TỰA GAME ÔN TẬP ERP
        </h2>
        <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
          Mọi câu trả lời đúng đều cộng Beli, Bounty, Mastery & lưu tiến độ 300 câu!
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: 18,
          marginBottom: 28,
        }}
      >
        {GAMES.map((g) => {
          const fruit = getFruitById(g.accentFruitId);
          return (
            <div
              key={g.route}
              className="bf-card"
              onClick={() => openRoute(g.route)}
              style={{
                cursor: 'pointer',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                borderColor: `${g.color}55`,
              }}
            >
              {/* Card Visual Header */}
              <div
                style={{
                  position: 'relative',
                  height: 140,
                  background: `linear-gradient(135deg, ${g.color}33 0%, #09132b 85%)`,
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 18px',
                }}
              >
                {g.artwork && (
                  <img
                    src={assetUrl(g.artwork)}
                    alt={g.title}
                    style={{
                      position: 'absolute',
                      right: -10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: 155,
                      height: 155,
                      objectFit: 'cover',
                      borderRadius: 20,
                      opacity: 0.85,
                      maskImage: 'linear-gradient(to left, black 55%, transparent 100%)',
                      WebkitMaskImage: 'linear-gradient(to left, black 55%, transparent 100%)',
                    }}
                  />
                )}
                <div style={{ position: 'relative', zIndex: 2, maxWidth: '68%' }}>
                  <span
                    className="badge-pill"
                    style={{ background: g.color, color: '#070d1f', marginBottom: 8 }}
                  >
                    {g.icon} {g.num}
                  </span>
                  <div className="font-display" style={{ fontSize: '1.38rem', lineHeight: 1.22, color: '#ffffff' }}>
                    {g.title}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: 700, marginTop: 3 }}>
                    {g.genre}
                  </div>
                </div>
                <div style={{ position: 'relative', zIndex: 2 }}>
                  <DevilFruitCube fruit={fruit} size={62} />
                </div>
              </div>

              {/* Card Body */}
              <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
                <p style={{ margin: 0, fontSize: '0.88rem', color: '#cbd5e1', lineHeight: 1.55 }}>
                  {g.desc}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.76rem', color: '#94a3b8', fontWeight: 700 }}>{g.subtitle}</span>
                  <button
                    className="bf-btn"
                    style={{ padding: '7px 14px', fontSize: '0.82rem' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      openRoute(g.route);
                    }}
                  >
                    <Play size={14} /> Chơi Ngay
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Chapter Breakdown */}
      <section className="bf-panel" style={{ padding: 20 }}>
        <h3 className="font-display" style={{ fontSize: '1.6rem', margin: '0 0 14px', color: '#7dd3fc' }}>
          BẢN ĐỒ TIẾN ĐỘ 6 CHƯƠNG ERP TRÊN ĐẠI DƯƠNG BLOX FRUITS
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
          {Object.entries(CHAPTER_INFO).map(([chKey, info]) => {
            const chNum = Number(chKey);
            const chQs = ALL_QUESTIONS.filter((q) => q.chapter === chNum);
            const mastered = chQs.filter((q) => {
              const s = progress.questionStats[q.id];
              return s && s.correct > 0 && s.streak >= 1;
            }).length;
            const chPct = chQs.length ? Math.round((mastered / chQs.length) * 100) : 0;

            return (
              <div
                key={chKey}
                style={{
                  padding: 14,
                  borderRadius: 14,
                  background: 'rgba(11, 20, 44, 0.85)',
                  border: `1.5px solid ${info.color}44`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span className="badge-pill" style={{ background: `${info.color}25`, color: info.color }}>
                    {info.sea}
                  </span>
                  <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#cbd5e1' }}>
                    {mastered}/{chQs.length} câu ({chPct}%)
                  </span>
                </div>
                <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#f8fafc', marginBottom: 4 }}>
                  {info.title}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: 8 }}>Đảo: {info.island}</div>
                <div style={{ height: 7, borderRadius: 99, background: '#0f172a', overflow: 'hidden' }}>
                  <div style={{ width: `${chPct}%`, height: '100%', background: info.color, borderRadius: 99 }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

