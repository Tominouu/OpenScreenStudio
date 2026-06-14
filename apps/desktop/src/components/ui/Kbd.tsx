import { cn } from '@/lib/utils';

interface KbdProps {
  children: string;
  className?: string;
}

export function Kbd({ children, className }: KbdProps) {
  return (
    <kbd className={cn('kbd', className)}>
      {children}
    </kbd>
  );
}
