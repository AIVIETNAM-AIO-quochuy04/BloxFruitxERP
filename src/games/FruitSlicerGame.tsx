import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Flame, Heart, Play, RotateCcw, Sparkles, Trophy, Zap } from 'lucide-react';
import { DEVIL_FRUITS, getFruitById } from '../data/bloxFruits';
import { GameFilterConfig, PlayerProgress } from '../types';
import { buildSmartDeck, getFilteredQuestions } from '../utils/questionPool';
import { DevilFruitCube } from '../components/BloxModels';
import { FilterBar } from '../components/FilterBar';
import { QuestionDiagram } from '../components/QuestionDiagram';
import { sound } from '../utils/sound';

interface FruitSlicerGameProps {
  progress: PlayerProgress;
  initialFilter?: GameFilterConfig;
  onBack: () => void;
  onRecordAnswer: (qId: number, ok: boolean, beli: number, bounty: number) => void;
  onBestScore: (score: number) => void;
}

interface FloatingFruit {
  idx: number;
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  fruit: typeof DEVIL_FRUITS[number];
  sliced: boolean;
}

export const FruitSlicerGame: React.FC<FruitSlicerGameProps> = ({
  progress,
  initialFilter,
  onBack,
  onRecordAnswer,
  onBestScore,
}) => {
  const equipped = getFruitById(progress.equippedFruitId);
  const [filter, setFilter] = useState<GameFilterConfig>(
    initialFilter || { chapter: 'all', onlyWrong: false, difficulty: 'all' }
  );
  const [phase, setPhase] = useState<'ready' | 'playing' | 'gameover'>('ready');
  const [deck, setDeck] = useState(() => buildSmartDeck(getFilteredQuestions(filter, progress.questionStats), progress.questionStats));
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(14);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [slashFx, setSlashFx] = useState<{ x: number; y: number; color: string } | null>(null);
  const [orbs, setOrbs] = useState<FloatingFruit[]>([]);

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const wrongCount = useMemo(
    () =>
      Object.values(progress.questionStats).filter(
        (s) => s.lastResult === 'wrong' || (s.wrong > 0 && s.streak === 0)
      ).length,
    [progress.questionStats]
  );
  const pool = useMemo(() => getFilteredQuestions(filter, progress.questionStats), [filter, progress.questionStats]);
  const currentQ = deck[qIdx % deck.length];

  const baseRoundTime = equipped.id === 'ice' ? 17 : 14;
  const hakiSlowMo = combo >= 3;

  const spawnOrbs = () => {
    const pickFruits = [DEVIL_FRUITS[0], DEVIL_FRUITS[4], DEVIL_FRUITS[7], DEVIL_FRUITS[8]];
    const created: FloatingFruit[] = [0, 1, 2, 3].map((i) => ({
      idx: i,
      label: String.fromCharCode(65 + i),
      x: 14 + i * 22 + Math.random() * 4,
      y: 25 + (i % 2) * 32 + Math.random() * 12,
      vx: (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 10),
      vy: (Math.random() > 0.5 ? 1 : -1) * (8 + Math.random() * 10),
      fruit: pickFruits[i],
      sliced: false,
    }));
    setOrbs(created);
  };

  const startGame = () => {
    sound.playTransform();
    setDeck(buildSmartDeck(pool, progress.questionStats));
    setQIdx(0);
    setScore(0);
    setCombo(0);
    setLives(3);
    setTimeLeft(baseRoundTime);
    setFeedback(null);
    spawnOrbs();
    setPhase('playing');
  };

  // Smooth 60fps floating physics inside arena
  useEffect(() => {
    if (phase !== 'playing' || feedback) return;
    lastTimeRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;
      const speedScale = hakiSlowMo ? 0.58 : 1;

      setOrbs((prev) =>
        prev.map((o) => {
          let nx = o.x + o.vx * dt * speedScale;
          let ny = o.y + o.vy * dt * speedScale;
          let nvx = o.vx;
          let nvy = o.vy;
          if (nx < 8 || nx > 88) {
            nvx = -nvx;
            nx = Math.max(8, Math.min(88, nx));
          }
          if (ny < 14 || ny > 78) {
            nvy = -nvy;
            ny = Math.max(14, Math.min(78, ny));
          }
          return { ...o, x: nx, y: ny, vx: nvx, vy: nvy };
        })
      );

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, feedback, hakiSlowMo]);

  // Countdown timer per question
  useEffect(() => {
    if (phase !== 'playing' || feedback) return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          handleTimeout();
          return 0;
        }
        return Number((prev - 0.1).toFixed(1));
      });
    }, 100);
    return () => clearInterval(t);
  }, [phase, feedback, qIdx]);

  // Keyboard shortcuts 1-4 / A-D
  useEffect(() => {
    if (phase !== 'playing' || feedback) return;
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
      const idx = map[e.key.toLowerCase()];
      if (idx !== undefined) {
        const orb = orbs[idx];
        if (orb) handleSlice(orb);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, feedback, orbs, currentQ]);

  const advanceNext = (nextLives: number, nextScore: number) => {
    if (nextLives <= 0) {
      onBestScore(nextScore);
      setPhase('gameover');
      return;
    }
    setFeedback(null);
    setQIdx((i) => i + 1);
    setTimeLeft(baseRoundTime);
    spawnOrbs();
  };

  const handleTimeout = () => {
    if (!currentQ) return;
    sound.playWrong();
    onRecordAnswer(currentQ.id, false, 0, 0);
    const nextLives = lives - 1;
    setLives(nextLives);
    setCombo(0);
    setFeedback({
      text: `⏱️ Hết giờ! Trái đúng là ${String.fromCharCode(65 + currentQ.answer)}. ${currentQ.options[currentQ.answer]}`,
      ok: false,
    });
    setTimeout(() => advanceNext(nextLives, score), 1400);
  };

  const handleSlice = (orb: FloatingFruit) => {
    if (feedback || !currentQ || phase !== 'playing') return;
    sound.playSlash();
    setSlashFx({ x: orb.x, y: orb.y, color: orb.fruit.secondaryColor });
    setTimeout(() => setSlashFx(null), 350);

    const isCorrect = orb.idx === currentQ.answer;
    if (isCorrect) {
      const nextCombo = combo + 1;
      const speedBonus = Math.round(timeLeft * (equipped.id === 'leopard' ? 20 : 14));
      const gain = (120 + speedBonus) * (nextCombo >= 3 ? 2 : 1);
      const nextScore = score + gain;
      setCombo(nextCombo);
      setScore(nextScore);
      sound.playCorrect(nextCombo);
      onRecordAnswer(currentQ.id, true, 90 + Math.min(80, nextCombo * 15), 25000);
      setFeedback({ text: `⚔️ CHÉM CHUẨN! +${gain} điểm (Combo x${nextCombo})`, ok: true });
      setTimeout(() => advanceNext(lives, nextScore), 700);
    } else {
      sound.playWrong();
      onRecordAnswer(currentQ.id, false, 0, 0);
      const nextLives = lives - 1;
      setLives(nextLives);
      setCombo(0);
      setFeedback({
        text: `💥 Chém trúng Trái Bom! Đáp án đúng: ${String.fromCharCode(65 + currentQ.answer)}`,
        ok: false,
      });
      setTimeout(() => advanceNext(nextLives, score), 1300);
    }
  };

  return (
    <div className="container-max" style={{ paddingTop: 20, paddingBottom: 48 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="bf-btn bf-btn-ghost" onClick={onBack}>
            <ArrowLeft size={16} /> Sảnh
          </button>
          <div>
            <h1 className="font-display" style={{ fontSize: '2.05rem', margin: 0, color: '#f59e0b' }}>
              GAME 04: CHÉM TRÁI ÁC QUỶ SIÊU TỐC (ARCADE)
            </h1>
            <div style={{ fontSize: '0.84rem', color: '#94a3b8' }}>
              Chém (click hoặc nhấn phím A/B/C/D) đúng Trái Ác Quỷ đang bay mang đáp án ERP trước khi hết giờ!
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 4 }}>
            {[1, 2, 3].map((n) => (
              <Heart key={n} size={20} fill={n <= lives ? '#f43f5e' : 'none'} color={n <= lives ? '#f43f5e' : '#475569'} />
            ))}
          </div>
          <span className="badge-pill" style={{ background: 'rgba(245,158,11,0.22)', color: '#fde047' }}>
            Điểm: {score}
          </span>
          <span className="badge-pill" style={{ background: 'rgba(56,189,248,0.2)', color: '#7dd3fc' }}>
            <Flame size={13} /> Combo x{combo}
          </span>
        </div>
      </div>

      {phase === 'ready' && (
        <>
          <FilterBar filter={filter} onChange={setFilter} wrongCount={wrongCount} poolSize={pool.length} />
          <div className="bf-panel" style={{ padding: 32, textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginBottom: 14 }}>
              <DevilFruitCube fruit={DEVIL_FRUITS[6]} size={78} className="bf-float" />
              <DevilFruitCube fruit={DEVIL_FRUITS[7]} size={78} className="bf-float-fast" />
              <DevilFruitCube fruit={DEVIL_FRUITS[8]} size={78} className="bf-float" />
            </div>
            <h2 className="font-display" style={{ fontSize: '2.2rem', margin: 0, color: '#fde047' }}>
              SẴN SÀNG CHÉM TRÁI ÁC QUỶ?
            </h2>
            <p style={{ color: '#cbd5e1', maxWidth: 560, margin: '8px auto 18px' }}>
              Mỗi câu ERP sẽ tung 4 Trái Ác Quỷ A, B, C, D bay lượn trên bầu trời. Đạt Combo ≥ 3 sẽ kích hoạt <strong>Haki Làm Chậm Thời Gian (x2 Điểm)</strong>!
            </p>
            <button className="bf-btn" onClick={startGame}>
              <Play size={17} /> Bắt Đầu Chém Ngay!
            </button>
          </div>
        </>
      )}

      {phase === 'gameover' && (
        <div className="bf-panel" style={{ padding: 32, textAlign: 'center' }}>
          <Trophy size={48} color="#facc15" />
          <h2 className="font-display" style={{ fontSize: '2.3rem', margin: '8px 0 4px', color: '#fde047' }}>
            KẾT THÚC MÀN CHÉM!
          </h2>
          <p style={{ color: '#cbd5e1', fontSize: '1.05rem' }}>
            Tổng điểm đạt được: <strong>{score}</strong> • Kỷ lục của bạn: <strong>{Math.max(score, progress.highScores.slicerBestScore)}</strong>
          </p>
          <button className="bf-btn" style={{ marginTop: 12 }} onClick={startGame}>
            <RotateCcw size={16} /> Chơi Lại
          </button>
        </div>
      )}

      {phase === 'playing' && currentQ && (
        <>
          {/* Question & Option Legend */}
          <div className="bf-panel" style={{ padding: 16, marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="badge-pill" style={{ background: 'rgba(56,189,248,0.2)', color: '#7dd3fc' }}>
                Câu #{currentQ.id} • Chương {currentQ.chapter}
              </span>
              {hakiSlowMo && (
                <span className="badge-pill" style={{ background: 'rgba(14,165,233,0.25)', color: '#7dd3fc' }}>
                  <Zap size={12} /> HAKI LÀM CHẬM x2 ĐIỂM
                </span>
              )}
              <span style={{ fontWeight: 900, color: timeLeft < 4 ? '#fb7185' : '#fde047' }}>
                ⏱ {timeLeft.toFixed(1)}s
              </span>
            </div>

            {/* Timer bar */}
            <div style={{ height: 7, borderRadius: 99, background: '#0f172a', overflow: 'hidden', marginBottom: 10 }}>
              <div
                style={{
                  width: `${(timeLeft / baseRoundTime) * 100}%`,
                  height: '100%',
                  background: timeLeft < 4 ? '#f43f5e' : 'linear-gradient(90deg, #38bdf8, #facc15)',
                  transition: 'width 0.1s linear',
                }}
              />
            </div>

            <div style={{ fontSize: '1.04rem', fontWeight: 800, color: '#fff', lineHeight: 1.45 }}>
              {currentQ.question}
            </div>
            <QuestionDiagram images={currentQ.images} />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 8, marginTop: 10 }}>
              {currentQ.options.map((opt, i) => (
                <div
                  key={i}
                  onClick={() => orbs[i] && handleSlice(orbs[i])}
                  style={{
                    padding: '8px 11px',
                    borderRadius: 10,
                    cursor: 'pointer',
                    background:
                      feedback && i === currentQ.answer
                        ? 'rgba(16,185,129,0.24)'
                        : 'rgba(15,23,42,0.75)',
                    border: `1.5px solid ${feedback && i === currentQ.answer ? '#10b981' : 'rgba(148,163,184,0.24)'}`,
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    color: '#e2e8f0',
                  }}
                >
                  <strong style={{ color: '#fde047', marginRight: 6 }}>{String.fromCharCode(65 + i)}.</strong>
                  {opt}
                </div>
              ))}
            </div>
          </div>

          {/* Sky Slicing Arena */}
          <div
            className="bf-panel"
            style={{
              position: 'relative',
              height: 290,
              overflow: 'hidden',
              background: hakiSlowMo
                ? 'radial-gradient(circle at center, rgba(14,165,233,0.32), #050b1e 75%)'
                : 'linear-gradient(180deg, #0c1d46 0%, #071026 75%, #0ea5e933 100%)',
              borderColor: hakiSlowMo ? '#38bdf8' : 'rgba(245,158,11,0.45)',
              cursor: 'crosshair',
              userSelect: 'none',
            }}
          >
            {/* Ocean Wave Footer */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: 36,
                background: 'linear-gradient(180deg, rgba(14,165,233,0.22), rgba(2,132,199,0.45))',
                borderTop: '2px solid rgba(125,211,252,0.4)',
              }}
            />

            {orbs.map((orb) => (
              <button
                key={orb.idx}
                onClick={() => handleSlice(orb)}
                style={{
                  position: 'absolute',
                  left: `${orb.x}%`,
                  top: `${orb.y}%`,
                  transform: 'translate(-50%, -50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'crosshair',
                  padding: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
                title={`Chém Trái ${orb.label}`}
              >
                <div style={{ position: 'relative' }}>
                  <DevilFruitCube fruit={orb.fruit} size={82} />
                  <span
                    className="font-display"
                    style={{
                      position: 'absolute',
                      top: -6,
                      right: -6,
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      background: '#facc15',
                      color: '#0f172a',
                      border: '2px solid #0f172a',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.15rem',
                    }}
                  >
                    {orb.label}
                  </span>
                </div>
              </button>
            ))}

            {slashFx && (
              <div
                style={{
                  position: 'absolute',
                  left: `${slashFx.x}%`,
                  top: `${slashFx.y}%`,
                  width: 140,
                  height: 6,
                  background: slashFx.color,
                  boxShadow: `0 0 22px ${slashFx.color}`,
                  transform: 'translate(-50%, -50%) rotate(-32deg)',
                  pointerEvents: 'none',
                }}
              />
            )}

            {feedback && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(2,6,23,0.72)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 18,
                  textAlign: 'center',
                }}
              >
                <div
                  className="font-display"
                  style={{
                    fontSize: '1.85rem',
                    color: feedback.ok ? '#6ee7b7' : '#fda4af',
                    textShadow: '0 4px 16px #000',
                  }}
                >
                  {feedback.text}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

