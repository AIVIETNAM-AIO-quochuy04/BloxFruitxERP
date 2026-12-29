import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, KeyRound, RotateCcw, Sparkles, Trophy, XCircle, Zap } from 'lucide-react';
import { getFruitById } from '../data/bloxFruits';
import { ERPQuestion, GameFilterConfig, PlayerProgress } from '../types';
import { buildSmartDeck, getFilteredQuestions, shuffleArray } from '../utils/questionPool';
import { CharacterAvatar, DevilFruitCube } from '../components/BloxModels';
import { FilterBar } from '../components/FilterBar';
import { QuestionDiagram } from '../components/QuestionDiagram';
import { sound } from '../utils/sound';

interface AwakeningCipherGameProps {
  progress: PlayerProgress;
  initialFilter?: GameFilterConfig;
  onBack: () => void;
  onRecordAnswer: (qId: number, ok: boolean, beli: number, bounty: number) => void;
  onAddRewards: (beli: number, bounty: number) => void;
  onAwakenFruit: (fruitId: string) => void;
}

interface StageChallenge {
  moveIndex: number; // 0..4 => Z, X, C, V, F
  mode: 'cipher-4' | 'true-false';
  question: ERPQuestion;
  proposedText?: string;
  isStatementTrue?: boolean;
}

