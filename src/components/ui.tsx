import { ReactNode } from 'react';

export const Card = ({ children, className = '' }: { children: ReactNode; className?: string; key?: string | number }) => (
  <div className={`rounded-[28px] border-none bg-card shadow-sm ${className}`}>{children}</div>
);

export const CardHeader = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`p-4 ${className}`}>{children}</div>
);

export const CardTitle = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <h3 className={`text-lg font-semibold text-text-main ${className}`}>{children}</h3>
);

export const CardContent = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`p-4 pt-0 ${className}`}>{children}</div>
);
