import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export default function Input({ label, error, className = '', ...props }: InputProps) {
    return (
        <div className="space-y-1.5">
            {label && (
                <label className="block text-sm font-medium text-surface-300">
                    {label}
                </label>
            )}
            <input
                className={`w-full px-4 py-2.5 bg-surface-800 border border-surface-600 rounded-lg
          text-surface-100 placeholder-surface-500 transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500
          ${error ? 'border-red-500 focus:ring-red-500/50' : ''} ${className}`}
                {...props}
            />
            {error && <p className="text-xs text-red-400">{error}</p>}
        </div>
    );
}
