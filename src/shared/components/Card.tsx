import type { HTMLAttributes, Ref } from 'react';
import { cn } from '@/shared/utils/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export const Card = ({
  className,
  children,
  ref,
  ...props
}: CardProps) => {
  return (
    <div
      ref={ref}
      className={cn(
        'rounded-sm border border-[#e4e0d8] bg-white p-5 transition-colors',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
