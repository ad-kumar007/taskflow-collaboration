import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task } from '../../store/boardStore';
import Avatar from '../ui/Avatar';
import { MessageSquare, Clock } from 'lucide-react';

interface TaskCardProps {
    task: Task;
    onClick?: () => void;
    isDragOverlay?: boolean;
}

const statusColors: Record<string, string> = {
    todo: 'bg-surface-500',
    in_progress: 'bg-amber-500',
    done: 'bg-emerald-500',
};

export default function TaskCard({ task, onClick, isDragOverlay }: TaskCardProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: task.id, disabled: isDragOverlay });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={onClick}
            className={`bg-surface-800 border border-surface-700/50 rounded-xl p-3.5
        hover:border-brand-500/30 transition-all duration-200 cursor-pointer group
        hover:shadow-md hover:shadow-brand-600/5
        ${isDragOverlay ? 'shadow-2xl ring-2 ring-brand-500/30' : ''}`}
        >
            {/* Status indicator */}
            <div className="flex items-center gap-2 mb-2">
                <div className={`w-2 h-2 rounded-full ${statusColors[task.status] || 'bg-surface-500'}`} />
                <span className="text-[10px] uppercase tracking-wider text-surface-500 font-medium">
                    {task.status.replace('_', ' ')}
                </span>
            </div>

            {/* Title */}
            <h4 className="text-sm font-medium text-surface-200 group-hover:text-brand-300 transition-colors line-clamp-2">
                {task.title}
            </h4>

            {/* Description preview */}
            {task.description && (
                <p className="text-xs text-surface-500 mt-1.5 line-clamp-2">{task.description}</p>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-surface-700/50">
                {/* Assignees */}
                <div className="flex -space-x-1.5">
                    {task.assignees?.slice(0, 3).map((a) => (
                        <Avatar key={a.user.id} name={a.user.name} size="sm" />
                    ))}
                    {(task.assignees?.length || 0) > 3 && (
                        <div className="w-6 h-6 rounded-full bg-surface-600 flex items-center justify-center
              text-[10px] text-surface-300 ring-2 ring-surface-800">
                            +{task.assignees.length - 3}
                        </div>
                    )}
                </div>

                {/* Meta */}
                <div className="flex items-center gap-2 text-surface-600">
                    {task.description && <MessageSquare className="w-3 h-3" />}
                    <Clock className="w-3 h-3" />
                </div>
            </div>
        </div>
    );
}
