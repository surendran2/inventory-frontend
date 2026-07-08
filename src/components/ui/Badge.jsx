import { twMerge } from 'tailwind-merge';

export default function Badge({ children, variant = 'gray', className = '' }) {
  const variants = {
    gray: 'bg-slate-100 text-slate-800',
    red: 'bg-red-100 text-red-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    green: 'bg-green-100 text-green-800',
    blue: 'bg-blue-100 text-blue-800',
    primary: 'bg-primary-100 text-primary-800',
  };

  const classes = twMerge(
    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
    variants[variant] || variants.gray,
    className
  );

  return (
    <span className={classes}>
      {children}
    </span>
  );
}
