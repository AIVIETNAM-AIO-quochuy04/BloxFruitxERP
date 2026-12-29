import React from 'react';
import { DevilFruit, SeaBoss } from '../types';

/**
 * Iconic Roblox Blox Fruits 3D Stylized Cube Fruit SVG
 * Matches the signature square/blocky fruit aesthetic with stems, glowing eyes, and elemental details.
 */
export const DevilFruitCube: React.FC<{
  fruit: DevilFruit;
  size?: number;
  className?: string;
  glowing?: boolean;
}> = ({ fruit, size = 84, className = '', glowing = true }) => {
  const gradId = `fruit-grad-${fruit.id}-${size}`;
  const sideGradId = `fruit-side-${fruit.id}-${size}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={className}
      style={{
        filter: glowing ? `drop-shadow(0 0 12px ${fruit.glowColor})` : undefined,
        overflow: 'visible',
      }}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={fruit.secondaryColor} />
          <stop offset="55%" stopColor={fruit.primaryColor} />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={sideGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={fruit.primaryColor} />
          <stop offset="100%" stopColor="#0b1120" />
        </linearGradient>
      </defs>

      {/* Outer Elemental Aura */}
      {fruit.cubePattern === 'kitsune' && (
        <g opacity="0.9">
          <path d="M18 76 Q4 44 26 24 Q20 48 30 66 Z" fill="#38bdf8" />
          <path d="M102 76 Q116 44 94 24 Q100 48 90 66 Z" fill="#7dd3fc" />
          <path d="M24 28 L34 8 L46 28 Z" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
          <path d="M96 28 L86 8 L74 28 Z" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
        </g>
      )}
      {fruit.cubePattern === 'dragon' && (
        <g>
          {/* Dragon Horns */}
          <path d="M26 30 Q14 10 34 6 Q32 18 42 26 Z" fill="#facc15" stroke="#991b1b" strokeWidth="2" />
          <path d="M94 30 Q106 10 86 6 Q88 18 78 26 Z" fill="#facc15" stroke="#991b1b" strokeWidth="2" />
          <path d="M12 64 Q4 52 18 46" stroke="#f43f5e" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M108 64 Q116 52 102 46" stroke="#f43f5e" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      )}
      {fruit.cubePattern === 'buddha' && (
        <circle cx="60" cy="64" r="48" fill="none" stroke="#fde047" strokeWidth="3.5" strokeDasharray="8 5" opacity="0.85" />
      )}
      {fruit.cubePattern === 'flame' && (
        <path
          d="M32 34 Q42 6 60 18 Q72 2 84 30 Q98 20 92 42 L28 42 Z"
          fill="#ff6b1a"
          stroke="#ffd166"
          strokeWidth="2"
        />
      )}
      {fruit.cubePattern === 'leopard' && (
        <g>
          <circle cx="28" cy="28" r="11" fill="#f59e0b" stroke="#78350f" strokeWidth="2.5" />
          <circle cx="92" cy="28" r="11" fill="#f59e0b" stroke="#78350f" strokeWidth="2.5" />
        </g>
      )}
      {fruit.cubePattern === 'trex' && (
        <g>
          <polygon points="36,26 44,10 52,26" fill="#ef4444" />
          <polygon points="52,24 60,6 68,24" fill="#ef4444" />
          <polygon points="68,26 76,10 84,26" fill="#ef4444" />
        </g>
      )}

      {/* Curly Blox Fruit Stem */}
      {fruit.cubePattern !== 'flame' && (
        <path
          d="M60 30 C60 16, 74 12, 76 20 C78 26, 68 28, 66 22"
          fill="none"
          stroke={fruit.cubePattern === 'buddha' ? '#fef08a' : '#22c55e'}
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}

      {/* Main 3D Rounded Cube Body */}
      <rect
        x="22"
        y="30"
        width="76"
        height="74"
        rx="18"
        fill={`url(#${gradId})`}
        stroke="#0f172a"
        strokeWidth="4"
      />
      {/* Top 3D Specular Highlight */}
      <rect
        x="29"
        y="36"
        width="62"
        height="16"
        rx="8"
        fill="#ffffff"
        opacity="0.22"
      />

      {/* Fruit-specific surface details */}
      {fruit.cubePattern === 'ice' && (
        <g stroke="#e0f2fe" strokeWidth="2.5" opacity="0.8">
          <path d="M36 42 L44 52 L36 62" fill="none" />
          <path d="M84 42 L76 52 L84 62" fill="none" />
        </g>
      )}
      {fruit.cubePattern === 'magma' && (
        <path d="M26 78 Q42 66 56 80 T94 74" fill="none" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
      )}
      {fruit.cubePattern === 'dough' && (
        <g opacity="0.85">
          <circle cx="60" cy="48" r="7" fill="none" stroke="#a855f7" strokeWidth="3" />
          <path d="M28 84 Q44 96 60 84 T92 84" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {fruit.cubePattern === 'leopard' && (
        <g fill="#78350f" opacity="0.7">
          <circle cx="34" cy="46" r="4" />
          <circle cx="86" cy="48" r="4.5" />
          <circle cx="34" cy="90" r="3.5" />
          <circle cx="84" cy="88" r="4" />
        </g>
      )}
      {fruit.cubePattern === 'dragon' && (
        <g stroke="#fde047" strokeWidth="2" opacity="0.55" fill="none">
          <path d="M30 88 Q45 80 60 88 Q75 80 90 88" />
          <path d="M35 96 Q50 88 65 96 Q80 88 88 96" />
        </g>
      )}

      {/* Iconic Blox Fruits Eyes */}
      <g>
        {fruit.cubePattern === 'dragon' || fruit.cubePattern === 'trex' || fruit.cubePattern === 'leopard' ? (
          <>
            {/* Fierce Beast Eyes */}
            <polygon points="36,56 54,64 40,70" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
            <polygon points="84,56 66,64 80,70" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
            <circle cx="46" cy="63" r="2.5" fill="#dc2626" />
            <circle cx="74" cy="63" r="2.5" fill="#dc2626" />
          </>
        ) : fruit.cubePattern === 'kitsune' ? (
          <>
            {/* Mystic Fox Eyes */}
            <path d="M35 64 Q45 55 54 64 Q45 70 35 64 Z" fill="#ffffff" stroke="#0369a1" strokeWidth="2" />
            <path d="M85 64 Q75 55 66 64 Q75 70 85 64 Z" fill="#ffffff" stroke="#0369a1" strokeWidth="2" />
            <circle cx="45" cy="63" r="3" fill="#0ea5e9" />
            <circle cx="75" cy="63" r="3" fill="#0ea5e9" />
          </>
        ) : (
          <>
            {/* Cute / Heroic Blox Cube Eyes */}
            <ellipse cx="45" cy="64" rx="6.5" ry="8" fill="#0f172a" />
            <ellipse cx="75" cy="64" rx="6.5" ry="8" fill="#0f172a" />
            <circle cx="47" cy="61" r="2.5" fill="#ffffff" />
            <circle cx="77" cy="61" r="2.5" fill="#ffffff" />
          </>
        )}
      </g>

      {/* Expression Mouth */}
      {fruit.cubePattern === 'trex' ? (
        <path d="M42 82 L48 77 L54 83 L60 77 L66 83 L72 77 L78 82" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinejoin="round" />
      ) : fruit.cubePattern === 'buddha' ? (
        <path d="M50 80 Q60 88 70 80" fill="none" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
      ) : (
        <path d="M48 80 Q60 87 72 80" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
      )}
    </svg>
  );
};

/**
 * Stylized Roblox Blox Fruits Character & Beast Transformation Model
 */
export const CharacterAvatar: React.FC<{
  fruit: DevilFruit;
  transformed?: boolean;
  attacking?: boolean;
  hurt?: boolean;
  size?: number;
}> = ({ fruit, transformed = false, attacking = false, hurt = false, size = 190 }) => {
  const animClass = attacking
    ? 'bf-attack-lunge'
    : hurt
    ? 'bf-hurt-shake'
    : transformed
    ? 'bf-float-fast'
    : 'bf-float';

  return (
    <div
      className={`relative inline-flex items-center justify-center ${animClass}`}
      style={{ width: size, height: size }}
    >
      {/* Transformation Aura Ring */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none transition-all duration-500"
        style={{
          background: transformed
            ? `radial-gradient(circle, ${fruit.glowColor} 0%, rgba(15,23,42,0) 72%)`
            : `radial-gradient(circle, ${fruit.glowColor}44 0%, rgba(15,23,42,0) 65%)`,
          transform: transformed ? 'scale(1.22)' : 'scale(0.95)',
        }}
      />

      <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id={`hero-body-${fruit.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={transformed ? fruit.secondaryColor : '#334155'} />
            <stop offset="100%" stopColor={transformed ? fruit.primaryColor : '#0f172a'} />
          </linearGradient>
          <linearGradient id={`hero-cape-${fruit.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={fruit.primaryColor} />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>

        {/* Ground Shadow / Haki Ring */}
        <ellipse
          cx="100"
          cy="182"
          rx={transformed ? 72 : 52}
          ry={transformed ? 14 : 10}
          fill={transformed ? fruit.primaryColor : '#020617'}
          opacity={transformed ? 0.5 : 0.65}
        />

        {/* Transformation Special Back Effects */}
        {transformed && fruit.id === 'kitsune' && (
          <g opacity="0.9">
            {[-55, -35, -18, 0, 18, 35, 55].map((deg, idx) => (
              <path
                key={idx}
                d="M100 130 Q80 65 100 18 Q120 65 100 130 Z"
                fill={idx % 2 === 0 ? '#38bdf8' : '#e0f2fe'}
                opacity="0.82"
                transform={`rotate(${deg} 100 130)`}
              />
            ))}
          </g>
        )}

        {transformed && fruit.id === 'dragon' && (
          <g>
            {/* Fiery Eastern Dragon Coils & Wings */}
            <path d="M25 140 Q5 85 52 45 Q38 95 66 118 Z" fill="#f43f5e" stroke="#facc15" strokeWidth="3" />
            <path d="M175 140 Q195 85 148 45 Q162 95 134 118 Z" fill="#f43f5e" stroke="#facc15" strokeWidth="3" />
            <path d="M40 165 Q100 198 160 165" fill="none" stroke="#10b981" strokeWidth="14" strokeLinecap="round" />
          </g>
        )}

        {transformed && fruit.id === 'buddha' && (
          <g>
            <circle cx="100" cy="88" r="78" fill="none" stroke="#fde047" strokeWidth="6" strokeDasharray="14 8" />
            <circle cx="100" cy="88" r="64" fill="#facc15" opacity="0.18" />
          </g>
        )}

        {transformed && fruit.id === 'dough' && (
          <g>
            <circle cx="42" cy="76" r="24" fill="none" stroke="#f5d0fe" strokeWidth="10" />
            <circle cx="158" cy="76" r="24" fill="none" stroke="#f5d0fe" strokeWidth="10" />
            <circle cx="42" cy="76" r="24" fill="none" stroke="#a855f7" strokeWidth="3" strokeDasharray="6 6" />
            <circle cx="158" cy="76" r="24" fill="none" stroke="#a855f7" strokeWidth="3" strokeDasharray="6 6" />
          </g>
        )}

        {transformed && (fruit.id === 'trex' || fruit.id === 'leopard') && (
          <g>
            <path d="M32 62 L58 78 L34 94" fill="none" stroke={fruit.secondaryColor} strokeWidth="5" strokeLinecap="round" />
            <path d="M168 62 L142 78 L166 94" fill="none" stroke={fruit.secondaryColor} strokeWidth="5" strokeLinecap="round" />
          </g>
        )}

        {/* Pirate Cape */}
        <path
          d="M60 95 L40 166 L160 166 L140 95 Z"
          fill={`url(#hero-cape-${fruit.id})`}
          stroke="#0f172a"
          strokeWidth="3.5"
        />

        {/* Roblox Blocky Legs */}
        <rect x="74" y="138" width="22" height="38" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="3.5" />
        <rect x="104" y="138" width="22" height="38" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="3.5" />

        {/* Roblox Blocky Torso */}
        <rect
          x="66"
          y="88"
          width="68"
          height="54"
          rx="10"
          fill={`url(#hero-body-${fruit.id})`}
          stroke="#0f172a"
          strokeWidth="4"
        />
        {/* Chest Emblem */}
        <polygon
          points="100,98 112,114 100,130 88,114"
          fill={fruit.secondaryColor}
          stroke="#0f172a"
          strokeWidth="2.5"
        />

        {/* Roblox Blocky Arms with Elemental Fists */}
        <rect
          x="42"
          y="92"
          width="22"
          height="46"
          rx="8"
          fill={transformed ? fruit.primaryColor : '#f5d0a9'}
          stroke="#0f172a"
          strokeWidth="3.5"
          transform="rotate(12 53 96)"
        />
        <rect
          x="136"
          y="92"
          width="22"
          height="46"
          rx="8"
          fill={transformed ? fruit.primaryColor : '#f5d0a9'}
          stroke="#0f172a"
          strokeWidth="3.5"
          transform={attacking ? 'rotate(-42 147 96)' : 'rotate(-12 147 96)'}
        />

        {/* Glowing Elemental Orb in Right Hand */}
        <circle
          cx={attacking ? 174 : 156}
          cy={attacking ? 105 : 138}
          r={transformed ? 17 : 12}
          fill={fruit.secondaryColor}
          stroke={fruit.primaryColor}
          strokeWidth="4"
        />

        {/* Roblox Blocky Head */}
        <rect
          x="72"
          y="38"
          width="56"
          height="48"
          rx="12"
          fill={transformed && (fruit.id === 'buddha' || fruit.id === 'dragon' || fruit.id === 'trex' || fruit.id === 'leopard') ? fruit.primaryColor : '#fde6c4'}
          stroke="#0f172a"
          strokeWidth="4"
        />

        {/* Headband / Spiky Anime Hair / Beast Horns */}
        {transformed && (fruit.id === 'dragon' || fruit.id === 'trex') ? (
          <g>
            <path d="M74 42 Q60 12 86 24 Z" fill="#facc15" stroke="#0f172a" strokeWidth="2.5" />
            <path d="M126 42 Q140 12 114 24 Z" fill="#facc15" stroke="#0f172a" strokeWidth="2.5" />
          </g>
        ) : transformed && fruit.id === 'kitsune' ? (
          <g>
            <polygon points="74,42 82,12 96,38" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" />
            <polygon points="126,42 118,12 104,38" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" />
          </g>
        ) : (
          <g>
            {/* Spiky Anime Hair */}
            <path
              d="M68 48 L74 22 L88 34 L100 18 L112 34 L126 22 L132 48 Z"
              fill="#0f172a"
              stroke={fruit.primaryColor}
              strokeWidth="2"
            />
            {/* Red Pirate Bandana */}
            <rect x="70" y="42" width="60" height="9" rx="3" fill="#ef4444" stroke="#0f172a" strokeWidth="2" />
          </g>
        )}

        {/* Glowing Eyes */}
        <rect
          x="82"
          y="58"
          width="12"
          height="7"
          rx="2"
          fill={transformed ? '#ffffff' : '#0f172a'}
        />
        <rect
          x="106"
          y="58"
          width="12"
          height="7"
          rx="2"
          fill={transformed ? '#ffffff' : '#0f172a'}
        />
        {transformed && (
          <>
            <circle cx="88" cy="61.5" r="2.5" fill={fruit.primaryColor} />
            <circle cx="112" cy="61.5" r="2.5" fill={fruit.primaryColor} />
          </>
        )}

        {/* Confident Smirk */}
        <path d="M90 74 Q100 81 112 73" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
      </svg>

      {transformed && (
        <div
          className="absolute -top-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider whitespace-nowrap shadow-lg"
          style={{
            background: `linear-gradient(90deg, ${fruit.primaryColor}, ${fruit.secondaryColor})`,
            color: '#0f172a',
          }}
        >
          ⚡ BIẾN HÌNH
        </div>
      )}
    </div>
  );
};

/**
 * Stylized Roblox Blox Fruits Raid Boss Avatar
 */
export const BossAvatar: React.FC<{
  boss: SeaBoss;
  hurt?: boolean;
  attacking?: boolean;
  size?: number;
}> = ({ boss, hurt = false, attacking = false, size = 195 }) => {
  const animClass = hurt ? 'bf-hurt-shake' : attacking ? 'bf-boss-lunge' : 'bf-float';

  return (
    <div
      className={`relative inline-flex items-center justify-center ${animClass}`}
      style={{ width: size, height: size }}
    >
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${boss.accentColor}55 0%, rgba(15,23,42,0) 70%)`,
          transform: 'scale(1.15)',
        }}
      />
      <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: 'visible' }}>
        {/* Boss Dark Haki Aura */}
        <circle cx="100" cy="100" r="78" fill="none" stroke={boss.accentColor} strokeWidth="3" strokeDasharray="10 8" opacity="0.7" />
        <ellipse cx="100" cy="182" rx="68" ry="12" fill={boss.accentColor} opacity="0.35" />

        {/* Boss Horns / Crown */}
        <path d="M56 54 Q30 14 74 34 Z" fill={boss.accentColor} stroke="#0f172a" strokeWidth="3" />
        <path d="M144 54 Q170 14 126 34 Z" fill={boss.accentColor} stroke="#0f172a" strokeWidth="3" />

        {/* Boss Armored Shoulders & Body */}
        <path
          d="M44 92 L62 172 L138 172 L156 92 L130 82 L70 82 Z"
          fill="#1e1b4b"
          stroke={boss.accentColor}
          strokeWidth="4"
        />
        <polygon points="100,95 124,122 100,152 76,122" fill={boss.accentColor} opacity="0.85" />

        {/* Boss Head */}
        <rect
          x="64"
          y="36"
          width="72"
          height="54"
          rx="14"
          fill="#0f172a"
          stroke={boss.accentColor}
          strokeWidth="4"
        />

        {/* Fierce Glowing Boss Eyes */}
        <polygon points="74,56 96,66 78,72" fill="#ef4444" />
        <polygon points="126,56 104,66 122,72" fill="#ef4444" />

        {/* Boss Fangs */}
        <path
          d="M80 79 L86 85 L92 79 L100 86 L108 79 L114 85 L120 79"
          fill="none"
          stroke="#f8fafc"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

