import { useId, type InputHTMLAttributes, type Ref } from 'react';
import { cn } from '@/shared/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  ref?: Ref<HTMLInputElement>;
}

export const Input = ({
  className,
  label,
  error,
  helperText,
  id,
  ref,
  ...props
}: InputProps) => {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold uppercase tracking-wider text-[#1f1f1f] dark:text-[#f4f1ea]">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={cn(
          'w-full rounded-sm border bg-[#fffefa] px-3.5 py-2.5 text-sm text-[#1f1f1f] placeholder-[#8b877e] transition-colors',
          'border-[#d4cfc5] hover:border-[#1f1f1f] focus:border-[#1f1f1f] focus:outline-none focus:ring-1 focus:ring-[#1f1f1f]',
          'dark:bg-[#141312] dark:text-[#f4f1ea] dark:placeholder-[#7b766d] dark:border-[#3f3c36] dark:hover:border-[#f4f1ea] dark:focus:border-[#f4f1ea] dark:focus:ring-[#f4f1ea]',
          error && 'border-[#da4933] focus:border-[#da4933] focus:ring-[#da4933]',
          className
        )}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-xs text-[#da4933] font-medium" role="alert">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p id={helperId} className="text-xs text-[#5c5a55] dark:text-[#aba59b]">
          {helperText}
        </p>
      )}
    </div>
  );
};
