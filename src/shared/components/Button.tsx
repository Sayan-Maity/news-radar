import type { ButtonHTMLAttributes, Ref } from 'react';
import { cn } from '@/shared/utils/cn';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export const Button = ({
  className,
  variant = 'primary',
  size = 'md',
  isLoading,
  children,
  disabled,
  ref,
  ...props
}: ButtonProps) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';

  const variants = {
    primary:
      'bg-[#1f1f1f] hover:bg-[#da4933] text-white dark:bg-[#f4f1ea] dark:text-[#141312] dark:hover:bg-[#da4933] dark:hover:text-white focus-visible:ring-[#1f1f1f]',
    secondary:
      'bg-[#f5f2eb] hover:bg-[#ebe6dc] text-[#1f1f1f] border border-[#d4cfc5] dark:bg-[#262421] dark:hover:bg-[#2e2c28] dark:text-[#f4f1ea] dark:border-[#3f3c36]',
    outline:
      'border border-[#d4cfc5] bg-white text-[#1f1f1f] hover:border-[#1f1f1f] hover:bg-[#fffefa] dark:border-[#3f3c36] dark:bg-[#1c1b19] dark:text-[#f4f1ea] dark:hover:border-[#f4f1ea]',
    danger: 'bg-[#da4933] hover:bg-[#c43b27] text-white',
    ghost:
      'text-[#5c5a55] hover:text-[#1f1f1f] hover:bg-[#f5f2eb] dark:text-[#aba59b] dark:hover:text-[#f4f1ea] dark:hover:bg-[#262421]',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2 gap-2',
    lg: 'text-base px-5 py-2.5 gap-2',
  };

  return (
    <button
      ref={ref}
      disabled={disabled || isLoading}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {isLoading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      )}
      {children}
    </button>
  );
};
