import React, { useMemo, useState } from 'react';
import { Anchor, ArrowLeft, Compass, Eye, Heart, RotateCcw, Shield, Sparkles, Trophy, Zap } from 'lucide-react';
import { CHAPTER_INFO, getFruitById } from '../data/bloxFruits';
import { ERPQuestion, PlayerProgress } from '../types';
import { ALL_QUESTIONS, buildSmartDeck } from '../utils/questionPool';
import { DevilFruitCube } from '../components/BloxModels';
import { QuestionDiagram } from '../components/QuestionDiagram';
import { sound } from '../utils/sound';

interface GrandLineGameProps {
  progress: PlayerProgress;
  onBack: () => void;
  onRecordAnswer: (qId: number, ok: boolean, beli: number, bounty: number) => void;
  onAddRewards: (beli: number, bounty: number) => void;
  onIslandsCleared: (count: number) => void;
}

interface IslandNode {
  step: number;
  sea: 'First Sea' | 'Second Sea' | 'Third Sea';
  name: string;
  chapter: number;
  color: string;
}

const ISLANDS: IslandNode[] = [
  { step: 1, sea: 'First Sea', name: 'Starter Island', chapter: 1, color: '#38bdf8' },
  { step: 2, sea: 'First Sea', name: 'Jungle', chapter: 1, color: '#38bdf8' },
  { step: 3, sea: 'First Sea', name: 'Marine Fortress', chapter: 2, color: '#34d399' },
  { step: 4, sea: 'First Sea', name: 'Skylands', chapter: 2, color: '#34d399' },
  { step: 5, sea: 'Second Sea', name: 'Kingdom of Rose', chapter: 3, color: '#fb923c' },
  { step: 6, sea: 'Second Sea', name: 'Café Central', chapter: 3, color: '#fb923c' },
  { step: 7, sea: 'Second Sea', name: 'Green Zone', chapter: 4, color: '#facc15' },
  { step: 8, sea: 'Second Sea', name: 'Forgotten Island', chapter: 4, color: '#facc15' },
  { step: 9, sea: 'Third Sea', name: 'Port Town', chapter: 5, color: '#c084fc' },
  { step: 10, sea: 'Third Sea', name: 'Hydra Island', chapter: 5, color: '#c084fc' },
  { step: 11, sea: 'Third Sea', name: 'Floating Turtle', chapter: 6, color: '#f43f5e' },
  { step: 12, sea: 'Third Sea', name: 'Tiki Outpost', chapter: 6, color: '#f43f5e' },
];

