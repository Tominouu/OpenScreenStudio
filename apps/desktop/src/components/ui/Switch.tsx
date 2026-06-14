import { cn } from '@/lib/utils';

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  className?: string;
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  className,
}: SwitchProps) {
  return (
    <label className={cn('flex items-start gap-3 cursor-pointer group', className)}>
      <div className="relative flex-shrink-0 mt-0.5">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only"
        />
        <div
          className={cn(
            'w-10 h-6 rounded-full transition-colors duration-200',
            checked ? 'bg-accent-500' : 'bg-surface-700 group-hover:bg-surface-600',
          )}
        >
          <div
            className={cn(
              'w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200',
              checked ? 'translate-x-5' : 'translate-x-1',
            )}
            style={{ marginTop: '4px' }}
          />
        </div>
      </div>
      {(label || description) && (
        <div className="flex flex-col">
          {label && <span className="text-sm font-medium text-surface-200">{label}</span>}
          {description && (
            <span className="text-xs text-surface-500 mt-0.5">{description}</span>
          )}
        </div>
      )}
    </label>
  );
}
