import React, { useMemo, useState } from 'react';
import { ArrowLeft, Eye, Flame, Heart, RotateCcw, Shield, Sparkles, Swords, Trophy, Zap } from 'lucide-react';
import { GameFilterConfig, PlayerProgress, SeaBoss } from '../types';
import { SEA_BOSSES, getFruitById } from '../data/bloxFruits';
import { buildSmartDeck, getFilteredQuestions } from '../utils/questionPool';
import { BossAvatar, CharacterAvatar, DevilFruitCube } from '../components/BloxModels';
import { FilterBar } from '../components/FilterBar';
import { QuestionDiagram } from '../components/QuestionDiagram';
import { sound } from '../utils/sound';
import { assetUrl } from '../utils/assetUrl';

interface BossRaidGameProps {
  progress: PlayerProgress;
  initialFilter?: GameFilterConfig;
  onBack: () => void;
  onRecordAnswer: (qId: number, ok: boolean, beli: number, bounty: number) => void;
  onAddRewards: (beli: number, bounty: number) => void;
  onRaidWin: () => void;
}

export const BossRaidGame: React.FC<BossRaidGameProps> = ({
  progress,
  initialFilter,
  onBack,
  onRecordAnswer,
  onAddRewards,
  onRaidWin,
}) => {
  const fruit = getFruitById(progress.equippedFruitId);
  const [selectedBoss, setSelectedBoss] = useState<SeaBoss | null>(null);
  const [filter, setFilter] = useState<GameFilterConfig>(
    initialFilter || { chapter: 'all', onlyWrong: false, difficulty: 'all' }
  );

  // Battle state
  const [deck, setDeck] = useState(() => buildSmartDeck(getFilteredQuestions(filter, progress.questionStats), progress.questionStats));
  const [qIdx, setQIdx] = useState(0);
  const [playerHp, setPlayerHp] = useState(100);
  const [bossHp, setBossHp] = useState(800);
  const [fury, setFury] = useState(0);
  const [transformed, setTransformed] = useState(false);
  const [combo, setCombo] = useState(0);
  const [hakiCharges, setHakiCharges] = useState(2);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [heroAnim, setHeroAnim] = useState<'idle' | 'attack' | 'hurt'>('idle');
  const [bossAnim, setBossAnim] = useState<'idle' | 'attack' | 'hurt'>('idle');
  const [battleLog, setBattleLog] = useState<string>('Chọn đáp án ERP chính xác để tung chiêu Trái Ác Quỷ!');
  const [dmgPopup, setDmgPopup] = useState<{ target: 'boss' | 'hero'; text: string; color: string } | null>(null);
  const [result, setResult] = useState<'playing' | 'win' | 'lose'>('playing');

  const wrongCount = useMemo(
    () =>
      Object.values(progress.questionStats).filter(
        (s) => s.lastResult === 'wrong' || (s.wrong > 0 && s.streak === 0)
      ).length,
    [progress.questionStats]
  );

  const pool = useMemo(() => getFilteredQuestions(filter, progress.questionStats), [filter, progress.questionStats]);

  const startBossFight = (boss: SeaBoss) => {
    sound.playTransform();
    const effectiveFilter: GameFilterConfig =
      filter.chapter === 'all' && boss.chapter !== 'all'
        ? { ...filter, chapter: boss.chapter }
        : filter;
    const bossPool = getFilteredQuestions(effectiveFilter, progress.questionStats);
    setDeck(buildSmartDeck(bossPool, progress.questionStats));
    setSelectedBoss(boss);
    setQIdx(0);
    setPlayerHp(100);
    setBossHp(boss.hp);
    setFury(0);
    setTransformed(false);
    setCombo(0);
    setHakiCharges(fruit.id === 'kitsune' ? 3 : 2);
    setEliminated([]);
    setPicked(null);
    setResult('playing');
    setBattleLog(`⚔️ ${boss.name} xuất hiện: "${boss.quote}"`);
  };

  const currentQ = deck[qIdx % deck.length];

  const activateTransform = () => {
    if (fury < 100 || transformed) return;
    sound.playTransform();
    setTransformed(true);
    setBattleLog(`🔥 BIẾN HÌNH KÍCH HOẠT: ${fruit.transformName}! Sát thương x2.2 trong trận chiến!`);
    setDmgPopup({ target: 'hero', text: `⚡ ${fruit.transformName.toUpperCase()}!`, color: fruit.secondaryColor });
    setTimeout(() => setDmgPopup(null), 1300);
  };

  const useKenHaki = () => {
    if (hakiCharges <= 0 || picked !== null || eliminated.length > 0 || !currentQ) return;
    sound.playClick();
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== currentQ.answer);
    const toHide = wrongIndices.sort(() => Math.random() - 0.5).slice(0, 2);
    setEliminated(toHide);
    setHakiCharges((c) => c - 1);
    setBattleLog('👁️ Haki Quan Sát (Ken Haki) đã loại bỏ 2 đáp án nhiễu!');
  };

  const handleAnswer = (optIdx: number) => {
    if (picked !== null || !selectedBoss || !currentQ || result !== 'playing') return;
    setPicked(optIdx);
    const isCorrect = optIdx === currentQ.answer;

    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      sound.playCorrect(nextCombo);
      setHeroAnim('attack');
      setBossAnim('hurt');

      let baseDmg = 115 + currentQ.difficulty * 25 + nextCombo * 12;
      if (fruit.id === 'magma') baseDmg = Math.round(baseDmg * 1.25);
      if (fruit.id === 'flame' && nextCombo >= 3) baseDmg = Math.round(baseDmg * 1.15);
      if (transformed) {
        baseDmg = Math.round(baseDmg * (fruit.id === 'dragon' ? 2.5 : 2.0));
      }

      const move = fruit.moves[nextCombo % fruit.moves.length];
      const nextBossHp = Math.max(0, bossHp - baseDmg);
      const nextFury = transformed ? 100 : Math.min(100, fury + 34);

      setBossHp(nextBossHp);
      setFury(nextFury);
      setDmgPopup({
        target: 'boss',
        text: `-${baseDmg}${transformed ? ' CRIT!' : ''}`,
        color: transformed ? '#fde047' : '#38bdf8',
      });
      setBattleLog(`💥 [${move.key}] ${move.name}! Gây ${baseDmg} sát thương lên ${selectedBoss.name}!`);

      const beliGain = Math.round((80 + currentQ.difficulty * 30) * (fruit.id === 'dough' ? 1.25 : 1));
      const bountyGain = Math.round(25000 * (fruit.id === 'dragon' ? 1.4 : 1));
      onRecordAnswer(currentQ.id, true, beliGain, bountyGain);

      if (nextBossHp <= 0) {
        setTimeout(() => {
          sound.playVictory();
          onAddRewards(selectedBoss.rewardBeli, selectedBoss.rewardBounty);
          onRaidWin();
          setResult('win');
        }, 700);
      }
    } else {
      setCombo(0);
      sound.playWrong();
      setBossAnim('attack');
      setHeroAnim('hurt');

      const rawDmg = 18 + currentQ.difficulty * 5;
      const dmgTaken = fruit.id === 'buddha' && transformed ? Math.round(rawDmg * 0.5) : rawDmg;
      const nextHp = Math.max(0, playerHp - dmgTaken);
      setPlayerHp(nextHp);
      setDmgPopup({ target: 'hero', text: `-${dmgTaken} HP`, color: '#fb7185' });
      setBattleLog(`💢 Sai rồi! Đáp án đúng là ${String.fromCharCode(65 + currentQ.answer)}. ${selectedBoss.name} phản công -${dmgTaken} HP!`);
      onRecordAnswer(currentQ.id, false, 0, 0);

      if (nextHp <= 0) {
        setTimeout(() => setResult('lose'), 800);
      }
    }

    setTimeout(() => {
      setHeroAnim('idle');
      setBossAnim('idle');
      setDmgPopup(null);
    }, 550);
  };

  const nextQuestion = () => {
    sound.playClick();
    setPicked(null);
    setEliminated([]);
    setQIdx((i) => i + 1);
  };

  // Boss Selection Screen
  if (!selectedBoss) {
    return (
      <div className="container-max" style={{ paddingTop: 22, paddingBottom: 48 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <button className="bf-btn bf-btn-ghost" onClick={onBack}>
            <ArrowLeft size={16} /> Quay lại Sảnh
          </button>
          <div>
            <h1 className="font-display" style={{ fontSize: '2.1rem', margin: 0, color: '#fb7185' }}>
              GAME 01: ĐẤU BOSS ĐỘT KÍCH & BIẾN HÌNH
            </h1>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
              Trả lời đúng 3 câu liên tiếp để đầy 100% Thanh Nộ & kích hoạt BIẾN HÌNH {fruit.transformName}!
            </div>
          </div>
        </div>

        <FilterBar filter={filter} onChange={setFilter} wrongCount={wrongCount} poolSize={pool.length} />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
          {SEA_BOSSES.map((boss) => (
            <div
              key={boss.id}
              className="bf-card"
              onClick={() => startBossFight(boss)}
              style={{
                padding: 18,
                cursor: 'pointer',
                borderColor: `${boss.accentColor}66`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span className="badge-pill" style={{ background: `${boss.accentColor}26`, color: boss.accentColor }}>
                    {boss.sea}
                  </span>
                  <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#fda4af' }}>HP {boss.hp}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
                  <img
                    src={assetUrl(boss.portraitUrl)}
                    alt={boss.name}
                    style={{
                      width: 132,
                      height: 132,
                      objectFit: 'cover',
                      borderRadius: 18,
                      border: `2.5px solid ${boss.accentColor}`,
                      boxShadow: `0 0 24px ${boss.accentColor}44`,
                    }}
                  />
                </div>

                <div className="font-display" style={{ fontSize: '1.55rem', color: '#fff', textAlign: 'center' }}>
                  {boss.name}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#94a3b8', textAlign: 'center', fontWeight: 700 }}>
                  {boss.title}
                </div>
                <p style={{ fontSize: '0.82rem', color: '#cbd5e1', fontStyle: 'italic', textAlign: 'center', margin: '8px 0 0' }}>
                  "{boss.quote}"
                </p>
              </div>

              <div style={{ borderTop: '1px solid rgba(148,163,184,0.2)', paddingTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#6ee7b7' }}>
                  +${boss.rewardBeli.toLocaleString()} Beli
                </div>
                <button className="bf-btn bf-btn-crimson" style={{ padding: '7px 14px', fontSize: '0.82rem' }}>
                  <Swords size={15} /> Khiêu Chiến
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container-max" style={{ paddingTop: 18, paddingBottom: 48 }}>
      {/* Top Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <button className="bf-btn bf-btn-ghost" onClick={() => setSelectedBoss(null)}>
          <ArrowLeft size={16} /> Chọn Boss Khác
        </button>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="badge-pill" style={{ background: 'rgba(250,204,21,0.2)', color: '#fde047' }}>
            <Flame size={13} /> Combo x{combo}
          </span>
          <button
            className="bf-btn bf-btn-cyan"
            style={{ padding: '7px 13px', fontSize: '0.8rem' }}
            disabled={hakiCharges <= 0 || picked !== null || eliminated.length > 0}
            onClick={useKenHaki}
          >
            <Eye size={15} /> Haki 50/50 ({hakiCharges})
          </button>
          <button
            className={`bf-btn ${fury >= 100 && !transformed ? 'bf-pulse-glow' : 'bf-btn-ghost'}`}
            style={{ padding: '7px 14px', fontSize: '0.82rem' }}
            disabled={fury < 100 || transformed}
            onClick={activateTransform}
          >
            <Zap size={15} /> {transformed ? `ĐANG BIẾN HÌNH (${fruit.name})` : `BIẾN HÌNH [V] (${fury}%)`}
          </button>
        </div>
      </div>

      {/* Battle Arena Stage */}
      <div
        className="bf-panel"
        style={{
          padding: '20px 22px',
          marginBottom: 16,
          background: transformed
            ? `radial-gradient(circle at 25% 50%, ${fruit.glowColor}44, rgba(9,16,38,0.96) 65%)`
            : 'linear-gradient(180deg, rgba(16,30,68,0.92), rgba(7,13,31,0.96))',
          borderColor: transformed ? fruit.secondaryColor : 'rgba(56,189,248,0.35)',
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 16 }}>
          {/* Player Side */}
          <div style={{ textAlign: 'center', position: 'relative' }}>
            {dmgPopup?.target === 'hero' && (
              <div
                className="font-display"
                style={{
                  position: 'absolute',
                  top: -8,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  fontSize: '1.6rem',
                  color: dmgPopup.color,
                  zIndex: 10,
                  textShadow: '0 2px 10px #000',
                }}
              >
                {dmgPopup.text}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 170 }}>
              {transformed && fruit.portraitUrl ? (
                <div className={heroAnim === 'attack' ? 'bf-attack-lunge' : heroAnim === 'hurt' ? 'bf-hurt-shake' : 'bf-float-fast'} style={{ position: 'relative' }}>
                  <img
                    src={assetUrl(fruit.portraitUrl)}
                    alt={fruit.transformName}
                    style={{
                      width: 158,
                      height: 158,
                      borderRadius: 20,
                      objectFit: 'cover',
                      border: `3px solid ${fruit.secondaryColor}`,
                      boxShadow: `0 0 34px ${fruit.glowColor}`,
                    }}
                  />
                  <span
                    className="badge-pill"
                    style={{
                      position: 'absolute',
                      bottom: -10,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: `linear-gradient(90deg, ${fruit.primaryColor}, ${fruit.secondaryColor})`,
                      color: '#0f172a',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    ⚡ {fruit.transformName}
                  </span>
                </div>
              ) : (
                <CharacterAvatar
                  fruit={fruit}
                  transformed={transformed}
                  attacking={heroAnim === 'attack'}
                  hurt={heroAnim === 'hurt'}
                  size={165}
                />
              )}
            </div>

            <div style={{ fontWeight: 900, fontSize: '0.96rem', marginTop: 8 }}>
              Bạn • {fruit.name} {transformed ? '⚡' : ''}
            </div>
            {/* Player HP */}
            <div style={{ maxWidth: 230, margin: '6px auto 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', fontWeight: 800, color: '#6ee7b7' }}>
                <span><Heart size={11} style={{ display: 'inline' }} /> HP</span>
                <span>{playerHp}/100</span>
              </div>
              <div style={{ height: 10, borderRadius: 99, background: '#0f172a', overflow: 'hidden', marginTop: 3 }}>
                <div style={{ width: `${playerHp}%`, height: '100%', background: 'linear-gradient(90deg, #10b981, #34d399)', transition: 'width 0.3s' }} />
              </div>
              {/* Fury Meter */}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', fontWeight: 800, color: '#fde047', marginTop: 6 }}>
                <span>⚡ THANH NỘ (BIẾN HÌNH)</span>
                <span>{fury}%</span>
              </div>
              <div style={{ height: 8, borderRadius: 99, background: '#0f172a', overflow: 'hidden', marginTop: 2 }}>
                <div
                  style={{
                    width: `${fury}%`,
                    height: '100%',
                    background: `linear-gradient(90deg, ${fruit.primaryColor}, #fde047)`,
                    transition: 'width 0.3s',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Center VS */}
          <div style={{ textAlign: 'center' }}>
            <div className="font-display" style={{ fontSize: '2.4rem', color: '#facc15', textShadow: '0 0 18px rgba(250,204,21,0.5)' }}>
              VS
            </div>
            <DevilFruitCube fruit={fruit} size={52} />
          </div>

          {/* Boss Side */}
          <div style={{ textAlign: 'center', position: 'relative' }}>
            {dmgPopup?.target === 'boss' && (
              <div
                className="font-display"
                style={{
                  position: 'absolute',
                  top: -8,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  fontSize: '1.9rem',
                  color: dmgPopup.color,
                  zIndex: 10,
                  textShadow: '0 2px 12px #000',
                }}
              >
                {dmgPopup.text}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 170 }}>
              {selectedBoss.portraitUrl ? (
                <img
                  src={assetUrl(selectedBoss.portraitUrl)}
                  alt={selectedBoss.name}
                  className={bossAnim === 'hurt' ? 'bf-hurt-shake' : bossAnim === 'attack' ? 'bf-boss-lunge' : 'bf-float'}
                  style={{
                    width: 158,
                    height: 158,
                    borderRadius: 20,
                    objectFit: 'cover',
                    border: `3px solid ${selectedBoss.accentColor}`,
                    boxShadow: `0 0 28px ${selectedBoss.accentColor}66`,
                  }}
                />
              ) : (
                <BossAvatar boss={selectedBoss} hurt={bossAnim === 'hurt'} attacking={bossAnim === 'attack'} size={165} />
              )}
            </div>

            <div style={{ fontWeight: 900, fontSize: '0.96rem', marginTop: 8, color: selectedBoss.accentColor }}>
              {selectedBoss.name}
            </div>
            <div style={{ maxWidth: 230, margin: '6px auto 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', fontWeight: 800, color: '#fda4af' }}>
                <span><Shield size={11} style={{ display: 'inline' }} /> BOSS HP</span>
                <span>{bossHp}/{selectedBoss.hp}</span>
              </div>
              <div style={{ height: 11, borderRadius: 99, background: '#0f172a', overflow: 'hidden', marginTop: 3 }}>
                <div
                  style={{
                    width: `${(bossHp / selectedBoss.hp) * 100}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #e11d48, #fb7185)',
                    transition: 'width 0.35s',
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Combat Log */}
        <div
          style={{
            marginTop: 14,
            padding: '9px 14px',
            borderRadius: 12,
            background: 'rgba(2, 6, 23, 0.72)',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            fontSize: '0.86rem',
            fontWeight: 700,
            color: '#e2e8f0',
            textAlign: 'center',
          }}
        >
          {battleLog}
        </div>
      </div>

      {/* Victory / Defeat Overlay */}
      {result !== 'playing' ? (
        <div className="bf-panel" style={{ padding: 30, textAlign: 'center' }}>
          <Trophy size={48} color={result === 'win' ? '#facc15' : '#fb7185'} style={{ marginBottom: 10 }} />
          <h2 className="font-display" style={{ fontSize: '2.4rem', margin: 0, color: result === 'win' ? '#fde047' : '#fda4af' }}>
            {result === 'win' ? `CHIẾN THẮNG! ĐÃ HẠ GỤC ${selectedBoss.name.toUpperCase()}!` : 'THẤT BẠI! BOSS QUÁ MẠNH!'}
          </h2>
          <p style={{ color: '#cbd5e1', marginTop: 8 }}>
            {result === 'win'
              ? `Phần thưởng Đột Kích: +$${selectedBoss.rewardBeli.toLocaleString()} Beli & +${(selectedBoss.rewardBounty / 1000).toLocaleString()}K Bounty!`
              : 'Đừng nản chí! Ôn lại các câu ERP vừa sai hoặc đổi sang Trái Buddha để giảm 50% sát thương!'}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 18 }}>
            <button className="bf-btn" onClick={() => startBossFight(selectedBoss)}>
              <RotateCcw size={16} /> Đấu Lại Boss Này
            </button>
            <button className="bf-btn bf-btn-cyan" onClick={() => setSelectedBoss(null)}>
              <Sparkles size={16} /> Chọn Boss Tiếp Theo
            </button>
          </div>
        </div>
      ) : (
        /* Question Panel */
        currentQ && (
          <div className="bf-panel" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <span className="badge-pill" style={{ background: 'rgba(56,189,248,0.2)', color: '#7dd3fc' }}>
                  Câu ERP #{currentQ.id}
                </span>
                <span className="badge-pill" style={{ background: 'rgba(168,85,247,0.2)', color: '#d8b4fe' }}>
                  Chương {currentQ.chapter}
                </span>
                <span className="badge-pill" style={{ background: 'rgba(250,204,21,0.2)', color: '#fde047' }}>
                  Mức {currentQ.difficulty}
                </span>
              </div>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700 }}>
                Lượt #{qIdx + 1}
              </span>
            </div>

            <div style={{ fontSize: '1.08rem', fontWeight: 800, lineHeight: 1.5, color: '#ffffff', marginBottom: 10 }}>
              {currentQ.question}
            </div>

            <QuestionDiagram images={currentQ.images} />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 10, marginTop: 14 }}>
              {currentQ.options.map((opt, idx) => {
                const isElim = eliminated.includes(idx);
                let cls = 'bf-option';
                if (isElim) cls += ' eliminated';
                if (picked !== null) {
                  if (idx === currentQ.answer) cls += ' correct';
                  else if (idx === picked) cls += ' wrong';
                }
                return (
                  <button
                    key={idx}
                    className={cls}
                    disabled={picked !== null || isElim}
                    onClick={() => handleAnswer(idx)}
                  >
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        background: 'rgba(56,189,248,0.22)',
                        color: '#7dd3fc',
                        fontWeight: 900,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
                <button className="bf-btn bf-btn-cyan" onClick={nextQuestion}>
                  Chiêu Tiếp Theo →
                </button>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
};

