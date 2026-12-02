import React from 'react';
import { BUILDINGS_CATALOG } from '../core/catalog';

/**
 * Renders a crisp, bespoke miniature isometric SVG illustration of any building in the catalog
 * for shop cards and the building inspector!
 */
export const BuildingThumb: React.FC<{ defId: string; size?: number }> = ({ defId, size = 44 }) => {
  const def = BUILDINGS_CATALOG[defId];
  if (!def) return null;

  const { archetype, roofColor, wallColor, accentColor } = def.visualStyle;
  const hex = (n: number) => `#${n.toString(16).padStart(6, '0')}`;
  const rCol = hex(roofColor);
  const wCol = hex(wallColor);
  const aCol = hex(accentColor);

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="building-iso-thumb">
      {/* Base isometric grass/stone diamond */}
      <polygon
        points="32,58 6,45 32,32 58,45"
        fill={def.category === 'decoration' ? '#6EE7B7' : '#CBD5E1'}
        stroke="#0F172A"
        strokeOpacity="0.25"
        strokeWidth="1.2"
      />

      {archetype === 'road' && (
        <>
          <polygon points="32,55 11,44.5 32,34 53,44.5" fill="#334155" />
          <line x1="18" y1="41" x2="46" y2="48" stroke="#FACC15" strokeWidth="2.2" strokeDasharray="4 3" />
        </>
      )}

      {archetype === 'farm_plot' && (
        <>
          <polygon points="32,55 10,44 32,33 54,44" fill="#5C3A21" stroke="#78350F" strokeWidth="1.5" />
          <circle cx="24" cy="43" r="3.5" fill="#22C55E" />
          <circle cx="32" cy="39" r="3.5" fill="#22C55E" />
          <circle cx="40" cy="43" r="3.5" fill="#22C55E" />
          <circle cx="32" cy="47" r="3.5" fill="#22C55E" />
          <circle cx="24" cy="42" r="1.6" fill="#EF4444" />
          <circle cx="32" cy="38" r="1.6" fill="#EF4444" />
          <circle cx="40" cy="42" r="1.6" fill="#EF4444" />
          <circle cx="32" cy="46" r="1.6" fill="#EF4444" />
        </>
      )}

      {archetype === 'builder_hut' && (
        <>
          <polygon points="28,52 12,44 12,28 28,36" fill="#D97706" />
          <polygon points="28,52 42,45 42,29 28,36" fill="#B45309" />
          <polygon points="27,21 10,29 28,37 44,29" fill="#92400E" />
          <rect x="40" y="40" width="11" height="6" rx="1" fill="#EF4444" />
        </>
      )}

      {(archetype === 'cottage' || archetype === 'suburban') && (
        <>
          {/* Chimney */}
          <rect x="39" y="16" width="5" height="14" fill="#991B1B" />
          {/* Left & Right Walls */}
          <polygon points="32,52 14,43 14,27 32,36" fill={wCol} />
          <polygon points="32,52 50,43 50,27 32,36" fill="#CBD5E1" />
          {/* Pitched Roof */}
          <polygon points="32,14 11,27 32,37 53,27" fill={rCol} />
          {/* Door & Window */}
          <polygon points="22,47 26,49 26,41 22,39" fill="#78350F" />
          <polygon points="16,38 20,40 20,34 16,32" fill="#FEF08A" />
        </>
      )}

      {(archetype === 'apartment' || archetype === 'skyscraper') && (
        <>
          <polygon points="32,54 15,45 15,12 32,20" fill={wCol} />
          <polygon points="32,54 49,45 49,12 32,20" fill="#94A3B8" />
          <polygon points="32,4 15,12 32,20 49,12" fill={rCol} />
          {/* Windows grid */}
          <line x1="20" y1="22" x2="28" y2="26" stroke="#FEF08A" strokeWidth="3" />
          <line x1="20" y1="30" x2="28" y2="34" stroke="#FEF08A" strokeWidth="3" />
          <line x1="20" y1="38" x2="28" y2="42" stroke="#FEF08A" strokeWidth="3" />
        </>
      )}

      {archetype === 'barn' && (
        <>
          <polygon points="29,53 12,44 12,26 29,35" fill="#DC2626" />
          <polygon points="29,53 43,46 43,28 29,35" fill="#991B1B" />
          <polygon points="28,16 11,26 29,35 44,28" fill="#7F1D1D" />
          {/* Silo */}
          <rect x="43" y="18" width="10" height="26" rx="5" fill="#CBD5E1" />
          <circle cx="48" cy="19" r="5" fill="#F8FAFC" />
        </>
      )}

      {(archetype === 'bakery' ||
        archetype === 'coffee' ||
        archetype === 'burger' ||
        archetype === 'cinema' ||
        archetype === 'mall') && (
        <>
          <polygon points="32,53 13,43.5 13,24 32,33.5" fill={wCol} />
          <polygon points="32,53 51,43.5 51,24 32,33.5" fill="#CBD5E1" />
          <polygon points="32,15 13,24 32,33.5 51,24" fill={rCol} />
          {/* Striped Store Awning */}
          <polygon points="31,45 14,36.5 17,33 34,41.5" fill={aCol} />
          {/* Rooftop Emblem */}
          <circle cx="32" cy="19" r="5.5" fill="#FACC15" stroke="#FEF08A" strokeWidth="1.4" />
        </>
      )}

      {(archetype === 'town_hall' ||
        archetype === 'bank' ||
        archetype === 'police' ||
        archetype === 'school' ||
        archetype === 'hospital' ||
        archetype === 'train_station' ||
        archetype === 'sea_port') && (
        <>
          <polygon points="32,54 11,43.5 11,25 32,35.5" fill={wCol} />
          <polygon points="32,54 53,43.5 53,25 32,35.5" fill="#CBD5E1" />
          <polygon points="32,14 11,25 32,35.5 53,25" fill={rCol} />
          <circle cx="32" cy="17" r="6" fill={aCol} />
        </>
      )}

      {archetype === 'wind_turbine' && (
        <>
          <line x1="32" y1="46" x2="32" y2="18" stroke="#F8FAFC" strokeWidth="3.5" />
          <line x1="32" y1="18" x2="18" y2="10" stroke="#E0F2FE" strokeWidth="2.5" />
          <line x1="32" y1="18" x2="47" y2="12" stroke="#E0F2FE" strokeWidth="2.5" />
          <line x1="32" y1="18" x2="31" y2="33" stroke="#E0F2FE" strokeWidth="2.5" />
          <circle cx="32" cy="18" r="3" fill="#0284C7" />
        </>
      )}

      {(archetype === 'park' ||
        archetype === 'fountain' ||
        archetype === 'statue' ||
        archetype === 'landmark_tower') && (
        <>
          {archetype === 'park' ? (
            <>
              <rect x="30" y="32" width="4" height="13" fill="#78350F" />
              <circle cx="32" cy="26" r="11" fill="#22C55E" />
              <circle cx="28" cy="24" r="2.2" fill="#F472B6" />
              <circle cx="36" cy="27" r="2.2" fill="#FACC15" />
            </>
          ) : archetype === 'fountain' ? (
            <>
              <ellipse cx="32" cy="44" rx="16" ry="8" fill="#0EA5E9" stroke="#F8FAFC" strokeWidth="1.8" />
              <path d="M32 42V20" stroke="#E0F2FE" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="32" cy="18" r="4" fill="#FFFFFF" />
            </>
          ) : (
            <>
              <polygon points="32,50 22,45 26,12 38,12 42,45" fill="#FACC15" />
              <circle cx="32" cy="10" r="5" fill="#FEF08A" />
            </>
          )}
        </>
      )}
    </svg>
  );
};
