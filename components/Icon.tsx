import React from 'react';

interface IconProps {
    className?: string;
}

export const GlobeIcon: React.FC<IconProps> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2h10a2 2 0 002-2v-1a2 2 0 012-2h1.945M7.707 4.5l.053.053a.5.5 0 010 .707l-.053.053a.5.5 0 01-.707 0l-.053-.053a.5.5 0 010-.707l.053-.053a.5.5 0 01.707 0zM12 21a9 9 0 100-18 9 9 0 000 18z" />
    </svg>
);

export const BallIcon: React.FC<IconProps> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <circle cx="12" cy="12" r="10" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 2a10 10 0 00-3.33 19.33" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

export const LandscapeIcon: React.FC<IconProps> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

export const TableIcon: React.FC<IconProps> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 10h16M6 10V18M18 10V18" />
    </svg>
);

export const ChairIcon: React.FC<IconProps> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 20v-8h10v8M7 8V4h10v4M7 20v-2m10 2v-2"/>
    </svg>
);

export const CarIcon: React.FC<IconProps> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path d="M4 12v6m16-6v6m-18-6h20m-17-6l3-6h8l3 6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="7" cy="18" r="2" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="17" cy="18" r="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

export const BirdIcon: React.FC<IconProps> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 6c0-2.21 1.79-4 4-4s4 1.79 4 4-1.79 4-4 4-4-1.79-4-4z"/>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 13.5c-1 3 2 6 6 4s3-5 1-6c-2.83-1.41-4.17-1.41-6 0z"/>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14 11l4 2-4 2"/>
    </svg>
);

export const DogIcon: React.FC<IconProps> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 18v-3h12v3m-5-3l4-5h2v3l-3 4M4 15V9h4l3-3 2 2v4m-4 5v-3m8-3v3" />
    </svg>
);

export const BombIcon: React.FC<IconProps> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 1.5a3 3 0 013 3v1.5h-6V4.5a3 3 0 013-3zM9 6h6"/>
      <circle cx="12" cy="14" r="7"/>
    </svg>
);