import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export const V1_Button = ({ children, className, ...props }: ButtonProps) => {
  return (
    <button
      {...props}
      className={`bg-[#1f1f2e] hover:bg-[#2d2d42] text-white font-semibold py-2 px-6 rounded-xl shadow-lg transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#9abcc0] focus:ring-opacity-50 ${className || ''}`}
    >
      {children}
    </button>
  );
};
