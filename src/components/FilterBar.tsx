import React from 'react';
import { Filter } from 'lucide-react';
import { GameFilterConfig } from '../types';
import { CHAPTER_INFO } from '../data/bloxFruits';

interface FilterBarProps {
  filter: GameFilterConfig;
  onChange: (next: GameFilterConfig) => void;
  wrongCount: number;
  poolSize: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({ filter, onChange, wrongCount, poolSize }) => {
  return (
    <div
      className="bf-panel"
      style={{
        padding: '10px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        flexWrap: 'wrap',
        marginBottom: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#7dd3fc', fontWeight: 800, fontSize: '0.84rem' }}>
        <Filter size={15} /> Bộ Câu Hỏi ({poolSize} câu):
      </div>

      <select
        value={String(filter.chapter)}
        onChange={(e) =>
          onChange({
            ...filter,
            chapter: e.target.value === 'all' ? 'all' : Number(e.target.value),
          })
        }
        style={{
          background: '#0f172a',
          color: '#f8fafc',
          border: '1.5px solid rgba(56,189,248,0.4)',
          borderRadius: 10,
          padding: '6px 10px',
          fontSize: '0.83rem',
          fontWeight: 700,
        }}
      >
        <option value="all">Tất cả 7 Chương (318 câu)</option>
        {Object.entries(CHAPTER_INFO).map(([ch, info]) => (
          <option key={ch} value={ch}>
            {info.title}
          </option>
        ))}
      </select>

      <select
        value={String(filter.difficulty)}
        onChange={(e) =>
          onChange({
            ...filter,
            difficulty: e.target.value === 'all' ? 'all' : Number(e.target.value),
          })
        }
        style={{
          background: '#0f172a',
          color: '#f8fafc',
          border: '1.5px solid rgba(56,189,248,0.4)',
          borderRadius: 10,
          padding: '6px 10px',
          fontSize: '0.83rem',
          fontWeight: 700,
        }}
      >
        <option value="all">Mọi độ khó</option>
        <option value="1">Mức 1 (Dễ)</option>
        <option value="2">Mức 2 (Trung bình)</option>
        <option value="3">Mức 3 (Khó / Boss)</option>
      </select>

      <label
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          cursor: 'pointer',
          fontSize: '0.83rem',
          fontWeight: 700,
          color: filter.onlyWrong ? '#fda4af' : '#cbd5e1',
          padding: '5px 10px',
          borderRadius: 10,
          background: filter.onlyWrong ? 'rgba(244,63,94,0.2)' : 'rgba(15,23,42,0.7)',
          border: `1.5px solid ${filter.onlyWrong ? '#f43f5e' : 'rgba(148,163,184,0.25)'}`,
        }}
      >
        <input
          type="checkbox"
          checked={filter.onlyWrong}
          onChange={(e) => onChange({ ...filter, onlyWrong: e.target.checked })}
        />
        Ôn câu từng sai ({wrongCount})
      </label>
    </div>
  );
};

