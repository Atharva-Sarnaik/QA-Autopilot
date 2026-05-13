'use client';
import React from 'react';
import { useRouter } from 'next/navigation';

interface MutatedButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string; // We'll ignore this mostly and use inline styles for chaos
}

export const V2_Button = ({ children, onClick, href }: MutatedButtonProps) => {
  const router = useRouter();

  const handleClick = () => {
    if (onClick) onClick();
    if (href) router.push(href);
  };

  // Use pseudo-random static values based on children length to avoid hydration mismatch
  const getPseudoId = (seed: number) => `x${(seed * 12345 % 9999).toString(16)}`;
  const seed = typeof children === 'string' ? children.length : 5;

  const randomPadding = seed % 2 === 0 ? '12px 24px' : '0.8rem 1.4rem';
  const randomRadius = seed % 3 === 0 ? '12px' : '0.75rem';

  return (
    <div data-wrap-alpha={getPseudoId(seed+1)} className="flex justify-center items-center w-full sm:w-auto">
      <div data-layer-beta={getPseudoId(seed+2)} style={{ padding: '2px', background: 'transparent' }}>
        <div
          data-xt-id={`btn-${getPseudoId(seed+3)}`}
          data-action-trigger={getPseudoId(seed+4)}
          onClick={handleClick}
          style={{
            backgroundColor: '#9abcc0', // Sage theme color
            color: '#ffffff',
            padding: randomPadding,
            borderRadius: randomRadius,
            cursor: 'pointer',
            textAlign: 'center',
            fontWeight: 600,
            boxShadow: '0 4px 6px -1px rgba(154, 188, 192, 0.3)',
            userSelect: 'none',
            transition: 'all 0.2s ease-in-out'
          }}
          className="hover:brightness-95 active:scale-95" 
        >
          <span data-inner-text={getPseudoId(seed+5)}>{children}</span>
        </div>
      </div>
    </div>
  );
};
