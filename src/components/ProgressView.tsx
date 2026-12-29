import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  CircleDashed,
  Flame,
  Grid2x2,
  KeyRound,
  Play,
  RotateCcw,
  Swords,
  X,
  XCircle,
} from 'lucide-react';
import { ERPQuestion, GameFilterConfig, GameRoute, PlayerProgress } from '../types';
import { CHAPTER_INFO } from '../data/bloxFruits';
import { ALL_QUESTIONS } from '../utils/questionPool';
import { QuestionDiagram } from './QuestionDiagram';
import { sound } from '../utils/sound';

interface ProgressViewProps {
  progress: PlayerProgress;
  onRecordAnswer: (qId: number, ok: boolean, beli: number, bounty: number) => void;
  onLaunchGameWithFilter: (route: GameRoute, filter: GameFilterConfig) => void;
  onResetProgress: () => void;
}

type StatusCategory = 'unanswered' | 'correct' | 'wrong';

export function getQuestionStatus(
  qId: number,
  stats: PlayerProgress['questionStats']
): StatusCategory {
  const s = stats[qId];
  if (!s || s.attempts === 0) return 'unanswered';
  if (s.lastResult === 'wrong' || (s.wrong > 0 && s.streak === 0)) return 'wrong';
  return 'correct';
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  progress,
  onRecordAnswer,
  onLaunchGameWithFilter,
  onResetProgress,
}) => {
  const [chapterFilter, setChapterFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | StatusCategory>('all');
  const [inspectQ, setInspectQ] = useState<ERPQuestion | null>(null);
  const [inspectPicked, setInspectPicked] = useState<number | null>(null);

  // Quick Wrong-Answer Review Mode right inside Progress page
  const [reviewMode, setReviewMode] = useState(false);
  const [reviewQueue, setReviewQueue] = useState<ERPQuestion[]>([]);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [reviewPicked, setReviewPicked] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const summary = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    const wrongList: ERPQuestion[] = [];

    for (const q of ALL_QUESTIONS) {
      const st = getQuestionStatus(q.id, progress.questionStats);
      if (st === 'correct') correct++;
      else if (st === 'wrong') {
        wrong++;
        wrongList.push(q);
      } else {
        unanswered++;
      }
    }
    const answered = correct + wrong;
    const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    return { total: ALL_QUESTIONS.length, answered, correct, wrong, unanswered, accuracy, wrongList };
  }, [progress.questionStats]);

  const filteredQuestions = useMemo(() => {
    return ALL_QUESTIONS.filter((q) => {
      if (chapterFilter !== 'all' && q.chapter !== Number(chapterFilter)) return false;
      const st = getQuestionStatus(q.id, progress.questionStats);
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      return true;
    });
  }, [chapterFilter, statusFilter, progress.questionStats]);

  const startQuickReview = () => {
    if (summary.wrongList.length === 0) return;
    sound.playTransform();
    setReviewQueue([...summary.wrongList]);
    setReviewIdx(0);
    setReviewPicked(null);
    setReviewMode(true);
  };

  const currentReviewQ = reviewQueue[reviewIdx];

  const handleReviewAnswer = (optIdx: number) => {
    if (reviewPicked !== null || !currentReviewQ) return;
    setReviewPicked(optIdx);
    const ok = optIdx === currentReviewQ.answer;
    if (ok) {
      sound.playCorrect(2);
      onRecordAnswer(currentReviewQ.id, true, 100, 30000);
    } else {
      sound.playWrong();
      onRecordAnswer(currentReviewQ.id, false, 0, 0);
    }
  };

  const nextReview = () => {
    sound.playClick();
    if (reviewIdx + 1 >= reviewQueue.length) {
      setReviewMode(false);
    } else {
      setReviewIdx((i) => i + 1);
      setReviewPicked(null);
    }
  };

  const handleInspectAnswer = (optIdx: number) => {
    if (inspectPicked !== null || !inspectQ) return;
    setInspectPicked(optIdx);
    const ok = optIdx === inspectQ.answer;
    if (ok) {
      sound.playCorrect(1);
      onRecordAnswer(inspectQ.id, true, 80, 20000);
    } else {
      sound.playWrong();
      onRecordAnswer(inspectQ.id, false, 0, 0);
    }
  };

  const wrongFilter: GameFilterConfig = { chapter: 'all', onlyWrong: true, difficulty: 'all' };

  return (
    <div className="container-max" style={{ paddingTop: 22, paddingBottom: 56 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <h1 className="font-display" style={{ fontSize: '2.1rem', margin: 0, color: '#fde047', display: 'flex', alignItems: 'center', gap: 10 }}>
            <BarChart3 size={28} color="#38bdf8" /> TIẾN ĐỘ & THỐNG KÊ 300 CÂU ERP
          </h1>
          <p style={{ margin: '6px 0 0', color: '#94a3b8' }}>
            Theo dõi chính xác từng câu đã làm, đúng/sai, và hệ thống tự động dồn toàn bộ câu sai vào hàng đợi ôn tập!
          </p>
        </div>

        {!confirmReset ? (
          <button
            className="bf-btn bf-btn-ghost"
            style={{ fontSize: '0.8rem', padding: '7px 12px', color: '#fda4af' }}
            onClick={() => setConfirmReset(true)}
          >
            <RotateCcw size={14} /> Reset Tiến Độ
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: '#fda4af', fontWeight: 700 }}>Xóa toàn bộ thống kê?</span>
            <button
              className="bf-btn bf-btn-crimson"
              style={{ fontSize: '0.78rem', padding: '6px 12px' }}
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
            >
              Xác nhận xóa
            </button>
            <button
              className="bf-btn bf-btn-ghost"
              style={{ fontSize: '0.78rem', padding: '6px 12px' }}
              onClick={() => setConfirmReset(false)}
            >
              Hủy
            </button>
          </div>
        )}
      </div>

      {/* Top 4 KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14, marginBottom: 20 }}>
        <div className="bf-panel" style={{ padding: 16, borderColor: 'rgba(56,189,248,0.4)' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#7dd3fc' }}>ĐÃ TRẢ LỜI / TỔNG SỐ</div>
          <div className="font-display" style={{ fontSize: '2rem', color: '#fff', marginTop: 4 }}>
            {summary.answered} <span style={{ fontSize: '1.1rem', color: '#94a3b8' }}>/ {summary.total}</span>
          </div>
          <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 4 }}>
            Hoàn thành {Math.round((summary.answered / summary.total) * 100)}% bộ đề
          </div>
        </div>

        <div className="bf-panel" style={{ padding: 16, borderColor: 'rgba(16,185,129,0.45)' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#6ee7b7', display: 'flex', alignItems: 'center', gap: 5 }}>
            <CheckCircle2 size={15} /> TRẢ LỜI ĐÚNG
          </div>
          <div className="font-display" style={{ fontSize: '2rem', color: '#34d399', marginTop: 4 }}>
            {summary.correct}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#6ee7b7', marginTop: 4 }}>
            Tỷ lệ chính xác: {summary.accuracy}%
          </div>
        </div>

        <div className="bf-panel" style={{ padding: 16, borderColor: 'rgba(244,63,94,0.55)' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fda4af', display: 'flex', alignItems: 'center', gap: 5 }}>
            <XCircle size={15} /> CÂU SAI (ĐANG DỒN ÔN)
          </div>
          <div className="font-display" style={{ fontSize: '2rem', color: '#fb7185', marginTop: 4 }}>
            {summary.wrong}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#fda4af', marginTop: 4 }}>
            Tự động gom khi trả lời sai
          </div>
        </div>

        <div className="bf-panel" style={{ padding: 16, borderColor: 'rgba(148,163,184,0.35)' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: 5 }}>
            <CircleDashed size={15} /> CHƯA TRẢ LỜI
          </div>
          <div className="font-display" style={{ fontSize: '2rem', color: '#e2e8f0', marginTop: 4 }}>
            {summary.unanswered}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 4 }}>
            Chờ bạn khám phá trong 5 game
          </div>
        </div>
      </div>

      {/* Auto-Collected Wrong Questions Queue */}
      <section
        className="bf-panel"
        style={{
          padding: 20,
          marginBottom: 22,
          borderColor: summary.wrong > 0 ? 'rgba(244, 63, 94, 0.65)' : 'rgba(16, 185, 129, 0.45)',
          background:
            summary.wrong > 0
              ? 'linear-gradient(155deg, rgba(68, 16, 36, 0.65), rgba(11, 18, 40, 0.95))'
              : 'linear-gradient(155deg, rgba(12, 54, 42, 0.55), rgba(11, 18, 40, 0.95))',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={20} color={summary.wrong > 0 ? '#fb7185' : '#34d399'} />
              <h2 className="font-display" style={{ fontSize: '1.5rem', margin: 0, color: '#fff' }}>
                KHO DỒN CÂU SAI TỰ ĐỘNG ({summary.wrong} CÂU)
              </h2>
            </div>
            <p style={{ margin: '6px 0 0', fontSize: '0.88rem', color: '#cbd5e1' }}>
              {summary.wrong > 0
                ? 'Mọi câu bạn trả lời sai ở bất kỳ game nào đều tự động dồn vào đây. Trả lời đúng lại 1 lần để gỡ khỏi danh sách câu sai!'
                : 'Tuyệt vời! Hiện không có câu nào bị sai trong hàng đợi ôn tập.'}
            </p>
          </div>

          {summary.wrong > 0 && (
            <button className="bf-btn bf-btn-crimson" onClick={startQuickReview}>
              <Play size={16} /> Ôn Tập Ngay {summary.wrong} Câu Sai
            </button>
          )}
        </div>

        {summary.wrong > 0 && (
          <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#fda4af', marginRight: 4 }}>
              Hoặc ôn {summary.wrong} câu sai bằng game:
            </span>
            <button
              className="bf-btn bf-btn-ghost"
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              onClick={() => onLaunchGameWithFilter('boss-raid', wrongFilter)}
            >
              <Swords size={14} /> Đấu Boss (Câu Sai)
            </button>
            <button
              className="bf-btn bf-btn-ghost"
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              onClick={() => onLaunchGameWithFilter('fruit-fusion', wrongFilter)}
            >
              <Grid2x2 size={14} /> Ghép Trái 4×4 (Câu Sai)
            </button>
            <button
              className="bf-btn bf-btn-ghost"
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              onClick={() => onLaunchGameWithFilter('fruit-slicer', wrongFilter)}
            >
              <Flame size={14} /> Chém Trái (Câu Sai)
            </button>
            <button
              className="bf-btn bf-btn-ghost"
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              onClick={() => onLaunchGameWithFilter('awakening-cipher', wrongFilter)}
            >
              <KeyRound size={14} /> Thức Tỉnh V2 (Câu Sai)
            </button>
          </div>
        )}
      </section>

      {/* Inline Quick Review Modal/Panel */}
      {reviewMode && currentReviewQ && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 70,
            background: 'rgba(2, 6, 23, 0.86)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div className="bf-panel" style={{ maxWidth: 720, width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: 22, borderColor: '#fb7185' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="badge-pill" style={{ background: 'rgba(244,63,94,0.24)', color: '#fda4af' }}>
                  ÔN CÂU SAI {reviewIdx + 1}/{reviewQueue.length}
                </span>
                <span className="badge-pill" style={{ background: 'rgba(56,189,248,0.2)', color: '#7dd3fc' }}>
                  Câu #{currentReviewQ.id} • Chương {currentReviewQ.chapter}
                </span>
              </div>
              <button className="bf-btn bf-btn-ghost" style={{ padding: '5px 10px' }} onClick={() => setReviewMode(false)}>
                <X size={16} /> Đóng
              </button>
            </div>

            <div style={{ fontSize: '1.06rem', fontWeight: 800, color: '#fff', lineHeight: 1.5, marginBottom: 10 }}>
              {currentReviewQ.question}
            </div>
            <QuestionDiagram images={currentReviewQ.images} />

            <div style={{ display: 'grid', gap: 9, marginTop: 12 }}>
              {currentReviewQ.options.map((opt, idx) => {
                let cls = 'bf-option';
                if (reviewPicked !== null) {
                  if (idx === currentReviewQ.answer) cls += ' correct';
                  else if (idx === reviewPicked) cls += ' wrong';
                }
                return (
                  <button
                    key={idx}
                    className={cls}
                    disabled={reviewPicked !== null}
                    onClick={() => handleReviewAnswer(idx)}
                  >
                    <strong style={{ color: '#7dd3fc' }}>{String.fromCharCode(65 + idx)}.</strong>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {reviewPicked !== null && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, gap: 10 }}>
                <span style={{ fontWeight: 800, fontSize: '0.9rem', color: reviewPicked === currentReviewQ.answer ? '#6ee7b7' : '#fda4af' }}>
                  {reviewPicked === currentReviewQ.answer
                    ? '✅ Chính xác! Câu này đã được gỡ khỏi kho câu sai (+$100 Beli)!'
                    : `❌ Vẫn chưa đúng! Đáp án chuẩn là ${String.fromCharCode(65 + currentReviewQ.answer)}. Câu này vẫn được giữ để ôn tiếp.`}
                </span>
                <button className="bf-btn bf-btn-cyan" onClick={nextReview}>
                  {reviewIdx + 1 >= reviewQueue.length ? 'Hoàn Tất Đợt Ôn' : 'Câu Sai Tiếp Theo →'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Chapter-by-Chapter Stacked Bars */}
      <section className="bf-panel" style={{ padding: 20, marginBottom: 22 }}>
        <h2 className="font-display" style={{ fontSize: '1.45rem', margin: '0 0 14px', color: '#7dd3fc' }}>
          THỐNG KÊ CHI TIẾT THEO 6 CHƯƠNG ERP
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 12 }}>
          {Object.entries(CHAPTER_INFO).map(([chKey, info]) => {
            const chNum = Number(chKey);
            const chQs = ALL_QUESTIONS.filter((q) => q.chapter === chNum);
            let ok = 0;
            let bad = 0;
            chQs.forEach((q) => {
              const st = getQuestionStatus(q.id, progress.questionStats);
              if (st === 'correct') ok++;
              else if (st === 'wrong') bad++;
            });
            const unseen = chQs.length - ok - bad;
            const okPct = chQs.length ? (ok / chQs.length) * 100 : 0;
            const badPct = chQs.length ? (bad / chQs.length) * 100 : 0;

            return (
              <div
                key={chKey}
                style={{
                  padding: 13,
                  borderRadius: 12,
                  background: 'rgba(11, 20, 44, 0.85)',
                  border: `1.5px solid ${info.color}44`,
                }}
              >
                <div style={{ fontWeight: 800, fontSize: '0.88rem', color: '#f8fafc', marginBottom: 6 }}>{info.title}</div>
                <div style={{ display: 'flex', gap: 10, fontSize: '0.76rem', fontWeight: 800, marginBottom: 7 }}>
                  <span style={{ color: '#34d399' }}>Đúng: {ok}</span>
                  <span style={{ color: '#fb7185' }}>Sai: {bad}</span>
                  <span style={{ color: '#94a3b8' }}>Chưa làm: {unseen}</span>
                </div>
                <div style={{ height: 9, borderRadius: 99, background: '#1e293b', overflow: 'hidden', display: 'flex' }}>
                  <div style={{ width: `${okPct}%`, background: '#10b981', transition: 'width 0.3s' }} />
                  <div style={{ width: `${badPct}%`, background: '#f43f5e', transition: 'width 0.3s' }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 300-Question Interactive Status Matrix */}
      <section className="bf-panel" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div>
            <h2 className="font-display" style={{ fontSize: '1.45rem', margin: 0, color: '#fff' }}>
              BẢN ĐỒ TRẠNG THÁI TỪNG CÂU (1 – 300)
            </h2>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: 3 }}>
              Nhấn vào bất kỳ số câu nào để xem chi tiết lịch sử Đúng/Sai và làm thử ngay!
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              value={chapterFilter}
              onChange={(e) => setChapterFilter(e.target.value)}
              style={{
                padding: '7px 10px',
                borderRadius: 10,
                background: '#0b1228',
                color: '#f8fafc',
                border: '1.5px solid rgba(56,189,248,0.35)',
                fontSize: '0.82rem',
                fontWeight: 700,
              }}
            >
              <option value="all">Tất cả 6 Chương</option>
              {Object.entries(CHAPTER_INFO).map(([k, v]) => (
                <option key={k} value={k}>
                  Chương {k}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | StatusCategory)}
              style={{
                padding: '7px 10px',
                borderRadius: 10,
                background: '#0b1228',
                color: '#f8fafc',
                border: '1.5px solid rgba(56,189,248,0.35)',
                fontSize: '0.82rem',
                fontWeight: 700,
              }}
            >
              <option value="all">Tất cả ({ALL_QUESTIONS.length})</option>
              <option value="correct">🟢 Đã trả lời đúng ({summary.correct})</option>
              <option value="wrong">🔴 Trả lời sai ({summary.wrong})</option>
              <option value="unanswered">⚪ Chưa trả lời ({summary.unanswered})</option>
            </select>
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: '0.78rem', fontWeight: 700, marginBottom: 12 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#6ee7b7' }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: '#10b981', display: 'inline-block' }} /> Đã trả lời đúng
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#fda4af' }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: '#f43f5e', display: 'inline-block' }} /> Trả lời sai (đang dồn ôn)
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#94a3b8' }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: '#1e293b', border: '1px solid #475569', display: 'inline-block' }} /> Chưa trả lời
          </span>
        </div>

        {/* Grid of Question Cells */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(46px, 1fr))',
            gap: 6,
          }}
        >
          {filteredQuestions.map((q) => {
            const st = getQuestionStatus(q.id, progress.questionStats);
            const bg =
              st === 'correct'
                ? 'rgba(16, 185, 129, 0.28)'
                : st === 'wrong'
                ? 'rgba(244, 63, 94, 0.32)'
                : 'rgba(30, 41, 59, 0.72)';
            const border =
              st === 'correct'
                ? '#10b981'
                : st === 'wrong'
                ? '#f43f5e'
                : 'rgba(148, 163, 184, 0.25)';
            const color = st === 'correct' ? '#d1fae5' : st === 'wrong' ? '#ffe4e6' : '#cbd5e1';

            return (
              <button
                key={q.id}
                onClick={() => {
                  sound.playClick();
                  setInspectQ(q);
                  setInspectPicked(null);
                }}
                style={{
                  height: 38,
                  borderRadius: 8,
                  background: bg,
                  border: `1.5px solid ${border}`,
                  color,
                  fontWeight: 800,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  transition: 'transform 0.12s ease',
                }}
                title={`Câu #${q.id} (Chương ${q.chapter}) — ${st === 'correct' ? 'Đúng' : st === 'wrong' ? 'Sai' : 'Chưa làm'}`}
              >
                {q.id}
              </button>
            );
          })}
        </div>
      </section>

      {/* Single Question Inspector Modal */}
      {inspectQ && (
        <div
          onClick={() => setInspectQ(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 70,
            background: 'rgba(2, 6, 23, 0.84)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            className="bf-panel"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 680, width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: 22 }}
          >
            {(() => {
              const stat = progress.questionStats[inspectQ.id];
              const st = getQuestionStatus(inspectQ.id, progress.questionStats);
              return (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <span className="badge-pill" style={{ background: 'rgba(56,189,248,0.2)', color: '#7dd3fc' }}>
                        Câu #{inspectQ.id} • Chương {inspectQ.chapter}
                      </span>
                      <span
                        className="badge-pill"
                        style={{
                          background:
                            st === 'correct'
                              ? 'rgba(16,185,129,0.22)'
                              : st === 'wrong'
                              ? 'rgba(244,63,94,0.24)'
                              : 'rgba(148,163,184,0.2)',
                          color: st === 'correct' ? '#6ee7b7' : st === 'wrong' ? '#fda4af' : '#cbd5e1',
                        }}
                      >
                        {st === 'correct' ? '🟢 Đã trả lời đúng' : st === 'wrong' ? '🔴 Đang sai (Cần ôn)' : '⚪ Chưa trả lời'}
                      </span>
                      {stat && (
                        <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 700, alignSelf: 'center' }}>
                          Làm {stat.attempts} lần • Đúng {stat.correct} • Sai {stat.wrong}
                        </span>
                      )}
                    </div>
                    <button className="bf-btn bf-btn-ghost" style={{ padding: '4px 10px' }} onClick={() => setInspectQ(null)}>
                      <X size={16} />
                    </button>
                  </div>

                  <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fff', lineHeight: 1.5, marginBottom: 10 }}>
                    {inspectQ.question}
                  </div>
                  <QuestionDiagram images={inspectQ.images} />

                  <div style={{ display: 'grid', gap: 9, marginTop: 12 }}>
                    {inspectQ.options.map((opt, idx) => {
                      let cls = 'bf-option';
                      if (inspectPicked !== null) {
                        if (idx === inspectQ.answer) cls += ' correct';
                        else if (idx === inspectPicked) cls += ' wrong';
                      }
                      return (
                        <button
                          key={idx}
                          className={cls}
                          disabled={inspectPicked !== null}
                          onClick={() => handleInspectAnswer(idx)}
                        >
                          <strong style={{ color: '#7dd3fc' }}>{String.fromCharCode(65 + idx)}.</strong>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {inspectPicked !== null && (
                    <div style={{ marginTop: 12, fontWeight: 800, fontSize: '0.9rem', color: inspectPicked === inspectQ.answer ? '#6ee7b7' : '#fda4af' }}>
                      {inspectPicked === inspectQ.answer
                        ? '✅ Chính xác! Đã cập nhật trạng thái câu này sang ĐÃ ĐÚNG (+$80 Beli).'
                        : `❌ Sai rồi! Đáp án đúng là ${String.fromCharCode(65 + inspectQ.answer)}. Câu này đã được dồn vào Kho Câu Sai!`}
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

