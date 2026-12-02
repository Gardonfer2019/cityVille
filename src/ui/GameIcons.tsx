import React from 'react';
import { CropId } from '../core/types';

interface IconProps {
  size?: number;
  className?: string;
}

export const CoinIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="12" cy="12" r="10" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.6" />
    <circle cx="12" cy="12" r="7" fill="#FACC15" stroke="#D97706" strokeWidth="1.2" />
    <path
      d="M12 7.5v9M9.8 9.8c0-1 1-1.6 2.2-1.6s2.2.6 2.2 1.6c0 1.8-4.4 1.4-4.4 3.4 0 1 1 1.6 2.2 1.6s2.2-.6 2.2-1.6"
      stroke="#92400E"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
);

export const GoodsCrateIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 2L21 7V17L12 22L3 17V7L12 2Z" fill="#D97706" stroke="#FDE68A" strokeWidth="1.4" />
    <path d="M12 2L21 7L12 12L3 7L12 2Z" fill="#F59E0B" />
    <path d="M12 12V22M3 7L12 12L21 7M7.5 4.5L16.5 9.5" stroke="#78350F" strokeWidth="1.5" />
  </svg>
);

export const PopulationIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="9" cy="8" r="3.5" fill="#38BDF8" />
    <path d="M3 19.5c0-3.1 2.7-5.5 6-5.5s6 2.4 6 5.5" fill="#0284C7" />
    <circle cx="16.5" cy="9" r="2.8" fill="#7DD3FC" />
    <path d="M14 19.5c.3-2.3 2.1-4.2 4.5-4.2 1.6 0 2.5.8 3 2.2" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const EnergyBoltIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path
      d="M13.5 2L4.5 13.2H11.5L10.2 22L19.5 10.8H12.5L13.5 2Z"
      fill="#FACC15"
      stroke="#EA580C"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

export const BuilderHammerIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M5 19L14.5 9.5" stroke="#D97706" strokeWidth="3.2" strokeLinecap="round" />
    <path
      d="M11.5 5.5L15.5 3.5L20 8L17.5 10.5L13 6L11.5 5.5Z"
      fill="#CBD5E1"
      stroke="#64748B"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

export const PermitScrollIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="5" y="3" width="14" height="18" rx="2.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
    <path d="M8.5 8H15.5M8.5 11.5H15.5M8.5 15H12" stroke="#92400E" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="15.5" cy="16" r="2.3" fill="#EF4444" />
  </svg>
);

export const CityCashIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="2.5" y="5.5" width="19" height="13" rx="2.5" fill="#22C55E" stroke="#BBF7D0" strokeWidth="1.5" />
    <rect x="5" y="8" width="14" height="8" rx="1.2" stroke="#14532D" strokeWidth="1.2" />
    <circle cx="12" cy="12" r="2.6" fill="#BBF7D0" />
  </svg>
);

export const HeartRepIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path
      d="M12 20.5s-7.5-4.7-9.3-9.3C1.4 7.7 3.8 4 7.5 4c2.1 0 3.6 1.1 4.5 2.5C12.9 5.1 14.4 4 16.5 4c3.7 0 6.1 3.7 4.8 7.2-1.8 4.6-9.3 9.3-9.3 9.3z"
      fill="#F43F5E"
      stroke="#FFE4E6"
      strokeWidth="1.4"
    />
  </svg>
);

