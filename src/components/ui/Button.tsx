import type { ButtonHTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

type Variant = 'primary' | 'danger' | 'secondary';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
}

const baseClasses =
  'inline-flex items-center justify-center rounded-md border text-sm font-medium px-4 py-2 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed';

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-blue-900 text-white border-blue-900 hover:bg-blue-800 focus:ring-blue-900 disabled:bg-gray-300 disabled:border-gray-300 disabled:text-gray-600',
  danger:
    'bg-red-700 text-white border-red-700 hover:bg-red-600 focus:ring-red-700 disabled:bg-gray-300 disabled:border-gray-300 disabled:text-gray-600',
  secondary:
    'bg-white text-gray-900 border-gray-300 hover:bg-gray-50 focus:ring-blue-900 disabled:bg-gray-100 disabled:text-gray-400',
};

export function Button({
  variant = 'primary',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(baseClasses, variantClasses[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
}