export const AwakeningCipherGame: React.FC<AwakeningCipherGameProps> = ({
  progress,
  initialFilter,
  onBack,
  onRecordAnswer,
  onAddRewards,
  onAwakenFruit,
}) => {
  const fruit = getFruitById(progress.equippedFruitId);
  const [filter, setFilter] = useState<GameFilterConfig>(
    initialFilter || { chapter: 'all', onlyWrong: false, difficulty: 'all' }
  );
  const [stageIdx, setStageIdx] = useState(0);
  const [stages, setStages] = useState<StageChallenge[] | null>(null);
  const [answered, setAnswered] = useState<boolean>(false);
  const [lastCorrect, setLastCorrect] = useState<boolean>(false);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [pickedTF, setPickedTF] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const wrongCount = useMemo(
    () =>
      Object.values(progress.questionStats).filter(
        (s) => s.lastResult === 'wrong' || (s.wrong > 0 && s.streak === 0)
      ).length,
    [progress.questionStats]
  );
  const pool = useMemo(() => getFilteredQuestions(filter, progress.questionStats), [filter, progress.questionStats]);

  const startAwakeningRaid = () => {
    sound.playTransform();
    const pickedQs = buildSmartDeck(pool, progress.questionStats, 5);
    const built: StageChallenge[] = pickedQs.map((q, idx) => {
      // Stages 1 (X) and 3 (V) are Rapid True/False Decryption; Z, C, F are 4-choice Cipher Locks
      if (idx === 1 || idx === 3) {
        const isTrue = Math.random() > 0.45;
        let shownOpt = q.options[q.answer];
        if (!isTrue) {
          const wrongs = [0, 1, 2, 3].filter((i) => i !== q.answer);
          shownOpt = q.options[shuffleArray(wrongs)[0]];
        }
        return {
          moveIndex: idx,
          mode: 'true-false',
          question: q,
          proposedText: shownOpt,
          isStatementTrue: isTrue,
        };
      }
      return {
        moveIndex: idx,
        mode: 'cipher-4',
        question: q,
      };
    });
    setStages(built);
    setStageIdx(0);
    setAnswered(false);
    setPickedOpt(null);
    setPickedTF(null);
    setCorrectCount(0);
    setFinished(false);
  };

  const currentStage = stages ? stages[stageIdx] : null;

  const submitFourChoice = (idx: number) => {
    if (answered || !currentStage) return;
    setPickedOpt(idx);
    const ok = idx === currentStage.question.answer;
    setAnswered(true);
    setLastCorrect(ok);
    if (ok) {
      sound.playCorrect(stageIdx + 1);
      setCorrectCount((c) => c + 1);
      onRecordAnswer(currentStage.question.id, true, 130, 40000);
    } else {
      sound.playWrong();
      onRecordAnswer(currentStage.question.id, false, 0, 0);
    }
  };

  const submitTrueFalse = (guess: boolean) => {
    if (answered || !currentStage) return;
    setPickedTF(guess);
    const ok = guess === currentStage.isStatementTrue;
    setAnswered(true);
    setLastCorrect(ok);
    if (ok) {
      sound.playCorrect(stageIdx + 1);
      setCorrectCount((c) => c + 1);
      onRecordAnswer(currentStage.question.id, true, 130, 40000);
    } else {
      sound.playWrong();
      onRecordAnswer(currentStage.question.id, false, 0, 0);
    }
  };

  const goNextStage = () => {
    sound.playClick();
    if (!stages) return;
    if (stageIdx + 1 >= stages.length) {
      setFinished(true);
      if (correctCount >= 4) {
        sound.playVictory();
        onAwakenFruit(fruit.id);
        onAddRewards(1200, 350000);
      }
    } else {
      setStageIdx((s) => s + 1);
      setAnswered(false);
      setPickedOpt(null);
      setPickedTF(null);
    }
  };

  return (
    <div className="container-max" style={{ paddingTop: 20, paddingBottom: 50 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="bf-btn bf-btn-ghost" onClick={onBack}>
            <ArrowLeft size={16} /> Sảnh
          </button>
          <div>
            <h1 className="font-display" style={{ fontSize: '2.05rem', margin: 0, color: '#34d399' }}>
              GAME 05: GIẢI MÃ THỨC TỈNH TRÁI V2 (Z • X • C • V • F)
            </h1>
            <div style={{ fontSize: '0.84rem', color: '#94a3b8' }}>
              Vượt qua 5 ải giải mã ERP trong Phòng Thí Nghiệm Thức Tỉnh (đạt ≥ 4/5) để mở khóa huy hiệu V2 cho {fruit.viName}!
            </div>
          </div>
        </div>
      </div>

      {/* 5 Skill Progress Bar */}
      <div className="bf-panel" style={{ padding: 14, marginBottom: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
          {fruit.moves.map((m, idx) => {
            const unlockedNow = stages && (idx < stageIdx || (finished && correctCount >= 4));
            const activeNow = stages && !finished && idx === stageIdx;
            return (
              <div
                key={m.key}
                style={{
                  padding: '10px 8px',
                  borderRadius: 12,
                  textAlign: 'center',
                  border: `2px solid ${activeNow ? '#facc15' : unlockedNow ? '#10b981' : 'rgba(148,163,184,0.2)'}`,
                  background: activeNow
                    ? 'rgba(250,204,21,0.16)'
                    : unlockedNow
                    ? 'rgba(16,185,129,0.16)'
                    : 'rgba(15,23,42,0.7)',
                }}
              >
                <div className="font-display" style={{ fontSize: '1.35rem', color: activeNow ? '#fde047' : unlockedNow ? '#6ee7b7' : '#94a3b8' }}>
                  [{m.key}]
                </div>
                <div style={{ fontSize: '0.73rem', fontWeight: 800, color: '#f8fafc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {m.name}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {!stages ? (
        <>
          <FilterBar filter={filter} onChange={setFilter} wrongCount={wrongCount} poolSize={pool.length} />
          <div className="bf-panel" style={{ padding: 28, textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, flexWrap: 'wrap', marginBottom: 14 }}>
              <DevilFruitCube fruit={fruit} size={88} className="bf-float" />
              <CharacterAvatar fruit={fruit} transformed size={150} />
            </div>
            <h2 className="font-display" style={{ fontSize: '2.1rem', margin: 0, color: fruit.secondaryColor }}>
              PHÒNG THÍ NGHIỆM THỨC TỈNH: {fruit.name.toUpperCase()} V2
            </h2>
            <p style={{ color: '#cbd5e1', maxWidth: 580, margin: '8px auto 18px' }}>
              Giải mã thành công ít nhất <strong>4/5 ải</strong> (kết hợp Trắc nghiệm Khóa Mã & Thẩm định Đúng/Sai thần tốc) để thức tỉnh vĩnh viễn <strong>{fruit.transformName}</strong> và nhận +$1,200 Beli!
            </p>
            <button className="bf-btn" onClick={startAwakeningRaid}>
              <KeyRound size={17} /> Bắt Đầu 5 Ải Thức Tỉnh
            </button>
          </div>
        </>
      ) : finished ? (
        <div className="bf-panel" style={{ padding: 30, textAlign: 'center', borderColor: correctCount >= 4 ? '#facc15' : '#f43f5e' }}>
          <Trophy size={50} color={correctCount >= 4 ? '#facc15' : '#fb7185'} />
          <h2 className="font-display" style={{ fontSize: '2.3rem', margin: '10px 0 6px', color: correctCount >= 4 ? '#fde047' : '#fda4af' }}>
            {correctCount >= 4
              ? `⚡ THỨC TỈNH THÀNH CÔNG ${fruit.name.toUpperCase()} V2!`
              : `CHƯA ĐỦ NĂNG LƯỢNG THỨC TỈNH (${correctCount}/5)`}
          </h2>
          <p style={{ color: '#cbd5e1' }}>
            {correctCount >= 4
              ? `Bạn đã giải mã xuất sắc ${correctCount}/5 ải ERP! Huy hiệu Thức Tỉnh V2 đã được gắn vào Kho Trái Ác Quỷ (+$1,200 Beli & +350K Bounty)!`
              : 'Cần đạt tối thiểu 4/5 ải để hoàn tất nghi thức Thức Tỉnh. Thử lại với bộ 5 câu mới nhé!'}
          </p>
          <button className="bf-btn" style={{ marginTop: 14 }} onClick={startAwakeningRaid}>
            <RotateCcw size={16} /> Chạy Lại Phòng Thức Tỉnh
          </button>
        </div>
      ) : (
        currentStage && (
          <div className="bf-panel" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className="badge-pill" style={{ background: 'rgba(16,185,129,0.22)', color: '#6ee7b7' }}>
                  <Zap size={12} /> Ải {stageIdx + 1}/5 • Chiêu [{fruit.moves[stageIdx].key}] {fruit.moves[stageIdx].name}
                </span>
                <span className="badge-pill" style={{ background: 'rgba(56,189,248,0.2)', color: '#7dd3fc' }}>
                  {currentStage.mode === 'true-false' ? '🔍 THẨM ĐỊNH ĐÚNG / SAI' : '🔐 KHÓA MÃ 4 ĐÁP ÁN'}
                </span>
                <span className="badge-pill" style={{ background: 'rgba(148,163,184,0.2)', color: '#e2e8f0' }}>
                  Câu #{currentStage.question.id} • Chương {currentStage.question.chapter}
                </span>
              </div>
              <span style={{ fontWeight: 800, color: '#fde047', fontSize: '0.86rem' }}>
                Đã giải: {correctCount}/{stageIdx + (answered ? 1 : 0)}
              </span>
            </div>

            <div style={{ fontSize: '1.08rem', fontWeight: 800, color: '#fff', lineHeight: 1.5, marginBottom: 10 }}>
              {currentStage.question.question}
            </div>

            <QuestionDiagram images={currentStage.question.images} />

            {currentStage.mode === 'true-false' ? (
              <div style={{ marginTop: 14 }}>
                <div
                  style={{
                    padding: 16,
                    borderRadius: 14,
                    background: 'rgba(250,204,21,0.1)',
                    border: '2px dashed rgba(250,204,21,0.55)',
                    marginBottom: 14,
                  }}
                >
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fde047', marginBottom: 6 }}>
                    NHẬN ĐỊNH CẦN GIẢI MÃ — ĐÁP ÁN ĐỀ XUẤT LÀ:
                  </div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ffffff' }}>
                    “{currentStage.proposedText}”
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <button
                    className={`bf-option ${answered ? (currentStage.isStatementTrue ? 'correct' : pickedTF === true ? 'wrong' : '') : ''}`}
                    style={{ justifyContent: 'center', fontSize: '1.02rem', fontWeight: 900 }}
                    disabled={answered}
                    onClick={() => submitTrueFalse(true)}
                  >
                    <CheckCircle2 size={20} color="#34d399" /> ĐÚNG (CHÍNH XÁC)
                  </button>
                  <button
                    className={`bf-option ${answered ? (!currentStage.isStatementTrue ? 'correct' : pickedTF === false ? 'wrong' : '') : ''}`}
                    style={{ justifyContent: 'center', fontSize: '1.02rem', fontWeight: 900 }}
                    disabled={answered}
                    onClick={() => submitTrueFalse(false)}
                  >
                    <XCircle size={20} color="#fb7185" /> SAI (ĐÁP ÁN BẪY)
                  </button>
                </div>

                {answered && (
                  <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: 'rgba(15,23,42,0.8)', color: '#cbd5e1', fontSize: '0.88rem' }}>
                    💡 <strong>Đáp án chuẩn của câu #{currentStage.question.id}:</strong>{' '}
                    <span style={{ color: '#6ee7b7', fontWeight: 800 }}>
                      {currentStage.question.options[currentStage.question.answer]}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 10, marginTop: 14 }}>
                {currentStage.question.options.map((opt, idx) => {
                  let cls = 'bf-option';
                  if (answered) {
                    if (idx === currentStage.question.answer) cls += ' correct';
                    else if (idx === pickedOpt) cls += ' wrong';
                  }
                  return (
                    <button key={idx} className={cls} disabled={answered} onClick={() => submitFourChoice(idx)}>
                      <strong style={{ color: '#7dd3fc' }}>{String.fromCharCode(65 + idx)}.</strong>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {answered && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, flexWrap: 'wrap', gap: 10 }}>
                <span style={{ fontWeight: 800, color: lastCorrect ? '#6ee7b7' : '#fda4af' }}>
                  {lastCorrect
                    ? `✨ Đã mở khóa ấn chú chiêu [${fruit.moves[stageIdx].key}]!`
                    : '💢 Giải mã lệch nhịp! Hãy ghi nhớ đáp án đúng để chinh phục ải tiếp theo.'}
                </span>
                <button className="bf-btn bf-btn-cyan" onClick={goNextStage}>
                  <Sparkles size={15} /> {stageIdx + 1 >= stages.length ? 'Hoàn Tất Nghi Thức' : 'Sang Ải Tiếp Theo →'}
                </button>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
};

