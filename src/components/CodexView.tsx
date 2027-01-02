import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Search, XCircle } from 'lucide-react';
import { ALL_QUESTIONS } from '../utils/questionPool';
import { CHAPTER_INFO } from '../data/bloxFruits';
import { PlayerProgress } from '../types';
import { QuestionDiagram } from './QuestionDiagram';

interface CodexViewProps {
  progress: PlayerProgress;
}

export const CodexView: React.FC<CodexViewProps> = ({ progress }) => {
  const [search, setSearch] = useState('');
  const [chapter, setChapter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'mastered' | 'wrong' | 'unseen'>('all');
  const [showAnswers, setShowAnswers] = useState(true);
  const [page, setPage] = useState(1);
  const perPage = 20;

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return ALL_QUESTIONS.filter((q) => {
      if (chapter !== 'all' && q.chapter !== Number(chapter)) return false;
      const stat = progress.questionStats[q.id];
      if (statusFilter === 'mastered' && !(stat && stat.correct > 0 && stat.streak >= 1)) return false;
      if (statusFilter === 'wrong' && !(stat && stat.wrong > 0 && stat.streak === 0)) return false;
      if (statusFilter === 'unseen' && stat && stat.attempts > 0) return false;
      if (kw) {
        const hay = `${q.id} ${q.question} ${q.options.join(' ')}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }, [search, chapter, statusFilter, progress.questionStats]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const slice = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  return (
    <div className="container-max" style={{ paddingTop: 24, paddingBottom: 52 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <h1 className="font-display" style={{ fontSize: '2.3rem', margin: 0, color: '#7dd3fc' }}>
            SỔ TAY BÁCH KHOA 300 CÂU TRẮC NGHIỆM ERP
          </h1>
          <p style={{ margin: '4px 0 0', color: '#94a3b8' }}>
            Tra cứu nhanh toàn bộ {ALL_QUESTIONS.length} câu hỏi từ đề thi ôn tập ERP (bao gồm cả 35 câu có sơ đồ/hình ảnh SAP).
          </p>
        </div>

        <button className="bf-btn bf-btn-ghost" onClick={() => setShowAnswers((v) => !v)}>
          {showAnswers ? <EyeOff size={16} /> : <Eye size={16} />}
          {showAnswers ? 'Ẩn Đáp Án (Tự Dò)' : 'Hiện Đáp Án'}
        </button>
      </div>

      {/* Filters */}
      <div
        className="bf-panel"
        style={{
          padding: 14,
          display: 'flex',
          gap: 10,
          flexWrap: 'wrap',
          alignItems: 'center',
          marginBottom: 18,
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Tìm theo từ khóa (VD: Master data, Silo, PO, MRP, FI...)"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            style={{
              width: '100%',
              padding: '9px 12px 9px 36px',
              borderRadius: 10,
              border: '1.5px solid rgba(56,189,248,0.35)',
              background: '#0b1228',
              color: '#f8fafc',
              fontSize: '0.88rem',
            }}
          />
        </div>

        <select
          value={chapter}
          onChange={(e) => {
            setChapter(e.target.value);
            setPage(1);
          }}
          style={{
            padding: '9px 12px',
            borderRadius: 10,
            border: '1.5px solid rgba(56,189,248,0.35)',
            background: '#0b1228',
            color: '#f8fafc',
            fontWeight: 700,
          }}
        >
          <option value="all">Tất cả 7 Chương</option>
          {Object.entries(CHAPTER_INFO).map(([k, v]) => (
            <option key={k} value={k}>
              {v.title}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as typeof statusFilter);
            setPage(1);
          }}
          style={{
            padding: '9px 12px',
            borderRadius: 10,
            border: '1.5px solid rgba(56,189,248,0.35)',
            background: '#0b1228',
            color: '#f8fafc',
            fontWeight: 700,
          }}
        >
          <option value="all">Mọi trạng thái ({ALL_QUESTIONS.length})</option>
          <option value="mastered">Đã thuộc</option>
          <option value="wrong">Từng làm sai</option>
          <option value="unseen">Chưa luyện</option>
        </select>

        <div style={{ fontSize: '0.85rem', color: '#7dd3fc', fontWeight: 800 }}>
          Tìm thấy: {filtered.length} câu
        </div>
      </div>

      {/* Question List */}
      <div style={{ display: 'grid', gap: 14 }}>
        {slice.map((q) => {
          const stat = progress.questionStats[q.id];
          const chInfo = CHAPTER_INFO[q.chapter];
          return (
            <div key={q.id} className="bf-panel" style={{ padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="badge-pill" style={{ background: 'rgba(56,189,248,0.2)', color: '#7dd3fc' }}>
                    Câu #{q.id}
                  </span>
                  <span className="badge-pill" style={{ background: `${chInfo?.color || '#38bdf8'}26`, color: chInfo?.color || '#38bdf8' }}>
                    Chương {q.chapter}
                  </span>
                  <span className="badge-pill" style={{ background: 'rgba(250,204,21,0.16)', color: '#fde047' }}>
                    Mức {q.difficulty}
                  </span>
                </div>
                {stat && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.8rem', fontWeight: 700 }}>
                    <span style={{ color: '#34d399', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={14} /> {stat.correct}
                    </span>
                    <span style={{ color: '#fb7185', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <XCircle size={14} /> {stat.wrong}
                    </span>
                  </div>
                )}
              </div>

              <div style={{ fontSize: '1.02rem', fontWeight: 700, color: '#f8fafc', lineHeight: 1.5 }}>
                {q.question}
              </div>

              <QuestionDiagram images={q.images} />

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 8, marginTop: 12 }}>
                {q.options.map((opt, idx) => {
                  const isCorrect = idx === q.answer;
                  return (
                    <div
                      key={idx}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: `1.5px solid ${showAnswers && isCorrect ? '#10b981' : 'rgba(148,163,184,0.2)'}`,
                        background: showAnswers && isCorrect ? 'rgba(16,185,129,0.18)' : 'rgba(15,23,42,0.65)',
                        color: showAnswers && isCorrect ? '#d1fae5' : '#cbd5e1',
                        fontSize: '0.88rem',
                        fontWeight: showAnswers && isCorrect ? 800 : 500,
                      }}
                    >
                      <strong style={{ color: showAnswers && isCorrect ? '#34d399' : '#7dd3fc', marginRight: 6 }}>
                        {String.fromCharCode(65 + idx)}.
                      </strong>
                      {opt}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 22 }}>
          <button className="bf-btn bf-btn-ghost" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
            Trang trước
          </button>
          <span style={{ fontWeight: 800, color: '#cbd5e1' }}>
            Trang {safePage} / {totalPages}
          </span>
          <button className="bf-btn bf-btn-ghost" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
            Trang sau
          </button>
        </div>
      )}
    </div>
  );
};

