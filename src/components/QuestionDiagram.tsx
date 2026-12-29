import React, { useState } from 'react';
import { ZoomIn, X } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';

export const QuestionDiagram: React.FC<{ images?: string[] }> = ({ images }) => {
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);

  if (!images || images.length === 0) return null;

  return (
    <>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          marginTop: 10,
          marginBottom: 10,
        }}
      >
        {images.map((src, i) => (
          <div
            key={i}
            onClick={() => setZoomSrc(assetUrl(src))}
            style={{
              position: 'relative',
              background: '#ffffff',
              borderRadius: 12,
              padding: 6,
              border: '2px solid rgba(56, 189, 248, 0.5)',
              cursor: 'zoom-in',
              maxWidth: '100%',
            }}
            title="Nhấn để phóng to sơ đồ"
          >
            <img
              src={assetUrl(src)}
              alt={`Sơ đồ ERP ${i + 1}`}
              style={{
                maxHeight: 195,
                maxWidth: '100%',
                objectFit: 'contain',
                display: 'block',
                borderRadius: 6,
              }}
            />
            <span
              style={{
                position: 'absolute',
                right: 8,
                bottom: 8,
                background: 'rgba(15, 23, 42, 0.85)',
                color: '#38bdf8',
                borderRadius: 8,
                padding: '3px 7px',
                fontSize: '0.72rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <ZoomIn size={13} /> Phóng to
            </span>
          </div>
        ))}
      </div>

      {zoomSrc && (
        <div
          onClick={() => setZoomSrc(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: 'rgba(2, 6, 23, 0.88)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            cursor: 'zoom-out',
          }}
        >
          <button
            onClick={() => setZoomSrc(null)}
            className="bf-btn bf-btn-crimson"
            style={{ position: 'fixed', top: 20, right: 20 }}
          >
            <X size={18} /> Đóng
          </button>
          <img
            src={zoomSrc}
            alt="Sơ đồ ERP phóng to"
            style={{
              maxWidth: '94vw',
              maxHeight: '88vh',
              background: '#fff',
              padding: 12,
              borderRadius: 16,
              boxShadow: '0 20px 60px rgba(0,0,0,0.7)',
            }}
          />
        </div>
      )}
    </>
  );
};

