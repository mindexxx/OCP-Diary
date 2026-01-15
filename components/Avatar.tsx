
import React from 'react';

interface AvatarProps {
  type: string;
  color: string;
  size?: number;
}

export const Avatar: React.FC<AvatarProps> = ({ type, color, size = 50 }) => {
  const renderPath = () => {
    switch (type) {
      case 'bear':
        return (
          <g>
            <circle cx="30" cy="30" r="10" fill="#1a1a1a" />
            <circle cx="70" cy="30" r="10" fill="#1a1a1a" />
            <circle cx="50" cy="55" r="35" fill={color} stroke="#1a1a1a" strokeWidth="3" />
            <circle cx="40" cy="45" r="4" fill="#1a1a1a" />
            <circle cx="60" cy="45" r="4" fill="#1a1a1a" />
            <path d="M 45 60 Q 50 65 55 60" stroke="#1a1a1a" strokeWidth="2" fill="none" />
          </g>
        );
      case 'cat':
        return (
          <g>
            <polygon points="20,40 35,10 50,40" fill="#1a1a1a" />
            <polygon points="80,40 65,10 50,40" fill="#1a1a1a" />
            <circle cx="50" cy="60" r="35" fill={color} stroke="#1a1a1a" strokeWidth="3" />
            <circle cx="40" cy="55" r="4" fill="#1a1a1a" />
            <circle cx="60" cy="55" r="4" fill="#1a1a1a" />
            <path d="M 35 65 Q 50 75 65 65" stroke="#1a1a1a" strokeWidth="2" fill="none" />
          </g>
        );
      case 'frog':
        return (
          <g>
            <circle cx="35" cy="30" r="12" fill={color} stroke="#1a1a1a" strokeWidth="3" />
            <circle cx="65" cy="30" r="12" fill={color} stroke="#1a1a1a" strokeWidth="3" />
            <circle cx="50" cy="60" r="35" fill={color} stroke="#1a1a1a" strokeWidth="3" />
            <circle cx="35" cy="30" r="4" fill="#1a1a1a" />
            <circle cx="65" cy="30" r="4" fill="#1a1a1a" />
            <path d="M 30 65 Q 50 85 70 65" stroke="#1a1a1a" strokeWidth="3" fill="none" />
          </g>
        );
      default:
        return (
          <g>
            <circle cx="50" cy="50" r="40" fill={color} stroke="#1a1a1a" strokeWidth="3" />
            <circle cx="40" cy="40" r="4" fill="#1a1a1a" />
            <circle cx="60" cy="40" r="4" fill="#1a1a1a" />
            <path d="M 40 60 Q 50 70 60 60" stroke="#1a1a1a" strokeWidth="2" fill="none" />
          </g>
        );
    }
  };

  return (
    <svg 
      viewBox="0 0 100 100" 
      width={size} 
      height={size} 
      className="inline-block"
    >
      {renderPath()}
    </svg>
  );
};
