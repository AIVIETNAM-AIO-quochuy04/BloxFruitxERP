import React, { useState } from 'react';
import { Check, Lock, Sparkles, Zap, ShoppingBag } from 'lucide-react';
import { DEVIL_FRUITS, RARITY_COLORS } from '../data/bloxFruits';
import { PlayerProgress } from '../types';
import { CharacterAvatar, DevilFruitCube } from './BloxModels';
import { sound } from '../utils/sound';
import { assetUrl } from '../utils/assetUrl';

interface CollectionViewProps {
  progress: PlayerProgress;
  onEquip: (fruitId: string) => void;
  onUnlock: (fruitId: string, cost: number) => boolean;
}

export const CollectionView: React.FC<CollectionViewProps> = ({ progress, onEquip, onUnlock }) => {
  const [selectedId, setSelectedId] = useState(progress.equippedFruitId);
  const [previewTransformed, setPreviewTransformed] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  const selectedFruit = DEVIL_FRUITS.find((f) => f.id === selectedId) || DEVIL_FRUITS[0];
  const isUnlocked = progress.unlockedFruitIds.includes(selectedFruit.id);
  const isEquipped = progress.equippedFruitId === selectedFruit.id;
  const isAwakened = progress.awakenedFruitIds.includes(selectedFruit.id);
  const mastery = progress.fruitMastery[selectedFruit.id] || 0;
  const rarityStyle = RARITY_COLORS[selectedFruit.rarity];

  const handleBuy = () => {
    if (progress.beli < selectedFruit.costBeli) {
      sound.playWrong();
      setMessage(`Chưa đủ Beli! Cần thêm $${(selectedFruit.costBeli - progress.beli).toLocaleString()} Beli từ việc giải câu ERP.`);
      return;
    }
    const ok = onUnlock(selectedFruit.id, selectedFruit.costBeli);
    if (ok) {
      sound.playTransform();
      setMessage(`🎉 Đã mở khóa & trang bị ${selectedFruit.viName}!`);
    }
  };

  return (
    <div className="container-max" style={{ paddingTop: 24, paddingBottom: 48 }}>
      <div style={{ marginBottom: 20 }}>
        <h1 className="font-display" style={{ fontSize: '2.3rem', margin: 0, color: '#fde047' }}>
          KHO TRÁI ÁC QUỶ & DẠNG BIẾN HÌNH BLOX FRUITS
        </h1>
        <p style={{ margin: '6px 0 0', color: '#94a3b8' }}>
          Trả lời câu hỏi ERP ở 5 tựa game để kiếm Beli, mở khóa Trái Thần Thoại (Dragon, Kitsune, Leopard, T-Rex, Dough, Buddha) và thức tỉnh kỹ năng V2!
        </p>
      </div>

      {message && (
        <div
          className="bf-panel"
          style={{
            padding: '12px 16px',
            marginBottom: 18,
            borderColor: '#facc15',
            color: '#fef08a',
            fontWeight: 700,
          }}
        >
          {message}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1.15fr) minmax(300px, 1fr)', gap: 22 }}>
        {/* Left: Fruit Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))', gap: 14, alignContent: 'start' }}>
          {DEVIL_FRUITS.map((fruit) => {
            const owned = progress.unlockedFruitIds.includes(fruit.id);
            const active = selectedId === fruit.id;
            const equipped = progress.equippedFruitId === fruit.id;
            const rStyle = RARITY_COLORS[fruit.rarity];

            return (
              <button
                key={fruit.id}
                onClick={() => {
                  sound.playClick();
                  setSelectedId(fruit.id);
                  setMessage(null);
                }}
                className="bf-card"
                style={{
                  padding: 14,
                  textAlign: 'center',
                  cursor: 'pointer',
                  position: 'relative',
                  borderColor: active ? fruit.primaryColor : equipped ? '#facc15' : undefined,
                  boxShadow: active ? `0 0 24px ${fruit.glowColor}` : undefined,
                  opacity: owned ? 1 : 0.82,
                }}
              >
                {equipped && (
                  <span
                    className="badge-pill"
                    style={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      background: '#facc15',
                      color: '#0f172a',
                      fontSize: '0.64rem',
                    }}
                  >
                    ĐANG DÙNG
                  </span>
                )}
                {!owned && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 8,
                      left: 8,
                      color: '#94a3b8',
                    }}
                  >
                    <Lock size={15} />
                  </span>
                )}

                <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8, marginBottom: 6 }}>
                  <DevilFruitCube fruit={fruit} size={74} glowing={owned || active} />
                </div>

                <div style={{ fontWeight: 900, fontSize: '1rem', color: '#f8fafc' }}>{fruit.name}</div>
                <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginBottom: 6 }}>{fruit.viName}</div>
                <span
                  className="badge-pill"
                  style={{ background: rStyle.bg, border: `1px solid ${rStyle.border}`, color: rStyle.text }}
                >
                  {fruit.rarity}
                </span>
                <div style={{ marginTop: 6, fontSize: '0.78rem', fontWeight: 800, color: owned ? '#6ee7b7' : '#fde047' }}>
                  {owned ? `Mastery ${progress.fruitMastery[fruit.id] || 1}` : `$${fruit.costBeli.toLocaleString()} Beli`}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Detailed Character & Transformation Showcase */}
        <div className="bf-panel" style={{ padding: 22, alignSelf: 'start' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div>
              <span
                className="badge-pill"
                style={{ background: rarityStyle.bg, border: `1px solid ${rarityStyle.border}`, color: rarityStyle.text }}
              >
                {selectedFruit.rarity} • {selectedFruit.type}
              </span>
              <h2 className="font-display" style={{ fontSize: '2rem', margin: '6px 0 0', color: selectedFruit.secondaryColor }}>
                {selectedFruit.name} — {selectedFruit.viName}
              </h2>
            </div>

            <button
              className="bf-btn bf-btn-ghost"
              style={{ fontSize: '0.8rem', padding: '7px 12px' }}
              onClick={() => {
                sound.playTransform();
                setPreviewTransformed((v) => !v);
              }}
            >
              <Zap size={15} /> {previewTransformed ? 'Xem Dạng Thường' : 'Xem Dạng Biến Hình'}
            </button>
          </div>

          {/* Model Preview Stage */}
          <div
            style={{
              marginTop: 16,
              borderRadius: 16,
              padding: 20,
              background: `radial-gradient(circle at center, ${selectedFruit.glowColor}33 0%, rgba(7, 13, 31, 0.96) 74%)`,
              border: `2px solid ${selectedFruit.primaryColor}66`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            {previewTransformed && selectedFruit.portraitUrl ? (
              <div style={{ position: 'relative' }}>
                <img
                  src={assetUrl(selectedFruit.portraitUrl)}
                  alt={selectedFruit.transformName}
                  className="bf-float-fast"
                  style={{
                    width: 196,
                    height: 196,
                    objectFit: 'cover',
                    borderRadius: 20,
                    border: `3px solid ${selectedFruit.secondaryColor}`,
                    boxShadow: `0 0 32px ${selectedFruit.glowColor}`,
                  }}
                />
                <span
                  className="badge-pill"
                  style={{
                    position: 'absolute',
                    bottom: -10,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: `linear-gradient(90deg, ${selectedFruit.primaryColor}, ${selectedFruit.secondaryColor})`,
                    color: '#0f172a',
                    whiteSpace: 'nowrap',
                  }}
                >
                  ⚡ {selectedFruit.transformName}
                </span>
              </div>
            ) : (
              <CharacterAvatar fruit={selectedFruit} transformed={previewTransformed} size={196} />
            )}

            <div style={{ textAlign: 'center' }}>
              <DevilFruitCube fruit={selectedFruit} size={96} />
              <div style={{ marginTop: 8, fontSize: '0.8rem', fontWeight: 800, color: '#cbd5e1' }}>
                Model Trái Ác Quỷ
              </div>
              {isAwakened && (
                <div className="badge-pill" style={{ marginTop: 6, background: '#facc15', color: '#0f172a' }}>
                  <Sparkles size={12} /> ĐÃ THỨC TỈNH V2
                </div>
              )}
            </div>
          </div>

          {/* Passive & Transformation Bonus */}
          <div style={{ marginTop: 18, display: 'grid', gap: 10 }}>
            <div style={{ padding: 12, borderRadius: 12, background: 'rgba(15,23,42,0.75)', border: '1px solid rgba(148,163,184,0.2)' }}>
              <div style={{ fontSize: '0.78rem', color: '#7dd3fc', fontWeight: 800 }}>HIỆU ỨNG BIẾN HÌNH ({selectedFruit.transformTitle})</div>
              <div style={{ fontSize: '0.92rem', color: '#f8fafc', fontWeight: 700, marginTop: 3 }}>{selectedFruit.transformBonus}</div>
              <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: 4 }}>{selectedFruit.passiveDesc}</div>
            </div>

            {/* 5 Moveset Z X C V F */}
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#fde047', marginBottom: 8 }}>
                BỘ CHIÊU THỨC BLOX FRUITS (Mastery {mastery})
              </div>
              <div style={{ display: 'grid', gap: 6 }}>
                {selectedFruit.moves.map((m) => (
                  <div
                    key={m.key}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 10px',
                      borderRadius: 10,
                      background: 'rgba(15,23,42,0.7)',
                      border: '1px solid rgba(148,163,184,0.16)',
                    }}
                  >
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        background: selectedFruit.primaryColor,
                        color: '#0f172a',
                        fontWeight: 900,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {m.key}
                    </span>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.86rem' }}>{m.name}</div>
                      <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>{m.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Button */}
            <div style={{ marginTop: 8 }}>
              {isEquipped ? (
                <button className="bf-btn bf-btn-ghost" style={{ width: '100%' }} disabled>
                  <Check size={17} /> Đang Trang Bị Trái Này
                </button>
              ) : isUnlocked ? (
                <button
                  className="bf-btn bf-btn-cyan"
                  style={{ width: '100%' }}
                  onClick={() => {
                    sound.playTransform();
                    onEquip(selectedFruit.id);
                    setMessage(`⚔️ Đã trang bị ${selectedFruit.viName}!`);
                  }}
                >
                  <Zap size={17} /> Trang Bị {selectedFruit.name}
                </button>
              ) : (
                <button className="bf-btn" style={{ width: '100%' }} onClick={handleBuy}>
                  <ShoppingBag size={17} /> Mở Khóa Với ${selectedFruit.costBeli.toLocaleString()} Beli
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

