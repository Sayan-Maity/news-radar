import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/utils/cn';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple';
  size?: 'sm' | 'md';
}

export const Badge = ({
  className,
  variant = 'default',
  size = 'md',
  children,
  ...props
}: BadgeProps) => {
  const variants = {
    default: 'bg-[#f5f2eb] text-[#1f1f1f] border-[#d4cfc5]',
    success: 'bg-[#f3f6f1] text-[#28593a] border-[#c8dacb]',
    warning: 'bg-[#fdf6ec] text-[#8a5210] border-[#ebd4b3]',
    danger: 'bg-[#fdf1ef] text-[#da4933] border-[#f2c3bb]',
    info: 'bg-[#1f1f1f] text-white border-[#1f1f1f]',
    purple: 'bg-[#da4933] text-white border-[#da4933]',
  };

  const sizes = {
    sm: 'text-[10px] px-2.5 py-0.5 font-medium tracking-wide',
    md: 'text-xs px-3 py-1 font-medium',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border transition-colors',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
