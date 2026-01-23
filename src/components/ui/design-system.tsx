import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'outline' | 'ghost' | 'secondary' }>(
  ({ className, variant = 'primary', ...props }, ref) => {
    const variants = {
      primary: 'bg-primary hover:bg-[#36c21b] text-text-main shadow-lg shadow-primary/20',
      secondary: 'bg-brand-dark text-white hover:bg-brand-dark/90',
      outline: 'bg-transparent border border-gray-200 hover:border-primary hover:text-primary',
      ghost: 'bg-transparent hover:bg-gray-100 text-text-main',
    };

    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-lg px-6 py-3 font-bold transition-all transform active:scale-95 disabled:opacity-50',
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export const Badge = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <span className={cn('bg-primary text-text-main text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider', className)}>
    {children}
  </span>
);

export const Container = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn('mx-auto w-full max-w-[1280px] px-4 md:px-10', className)}>
    {children}
  </div>
);

export const SectionHeading = ({ title, subtitle, centered }: { title: string; subtitle?: string; centered?: boolean }) => (
  <div className={cn('mb-10', centered && 'text-center')}>
    <h2 className="font-serif text-3xl md:text-4xl text-text-main font-bold mb-2">{title}</h2>
    {subtitle && <p className="text-text-muted">{subtitle}</p>}
  </div>
);