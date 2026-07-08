import { twMerge } from 'tailwind-merge';

export default function SkeletonLoader({ className = '', variant = 'text' }) {
  const variants = {
    text: 'h-4 bg-slate-200 rounded',
    circular: 'rounded-full bg-slate-200',
    rectangular: 'bg-slate-200 rounded-md',
  };

  return (
    <div 
      className={twMerge('animate-pulse', variants[variant], className)} 
    />
  );
}
