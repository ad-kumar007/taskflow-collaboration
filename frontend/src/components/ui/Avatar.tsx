interface AvatarProps {
    name: string;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-10 h-10 text-base',
};

/** Generate a deterministic color from a string */
function getColor(str: string): string {
    const colors = [
        'bg-brand-500', 'bg-violet-500', 'bg-pink-500', 'bg-rose-500',
        'bg-amber-500', 'bg-emerald-500', 'bg-cyan-500', 'bg-blue-500',
    ];
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
}

export default function Avatar({ name, size = 'md', className = '' }: AvatarProps) {
    const initials = name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    return (
        <div
            className={`${sizeClasses[size]} ${getColor(name)} rounded-full flex items-center
        justify-center font-semibold text-white ring-2 ring-surface-900 ${className}`}
            title={name}
        >
            {initials}
        </div>
    );
}
