import React from 'react';

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-7 h-7' }) => {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="2"
        y="2"
        width="28"
        height="28"
        rx="7"
        className="fill-zinc-900 dark:fill-zinc-100"
      />
      <path
        d="M8.5 11.5H23.5M8.5 11.5V15.5M13.5 11.5V14.5M18.5 11.5V14.5M23.5 11.5V15.5"
        className="stroke-white dark:stroke-zinc-900"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 20.5H22.5M22.5 20.5L19.5 17.75M22.5 20.5L19.5 23.25"
        className="stroke-blue-400 dark:stroke-blue-600"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
