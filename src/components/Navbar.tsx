import React from 'react';
import { BarChart3, BookOpen, Coins, Home, Shield, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { GameRoute, PlayerProgress } from '../types';
import { getFruitById } from '../data/bloxFruits';
import { DevilFruitCube } from './BloxModels';
import { sound } from '../utils/sound';

interface NavbarProps {
  route: GameRoute;
  onNavigate: (r: GameRoute) => void;
  progress: PlayerProgress;
  onToggleSound: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ route, onNavigate, progress, onToggleSound }) => {
  const equipped = getFruitById(progress.equippedFruitId);
  const wrongCount = Object.values(progress.questionStats).filter(
    (s) => s.lastResult === 'wrong' || (s.wrong > 0 && s.streak === 0)
  ).length;

  const go = (r: GameRoute) => {
    sound.playClick();
    onNavigate(r);
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 40,
        background: 'rgba(7, 13, 31, 0.88)',
        backdropFilter: 'blur(14px)',
        borderBottom: '2px solid rgba(56, 189, 248, 0.22)',
      }}
    >
      <div
        className="container-max"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          paddingTop: 10,
          paddingBottom: 10,
          flexWrap: 'wrap',
        }}
      >
        {/* Brand */}
        <button
          onClick={() => go('lobby')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#fff',
            padding: 0,
          }}
        >
          <DevilFruitCube fruit={equipped} size={42} />
          <div style={{ textAlign: 'left' }}>
            <div
              className="font-display"
              style={{
                fontSize: '1.55rem',
                lineHeight: 1,
                background: 'linear-gradient(90deg, #fde047, #38bdf8, #fb7185)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              BLOX FRUITS × ERP 300
            </div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700 }}>
              LV.{progress.level} • {equipped.name} {progress.awakenedFruitIds.includes(equipped.id) ? 'V2' : ''} (Mastery {progress.fruitMastery[equipped.id] || 1})
            </div>
          </div>
        </button>

        {/* Nav Links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`bf-btn ${route === 'lobby' ? 'bf-btn-cyan' : 'bf-btn-ghost'}`}
            style={{ padding: '7px 13px', fontSize: '0.84rem' }}
            onClick={() => go('lobby')}
          >
            <Home size={16} /> Sảnh 5 Game
          </button>
          <button
            className={`bf-btn ${route === 'progress' ? 'bf-btn-cyan' : 'bf-btn-ghost'}`}
            style={{ padding: '7px 13px', fontSize: '0.84rem' }}
            onClick={() => go('progress')}
          >
            <BarChart3 size={16} /> Tiến Độ
            {wrongCount > 0 && (
              <span
                style={{
                  background: '#f43f5e',
                  color: '#fff',
                  borderRadius: 99,
                  padding: '1px 7px',
                  fontSize: '0.72rem',
                  fontWeight: 900,
                }}
              >
                {wrongCount}
              </span>
            )}
          </button>
          <button
            className={`bf-btn ${route === 'collection' ? 'bf-btn-cyan' : 'bf-btn-ghost'}`}
            style={{ padding: '7px 13px', fontSize: '0.84rem' }}
            onClick={() => go('collection')}
          >
            <Sparkles size={16} /> Kho Trái & Biến Hình
          </button>
          <button
            className={`bf-btn ${route === 'codex' ? 'bf-btn-cyan' : 'bf-btn-ghost'}`}
            style={{ padding: '7px 13px', fontSize: '0.84rem' }}
            onClick={() => go('codex')}
          >
            <BookOpen size={16} /> Sổ Tay 300 Câu
          </button>
        </nav>

        {/* Player Stats */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 12,
              background: 'rgba(16, 185, 129, 0.16)',
              border: '1.5px solid rgba(16, 185, 129, 0.4)',
              fontWeight: 800,
              fontSize: '0.86rem',
              color: '#6ee7b7',
            }}
            title="Tiền Beli dùng để mở khóa Trái Ác Quỷ"
          >
            <Coins size={16} /> ${progress.beli.toLocaleString()}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 12,
              background: 'rgba(244, 63, 94, 0.16)',
              border: '1.5px solid rgba(244, 63, 94, 0.4)',
              fontWeight: 800,
              fontSize: '0.86rem',
              color: '#fda4af',
            }}
            title="Bounty (Tiền Truy Nã Hải Tặc)"
          >
            <Shield size={16} /> {(progress.bounty / 1000000).toFixed(2)}M
          </div>
          <button
            onClick={onToggleSound}
            className="bf-btn bf-btn-ghost"
            style={{ padding: '7px 10px' }}
            title={progress.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          >
            {progress.soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
        </div>
      </div>
    </header>
  );
};