export const GrandLineGame: React.FC<GrandLineGameProps> = ({
  progress,
  onBack,
  onRecordAnswer,
  onAddRewards,
  onIslandsCleared,
}) => {
  const fruit = getFruitById(progress.equippedFruitId);
  const [islandIdx, setIslandIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [voyageBeli, setVoyageBeli] = useState(0);
  const [routeRisk, setRouteRisk] = useState<'safe' | 'mirage' | null>(null);
  const [activeQ, setActiveQ] = useState<ERPQuestion | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [usedIds, setUsedIds] = useState<number[]>([]);
  const [skills, setSkills] = useState({ kenHaki: 2, portalWarp: 1, buddhaShield: 1 });
  const [shieldActive, setShieldActive] = useState(false);
  const [status, setStatus] = useState<'sailing' | 'won' | 'lost'>('sailing');

  const currentIsland = ISLANDS[Math.min(islandIdx, ISLANDS.length - 1)];

  const pickQuestionForRoute = (risk: 'safe' | 'mirage') => {
    sound.playClick();
    const chapQs = ALL_QUESTIONS.filter((q) => q.chapter === currentIsland.chapter && !usedIds.includes(q.id));
    let filtered = chapQs.filter((q) => (risk === 'safe' ? q.difficulty <= 2 : q.difficulty >= 2));
    if (filtered.length === 0) filtered = chapQs.length > 0 ? chapQs : ALL_QUESTIONS;
    const deck = buildSmartDeck(filtered, progress.questionStats, 1);
    const chosen = deck[0];
    setUsedIds((prev) => [...prev, chosen.id]);
    setRouteRisk(risk);
    setActiveQ(chosen);
    setPicked(null);
    setEliminated([]);
  };

  const handleAnswer = (optIdx: number) => {
    if (picked !== null || !activeQ || !routeRisk) return;
    setPicked(optIdx);
    const isCorrect = optIdx === activeQ.answer;

    if (isCorrect) {
      sound.playCorrect(islandIdx + 1);
      const reward = routeRisk === 'mirage' ? 280 : 110;
      const bounty = routeRisk === 'mirage' ? 85000 : 30000;
      setVoyageBeli((b) => b + reward);
      onRecordAnswer(activeQ.id, true, reward, bounty);
    } else {
      sound.playWrong();
      onRecordAnswer(activeQ.id, false, 0, 0);
      if (shieldActive) {
        setShieldActive(false);
      } else {
        setHearts((h) => {
          const next = h - 1;
          if (next <= 0) setStatus('lost');
          return next;
        });
      }
    }
  };

  const advanceIsland = () => {
    sound.playClick();
    const nextIdx = islandIdx + 1;
    onIslandsCleared(nextIdx);
    if (nextIdx >= ISLANDS.length) {
      sound.playVictory();
      onAddRewards(1500, 500000);
      setStatus('won');
    } else {
      setIslandIdx(nextIdx);
      setRouteRisk(null);
      setActiveQ(null);
      setPicked(null);
      setEliminated([]);
    }
  };

  const useKenHaki = () => {
    if (skills.kenHaki <= 0 || !activeQ || picked !== null || eliminated.length > 0) return;
    sound.playClick();
    const wrongs = [0, 1, 2, 3].filter((i) => i !== activeQ.answer).sort(() => Math.random() - 0.5).slice(0, 2);
    setEliminated(wrongs);
    setSkills((s) => ({ ...s, kenHaki: s.kenHaki - 1 }));
  };

  const usePortalWarp = () => {
    if (skills.portalWarp <= 0 || !activeQ || picked !== null) return;
    sound.playTransform();
    setSkills((s) => ({ ...s, portalWarp: s.portalWarp - 1 }));
    advanceIsland();
  };

  const useBuddhaShield = () => {
    if (skills.buddhaShield <= 0 || shieldActive) return;
    sound.playTransform();
    setShieldActive(true);
    setSkills((s) => ({ ...s, buddhaShield: s.buddhaShield - 1 }));
  };

  const restartVoyage = () => {
    sound.playClick();
    setIslandIdx(0);
    setHearts(3);
    setVoyageBeli(0);
    setRouteRisk(null);
    setActiveQ(null);
    setPicked(null);
    setEliminated([]);
    setUsedIds([]);
    setSkills({ kenHaki: 2, portalWarp: 1, buddhaShield: 1 });
    setShieldActive(false);
    setStatus('sailing');
  };

  const chInfo = useMemo(() => CHAPTER_INFO[currentIsland.chapter], [currentIsland.chapter]);

  return (
    <div className="container-max" style={{ paddingTop: 20, paddingBottom: 50 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="bf-btn bf-btn-ghost" onClick={onBack}>
            <ArrowLeft size={16} /> Sảnh
          </button>
          <div>
            <h1 className="font-display" style={{ fontSize: '2.05rem', margin: 0, color: '#38bdf8' }}>
              GAME 03: VƯỢT BIỂN GRAND LINE (12 HÒN ĐẢO • 6 CHƯƠNG ERP)
            </h1>
            <div style={{ fontSize: '0.84rem', color: '#94a3b8' }}>
              Lái tàu vượt qua First Sea → Second Sea → Third Sea! Chọn tuyến đường thông minh & dùng kỹ năng Trái Ác Quỷ!
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 4 }}>
            {[1, 2, 3].map((n) => (
              <Heart key={n} size={20} fill={n <= hearts ? '#f43f5e' : 'none'} color={n <= hearts ? '#f43f5e' : '#475569'} />
            ))}
          </div>
          <span className="badge-pill" style={{ background: 'rgba(16,185,129,0.2)', color: '#6ee7b7' }}>
            Kho báu chuyến đi: +${voyageBeli}
          </span>
        </div>
      </div>

      {/* 12-Island Sea Map */}
      <div className="bf-panel" style={{ padding: 18, marginBottom: 18 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
          {ISLANDS.map((isl, idx) => {
            const cleared = idx < islandIdx || status === 'won';
            const current = idx === islandIdx && status === 'sailing';
            return (
              <div
                key={isl.step}
                style={{
                  padding: '10px 12px',
                  borderRadius: 12,
                  border: `2px solid ${current ? '#facc15' : cleared ? '#10b981' : 'rgba(148,163,184,0.2)'}`,
                  background: current
                    ? 'rgba(250,204,21,0.16)'
                    : cleared
                    ? 'rgba(16,185,129,0.14)'
                    : 'rgba(15,23,42,0.65)',
                  opacity: idx > islandIdx ? 0.65 : 1,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', fontWeight: 800 }}>
                  <span style={{ color: isl.color }}>{isl.sea}</span>
                  <span style={{ color: '#94a3b8' }}>Ch.{isl.chapter}</span>
                </div>
                <div style={{ fontWeight: 800, fontSize: '0.84rem', marginTop: 4, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: 5 }}>
                  {current ? <Anchor size={14} color="#facc15" /> : null}
                  {isl.step}. {isl.name}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Skills Bar */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
        <button className="bf-btn bf-btn-cyan" style={{ padding: '7px 13px', fontSize: '0.8rem' }} disabled={skills.kenHaki <= 0 || !activeQ || picked !== null || eliminated.length > 0} onClick={useKenHaki}>
          <Eye size={15} /> Ken Haki 50/50 ({skills.kenHaki})
        </button>
        <button className="bf-btn bf-btn-ghost" style={{ padding: '7px 13px', fontSize: '0.8rem' }} disabled={skills.portalWarp <= 0 || !activeQ || picked !== null} onClick={usePortalWarp}>
          <Zap size={15} /> Trái Portal: Dịch Chuyển Qua Đảo ({skills.portalWarp})
        </button>
        <button className="bf-btn" style={{ padding: '7px 13px', fontSize: '0.8rem' }} disabled={skills.buddhaShield <= 0 || shieldActive} onClick={useBuddhaShield}>
          <Shield size={15} /> {shieldActive ? 'Khiên Buddha ĐANG BẬT!' : `Khiên Buddha (${skills.buddhaShield})`}
        </button>
      </div>

      {/* Main Stage */}
      {status !== 'sailing' ? (
        <div className="bf-panel" style={{ padding: 30, textAlign: 'center' }}>
          <Trophy size={48} color={status === 'won' ? '#facc15' : '#fb7185'} />
          <h2 className="font-display" style={{ fontSize: '2.3rem', margin: '10px 0 6px', color: status === 'won' ? '#fde047' : '#fda4af' }}>
            {status === 'won' ? 'CHINH PHỤC TOÀN BỘ 3 VÙNG BIỂN GRAND LINE!' : 'TÀU HẢI TẶC ĐÃ CHÌM GIỮA BÃO!'}
          </h2>
          <p style={{ color: '#cbd5e1' }}>
            {status === 'won'
              ? `Bạn đã vượt qua cả 12 hòn đảo & 6 chương ERP! Nhận Rương Kho Báu +$1,500 Beli & +500K Bounty!`
              : `Bạn đã đi đến Đảo #${islandIdx + 1} (${currentIsland.name}) và thu về $${voyageBeli} Beli.`}
          </p>
          <button className="bf-btn" style={{ marginTop: 14 }} onClick={restartVoyage}>
            <RotateCcw size={16} /> Ra Khơi Chuyến Mới
          </button>
        </div>
      ) : !activeQ ? (
        <div className="bf-panel" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
            <DevilFruitCube fruit={fruit} size={64} />
            <div>
              <span className="badge-pill" style={{ background: `${currentIsland.color}26`, color: currentIsland.color }}>
                ĐẢO {currentIsland.step}/12 • {currentIsland.sea}
              </span>
              <h2 className="font-display" style={{ fontSize: '1.9rem', margin: '4px 0 2px', color: '#fff' }}>
                Cập Bến: {currentIsland.name}
              </h2>
              <div style={{ fontSize: '0.86rem', color: '#94a3b8' }}>Chủ đề ERP: {chInfo?.title}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
            <button
              className="bf-card"
              onClick={() => pickQuestionForRoute('safe')}
              style={{ padding: 20, textAlign: 'left', cursor: 'pointer', borderColor: '#38bdf8' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge-pill" style={{ background: 'rgba(56,189,248,0.2)', color: '#7dd3fc' }}>
                  <Compass size={13} /> HẢI TRÌNH AN TOÀN
                </span>
                <strong style={{ color: '#6ee7b7' }}>+$110 Beli</strong>
              </div>
              <div className="font-display" style={{ fontSize: '1.45rem', color: '#fff', marginTop: 10 }}>
                Bến Cảng Bình Yên (Mức 1–2)
              </div>
              <p style={{ fontSize: '0.84rem', color: '#94a3b8', margin: '6px 0 0' }}>
                Câu hỏi ERP cơ bản đến trung bình thuộc Chương {currentIsland.chapter}. Tỷ lệ vượt đảo an toàn cao!
              </p>
            </button>

            <button
              className="bf-card"
              onClick={() => pickQuestionForRoute('mirage')}
              style={{ padding: 20, textAlign: 'left', cursor: 'pointer', borderColor: '#facc15' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge-pill" style={{ background: 'rgba(250,204,21,0.22)', color: '#fde047' }}>
                  <Sparkles size={13} /> ĐẢO ẢO ẢNH (MIRAGE)
                </span>
                <strong style={{ color: '#fde047' }}>+$280 Beli (x2.5)</strong>
              </div>
              <div className="font-display" style={{ fontSize: '1.45rem', color: '#fde047', marginTop: 10 }}>
                Vòng Xoáy Bão Tố (Mức 2–3)
              </div>
              <p style={{ fontSize: '0.84rem', color: '#cbd5e1', margin: '6px 0 0' }}>
                Thử thách câu hỏi ERP khó hơn của Chương {currentIsland.chapter} để mở Rương Thần Thoại & Bounty khủng!
              </p>
            </button>
          </div>
        </div>
      ) : (
        <div className="bf-panel" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <span className="badge-pill" style={{ background: routeRisk === 'mirage' ? 'rgba(250,204,21,0.24)' : 'rgba(56,189,248,0.22)', color: routeRisk === 'mirage' ? '#fde047' : '#7dd3fc' }}>
                {routeRisk === 'mirage' ? '⚡ MIRAGE ISLAND' : '⚓ HẢI TRÌNH AN TOÀN'}
              </span>
              <span className="badge-pill" style={{ background: 'rgba(148,163,184,0.2)', color: '#e2e8f0' }}>
                Câu #{activeQ.id} • Chương {activeQ.chapter} • Mức {activeQ.difficulty}
              </span>
            </div>
          </div>

          <div style={{ fontSize: '1.08rem', fontWeight: 800, lineHeight: 1.5, color: '#fff', marginBottom: 10 }}>
            {activeQ.question}
          </div>

          <QuestionDiagram images={activeQ.images} />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 10, marginTop: 12 }}>
            {activeQ.options.map((opt, idx) => {
              const isElim = eliminated.includes(idx);
              let cls = 'bf-option';
              if (isElim) cls += ' eliminated';
              if (picked !== null) {
                if (idx === activeQ.answer) cls += ' correct';
                else if (idx === picked) cls += ' wrong';
              }
              return (
                <button key={idx} className={cls} disabled={picked !== null || isElim} onClick={() => handleAnswer(idx)}>
                  <strong style={{ color: '#7dd3fc' }}>{String.fromCharCode(65 + idx)}.</strong>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, flexWrap: 'wrap', gap: 10 }}>
              <span style={{ fontWeight: 800, color: picked === activeQ.answer ? '#6ee7b7' : '#fda4af' }}>
                {picked === activeQ.answer
                  ? '✅ Chuẩn xác! Tàu hải tặc sẵn sàng tiến tới hòn đảo tiếp theo!'
                  : `❌ Đáp án đúng là ${String.fromCharCode(65 + activeQ.answer)}!`}
              </span>
              <button className="bf-btn bf-btn-cyan" onClick={advanceIsland}>
                Ra Khơi Tới Đảo Tiếp Theo →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