export const StarRankIcon: React.FC<IconProps & { filled?: boolean }> = ({
  size = 14,
  filled = true,
  className
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path
      d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9L12 2.5z"
      fill={filled ? '#FACC15' : 'rgba(255,255,255,0.16)'}
      stroke={filled ? '#FEF08A' : 'rgba(255,255,255,0.35)'}
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

export const TownHallCrestIcon: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 3L3 8h18L12 3z" fill="#38BDF8" />
    <path d="M5 9v9M9.5 9v9M14.5 9v9M19 9v9" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" />
    <rect x="3" y="18" width="18" height="3" rx="1" fill="#0284C7" />
  </svg>
);

export const CropSvgIcon: React.FC<{ cropId: CropId; size?: number }> = ({ cropId, size = 18 }) => {
  switch (cropId) {
    case 'strawberry':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M12 6c4.5 0 6.5 3.5 5.5 8-1 4.2-3.5 7-5.5 7s-4.5-2.8-5.5-7C5.5 9.5 7.5 6 12 6z" fill="#EF4444" />
          <path d="M8 5.5L12 8l4-2.5L13.5 3 12 5 10.5 3 8 5.5z" fill="#22C55E" />
          <circle cx="10.5" cy="11.5" r="0.9" fill="#FEF08A" />
          <circle cx="13.5" cy="12" r="0.9" fill="#FEF08A" />
          <circle cx="12" cy="15.5" r="0.9" fill="#FEF08A" />
        </svg>
      );
    case 'wheat':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M12 21V5" stroke="#CA8A04" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="9.5" cy="8" rx="2" ry="3.2" transform="rotate(-25 9.5 8)" fill="#FACC15" />
          <ellipse cx="14.5" cy="8" rx="2" ry="3.2" transform="rotate(25 14.5 8)" fill="#FACC15" />
          <ellipse cx="9.5" cy="13" rx="2" ry="3.2" transform="rotate(-25 9.5 13)" fill="#EAB308" />
          <ellipse cx="14.5" cy="13" rx="2" ry="3.2" transform="rotate(25 14.5 13)" fill="#EAB308" />
        </svg>
      );
    case 'corn':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <rect x="8.5" y="4" width="7" height="13" rx="3.5" fill="#FACC15" />
          <path d="M6 12c0 5 3 9 6 9s6-4 6-9c-2 1.5-4 4-6 6-2-2-4-4.5-6-6z" fill="#16A34A" />
        </svg>
      );
    case 'tomato':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="13" r="7.5" fill="#DC2626" />
          <path d="M9 6.5L12 9l3-2.5L12 4 9 6.5z" fill="#15803D" stroke="#22C55E" strokeWidth="1.2" />
        </svg>
      );
    case 'pumpkin':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <ellipse cx="8.5" cy="13.5" rx="4.5" ry="6.5" fill="#EA580C" />
          <ellipse cx="15.5" cy="13.5" rx="4.5" ry="6.5" fill="#EA580C" />
          <ellipse cx="12" cy="13.5" rx="4.8" ry="7" fill="#F97316" />
          <path d="M12 6.5V3.5l2-1" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
  }
};

export const CharacterAvatarSvg: React.FC<{
  role: 'samantha' | 'charlie' | 'marina' | 'friend';
  size?: number;
}> = ({ role, size = 34 }) => {
  const bg =
    role === 'samantha' ? '#0284C7' : role === 'charlie' ? '#B45309' : '#0F766E';
  const hatColor =
    role === 'samantha' ? '#FACC15' : role === 'charlie' ? '#1E3A8A' : '#F8FAFC';

  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" rx="11" fill={bg} />
      <path d="M9 38c1.5-6.5 5.5-10 11-10s9.5 3.5 11 10" fill="#1E293B" />
      <circle cx="20" cy="18" r="7.5" fill="#FDE68A" />
      {role === 'samantha' && (
        <path d="M12 18c0-6 4-10 8-10s8 4 8 10c-2-2.5-5-4-8-4s-6 1.5-8 4z" fill="#92400E" />
      )}
      {role !== 'samantha' && (
        <path d="M12 13h16l-1.5-4.5h-13L12 13z" fill={hatColor} />
      )}
      <circle cx="17.5" cy="18.5" r="1" fill="#0F172A" />
      <circle cx="22.5" cy="18.5" r="1" fill="#0F172A" />
      <path d="M17.5 22c1.2 1.1 3.8 1.1 5 0" stroke="#92400E" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
};
