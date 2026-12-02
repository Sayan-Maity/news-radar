import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/utils/cn';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {}

export const Skeleton = ({ className, ...props }: SkeletonProps) => {
  return (
    <div
      className={cn('animate-pulse rounded-sm bg-[#ede9df] dark:bg-[#2b2926]', className)}
      aria-hidden="true"
      {...props}
    />
  );
};
