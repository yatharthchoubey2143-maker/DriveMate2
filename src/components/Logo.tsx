import React, { useState } from 'react'

const logoCandidates = ['/DriveMate Logo.png', '/logo.png'].map(src => encodeURI(src))

export default function Logo({ size = 64 }: { size?: number }) {
  const [imageSrc, setImageSrc] = useState(logoCandidates[0])
  const [imageError, setImageError] = useState(false)

  if (imageError) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="driveMateGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#b8c3d3" />
            <stop offset="45%" stopColor="#d4dae1" />
            <stop offset="100%" stopColor="#0b4f91" />
          </linearGradient>
          <radialGradient id="shine" cx="0.3" cy="0.3" r="0.8">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="64" height="64" rx="12" fill="#02060c" />
        <path d="M16 50 L34 16 H54 C58 16 58 28 54 28 H39 L25 50 Z" fill="url(#driveMateGradient)" stroke="#7ea7d0" strokeWidth="1.5" />
        <path d="M20 44 L34 20 H50 C53 20 53 28 50 28 H35 L24 44 Z" fill="#061426" opacity="0.9" />
        <path d="M15 46 L23 34 H33 L25 46 Z" fill="#0b2340" opacity="0.95" />
        <path d="M36 18 L50 18 C56 18 58 24 58 28 C58 32 56 38 50 38 H42 L36 18 Z" fill="#071722" opacity="0.95" />
        <path d="M41 16 L56 16 C60 16 60 24 56 24 L44 24 L41 16 Z" fill="#00a8ff" opacity="0.95" />
        <circle cx="34" cy="24" r="20" fill="url(#shine)" opacity="0.15" />
      </svg>
    )
  }

  return (
    <div style={{ width: size, height: size }}>
      <img
        src={imageSrc}
        alt="DriveMate"
        width={size}
        height={size}
        className="block w-full h-full object-contain"
        onError={() => {
          if (imageSrc === logoCandidates[0]) {
            setImageSrc(logoCandidates[1])
          } else {
            setImageError(true)
          }
        }}
      />
    </div>
  )
}
