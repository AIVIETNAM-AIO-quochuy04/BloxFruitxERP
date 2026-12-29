import React, { useMemo, useState } from 'react';
import { ArrowLeft, Eye, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { DEVIL_FRUITS } from '../data/bloxFruits';
import { DevilFruit, ERPQuestion, GameFilterConfig, PlayerProgress } from '../types';
import { buildSmartDeck, getFilteredQuestions, shuffleArray } from '../utils/questionPool';
import { DevilFruitCube } from '../components/BloxModels';
import { FilterBar } from '../components/FilterBar';
import { QuestionDiagram } from '../components/QuestionDiagram';
import { sound } from '../utils/sound';
import { assetUrl } from '../utils/assetUrl';

interface FruitFusionGameProps {
  progress: PlayerProgress;
  initialFilter?: GameFilterConfig;
  onBack: () => void;
  onRecordAnswer: (qId: number, ok: boolean, beli: number, bounty: number) => void;
  onAddRewards: (beli: number, bounty: number) => void;
  onBestScore: (score: number) => void;
}

interface TileCard {
  uid: string;
  fruit: DevilFruit;
  matched: boolean;
}

function createBoard(): TileCard[] {
  const chosenFruits = shuffleArray(DEVIL_FRUITS).slice(0, 8);
  const pairs: TileCard[] = [];
  chosenFruits.forEach((f) => {
    pairs.push({ uid: `${f.id}-a`, fruit: f, matched: false });
    pairs.push({ uid: `${f.id}-b`, fruit: f, matched: false });
  });
  return shuffleArray(pairs);
}

export const FruitFusionGame: React.FC<FruitFusionGameProps> = ({
  progress,
  initialFilter,
  onBack,
  onRecordAnswer,
  onAddRewards,
  onBestScore,
}) => {
  const [filter, setFilter] = useState<GameFilterConfig>(
    initialFilter || { chapter: 'all', onlyWrong: false, difficulty: 'all' }
  );
  const [tiles, setTiles] = useState<TileCard[]>(() => createBoard());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [peeking, setPeeking] = useState(false);
  const [hakiEnergy, setHakiEnergy] = useState(1);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [deckIdx, setDeckIdx] = useState(0);
  const [pendingPair, setPendingPair] = useState<[number, number] | null>(null);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [won, setWon] = useState(false);

  const wrongCount = useMemo(
    () =>
      Object.values(progress.questionStats).filter(
        (s) => s.lastResult === 'wrong' || (s.wrong > 0 && s.streak === 0)
      ).length,
    [progress.questionStats]
  );

  const pool = useMemo(() => getFilteredQuestions(filter, progress.questionStats), [filter, progress.questionStats]);
  const [deck, setDeck] = useState<ERPQuestion[]>(() => buildSmartDeck(pool, progress.questionStats));

  const activeQuestion = deck[deckIdx % deck.length];

  const resetGame = (newFilter?: GameFilterConfig) => {
    sound.playClick();
    const activeF = newFilter || filter;
    const nextPool = getFilteredQuestions(activeF, progress.questionStats);
    setDeck(buildSmartDeck(nextPool, progress.questionStats));
    setTiles(createBoard());
    setFlipped([]);
    setPendingPair(null);
    setPickedOpt(null);
    setScore(0);
    setMoves(0);
    setHakiEnergy(1);
    setWon(false);
  };

  const handleFilterChange = (next: GameFilterConfig) => {
    setFilter(next);
    resetGame(next);
  };

  const handleTileClick = (index: number) => {
    if (pendingPair || peeking || won) return;
    if (tiles[index].matched || flipped.includes(index) || flipped.length >= 2) return;

    sound.playClick();
    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextFlipped;
      if (tiles[a].fruit.id === tiles[b].fruit.id) {
        // Pair found! Trigger ERP Fusion Seal Quiz!
        sound.playTransform();
        setTimeout(() => {
          setPendingPair([a, b]);
          setPickedOpt(null);
        }, 320);
      } else {
        setTimeout(() => {
          setFlipped([]);
        }, 720);
      }
    }
  };

  const handleFusionAnswer = (optIdx: number) => {
    if (!pendingPair || pickedOpt !== null || !activeQuestion) return;
    setPickedOpt(optIdx);
    const isCorrect = optIdx === activeQuestion.answer;

    if (isCorrect) {
      sound.playCorrect(2);
      onRecordAnswer(activeQuestion.id, true, 120, 35000);
      const nextScore = score + 250 + activeQuestion.difficulty * 50;
      setScore(nextScore);
      setHakiEnergy((h) => Math.min(3, h + 1));

      setTimeout(() => {
        const [a, b] = pendingPair;
        setTiles((prev) => {
          const updated = prev.map((t, idx) => (idx === a || idx === b ? { ...t, matched: true } : t));
          if (updated.every((t) => t.matched)) {
            sound.playVictory();
            onAddRewards(800, 200000);
            onBestScore(nextScore + 500);
            setWon(true);
          }
          return updated;
        });
        setPendingPair(null);
        setFlipped([]);
        setDeckIdx((i) => i + 1);
      }, 650);
    } else {
      sound.playWrong();
      onRecordAnswer(activeQuestion.id, false, 0, 0);
    }
  };

  const closeFailedFusion = () => {
    setPendingPair(null);
    setFlipped([]);
    setPickedOpt(null);
    setDeckIdx((i) => i + 1);
  };

  const triggerKenHakiPeek = () => {
    if (hakiEnergy <= 0 || peeking || pendingPair) return;
    sound.playTransform();
    setHakiEnergy((h) => h - 1);
    setPeeking(true);
    setTimeout(() => setPeeking(false), 2400);
  };

  const matchedPairs = tiles.filter((t) => t.matched).length / 2;

  return (
    <div className="container-max" style={{ paddingTop: 20, paddingBottom: 50 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="bf-btn bf-btn-ghost" onClick={onBack}>
            <ArrowLeft size={16} /> Sảnh
          </button>
          <div>
            <h1 className="font-display" style={{ fontSize: '2.05rem', margin: 0, color: '#d8b4fe' }}>
              GAME 02: GHÉP & TIẾN HÓA TRÁI ÁC QUỶ (4×4 PUZZLE)
            </h1>
            <div style={{ fontSize: '0.84rem', color: '#94a3b8' }}>
              Tìm cặp Trái Ác Quỷ giống nhau → Giải câu hỏi ERP để Dung Hợp tiến hóa lên Dạng Biến Hình!
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="badge-pill" style={{ background: 'rgba(168,85,247,0.2)', color: '#e9d5ff' }}>
            Đã dung hợp: {matchedPairs}/8
          </span>
          <span className="badge-pill" style={{ background: 'rgba(250,204,21,0.2)', color: '#fde047' }}>
            Điểm: {score}
          </span>
          <button
            className="bf-btn bf-btn-cyan"
            style={{ padding: '7px 12px', fontSize: '0.8rem' }}
            disabled={hakiEnergy <= 0 || peeking || !!pendingPair}
            onClick={triggerKenHakiPeek}
          >
            <Eye size={15} /> Soi Haki ({hakiEnergy})
          </button>
          <button className="bf-btn bf-btn-ghost" style={{ padding: '7px 12px', fontSize: '0.8rem' }} onClick={() => resetGame()}>
            <RotateCcw size={15} /> Bàn Mới
          </button>
        </div>
      </div>

      <FilterBar filter={filter} onChange={handleFilterChange} wrongCount={wrongCount} poolSize={pool.length} />

      {won && (
        <div className="bf-panel" style={{ padding: 26, textAlign: 'center', marginBottom: 18, borderColor: '#facc15' }}>
          <Trophy size={44} color="#facc15" />
          <h2 className="font-display" style={{ fontSize: '2.2rem', margin: '8px 0 4px', color: '#fde047' }}>
            HOÀN TẤT DUNG HỢP 8 TRÁI ÁC QUỶ!
          </h2>
          <p style={{ color: '#cbd5e1', margin: 0 }}>
            Tổng điểm: <strong>{score + 500}</strong> (trong {moves} lượt lật) • Thưởng +$800 Beli & +200K Bounty!
          </p>
          <button className="bf-btn" style={{ marginTop: 14 }} onClick={() => resetGame()}>
            <Sparkles size={16} /> Chơi Bàn Gacha Mới
          </button>
        </div>
      )}

      {/* 4x4 Puzzle Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(74px, 1fr))',
          gap: 12,
          maxWidth: 660,
          margin: '0 auto',
        }}
      >
        {tiles.map((tile, idx) => {
          const isOpen = tile.matched || flipped.includes(idx) || peeking;
          return (
            <button
              key={tile.uid}
              onClick={() => handleTileClick(idx)}
              className="bf-card"
              style={{
                aspectRatio: '1 / 1',
                padding: 10,
                cursor: tile.matched ? 'default' : 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                position: 'relative',
                overflow: 'hidden',
                borderColor: tile.matched
                  ? '#10b981'
                  : isOpen
                  ? tile.fruit.primaryColor
                  : 'rgba(148,163,184,0.28)',
                background: tile.matched
                  ? `radial-gradient(circle, ${tile.fruit.glowColor}44, rgba(16,185,129,0.18))`
                  : isOpen
                  ? `radial-gradient(circle, ${tile.fruit.glowColor}33, rgba(15,23,48,0.96))`
                  : 'linear-gradient(145deg, #162447, #0b132b)',
              }}
            >
              {isOpen ? (
                <>
                  {tile.matched && tile.fruit.portraitUrl ? (
                    <img
                      src={assetUrl(tile.fruit.portraitUrl)}
                      alt={tile.fruit.name}
                      style={{
                        width: '74%',
                        height: '74%',
                        objectFit: 'cover',
                        borderRadius: 12,
                        border: `2px solid ${tile.fruit.secondaryColor}`,
                      }}
                    />
                  ) : (
                    <DevilFruitCube fruit={tile.fruit} size={66} />
                  )}
                  <span style={{ fontSize: '0.74rem', fontWeight: 900, color: tile.matched ? '#6ee7b7' : '#f8fafc' }}>
                    {tile.fruit.name}
                  </span>
                </>
              ) : (
                <>
                  <div
                    className="font-display"
                    style={{
                      fontSize: '2.1rem',
                      color: 'rgba(56, 189, 248, 0.5)',
                    }}
                  >
                    ?
                  </div>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#64748b' }}>BLOX FRUIT</span>
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* Fusion Quiz Modal */}
      {pendingPair && activeQuestion && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 60,
            background: 'rgba(2, 6, 23, 0.84)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div className="bf-panel" style={{ maxWidth: 680, width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: 22, borderColor: tiles[pendingPair[0]].fruit.primaryColor }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <DevilFruitCube fruit={tiles[pendingPair[0]].fruit} size={58} />
              <div>
                <span className="badge-pill" style={{ background: 'rgba(168,85,247,0.24)', color: '#e9d5ff' }}>
                  ✨ ẤN CHÚ DUNG HỢP • {tiles[pendingPair[0]].fruit.viName}
                </span>
                <div style={{ fontSize: '0.84rem', color: '#94a3b8', marginTop: 4 }}>
                  Trả lời đúng Câu ERP #{activeQuestion.id} (Chương {activeQuestion.chapter}) để tiến hóa cặp Trái này!
                </div>
              </div>
            </div>

            <div style={{ fontSize: '1.05rem', fontWeight: 800, lineHeight: 1.5, color: '#fff', marginBottom: 10 }}>
              {activeQuestion.question}
            </div>

            <QuestionDiagram images={activeQuestion.images} />

            <div style={{ display: 'grid', gap: 9, marginTop: 12 }}>
              {activeQuestion.options.map((opt, idx) => {
                let cls = 'bf-option';
                if (pickedOpt !== null) {
                  if (idx === activeQuestion.answer) cls += ' correct';
                  else if (idx === pickedOpt) cls += ' wrong';
                }
                return (
                  <button
                    key={idx}
                    className={cls}
                    disabled={pickedOpt !== null}
                    onClick={() => handleFusionAnswer(idx)}
                  >
                    <strong style={{ color: '#7dd3fc' }}>{String.fromCharCode(65 + idx)}.</strong>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {pickedOpt !== null && pickedOpt !== activeQuestion.answer && (
              <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <span style={{ color: '#fda4af', fontWeight: 700, fontSize: '0.88rem' }}>
                  Dung hợp thất bại! Đáp án đúng là {String.fromCharCode(65 + activeQuestion.answer)}. Thử lật lại nhé!
                </span>
                <button className="bf-btn bf-btn-crimson" onClick={closeFailedFusion}>
                  Đóng & Tiếp Tục
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

