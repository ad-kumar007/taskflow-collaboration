import { useState } from 'react';
import { Task, BoardMember } from '../../store/boardStore';
import { taskApi } from '../../services/api';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Avatar from '../ui/Avatar';
import { Trash2, Save, UserPlus, UserMinus } from 'lucide-react';

interface TaskModalProps {
    task: Task;
    boardId: string;
    members: BoardMember[];
    onClose: () => void;
    onUpdate: (task: Task) => void;
    onDelete: (taskId: string) => void;
}

const STATUS_OPTIONS = [
    { value: 'todo', label: 'To Do', color: 'bg-surface-500' },
    { value: 'in_progress', label: 'In Progress', color: 'bg-amber-500' },
    { value: 'done', label: 'Done', color: 'bg-emerald-500' },
];

export default function TaskModal({ task, boardId, members, onClose, onUpdate, onDelete }: TaskModalProps) {
    const [title, setTitle] = useState(task.title);
    const [description, setDescription] = useState(task.description || '');
    const [status, setStatus] = useState(task.status);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await taskApi.update(task.id, { title, description, status });
            onUpdate(res.data.data);
            onClose();
        } catch (err) {
            console.error('Failed to update task:', err);
        }
        setSaving(false);
    };

    const handleDelete = async () => {
        if (!confirm('Delete this task?')) return;
        setDeleting(true);
        try {
            await taskApi.delete(task.id);
            onDelete(task.id);
        } catch (err) {
            console.error('Failed to delete task:', err);
        }
        setDeleting(false);
    };

    const handleAssign = async (userId: string) => {
        try {
            await taskApi.assign(task.id, userId);
            // Refresh task data
            const res = await taskApi.getById(task.id);
            onUpdate(res.data.data);
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to assign');
        }
    };

    const handleUnassign = async (userId: string) => {
        try {
            await taskApi.unassign(task.id, userId);
            const res = await taskApi.getById(task.id);
            onUpdate(res.data.data);
        } catch (err) {
            console.error('Failed to unassign:', err);
        }
    };

    const assignedIds = new Set(task.assignees?.map((a) => a.user.id) || []);

    return (
        <Modal isOpen onClose={onClose} title="Task Details" size="lg">
            <div className="space-y-5">
                {/* Title */}
                <Input
                    label="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />

                {/* Description */}
                <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-surface-300">Description</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={4}
                        className="w-full px-4 py-2.5 bg-surface-800 border border-surface-600 rounded-lg
              text-surface-100 placeholder-surface-500 transition-all duration-200 resize-none
              focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500"
                        placeholder="Add a description..."
                    />
                </div>

                {/* Status */}
                <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-surface-300">Status</label>
                    <div className="flex gap-2">
                        {STATUS_OPTIONS.map((opt) => (
                            <button
                                key={opt.value}
                                onClick={() => setStatus(opt.value)}
                                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all
                  ${status === opt.value
                                        ? 'bg-brand-600/20 border-brand-500/50 text-brand-300 border'
                                        : 'bg-surface-800 border border-surface-700 text-surface-400 hover:bg-surface-700'
                                    }`}
                            >
                                <div className={`w-2 h-2 rounded-full ${opt.color}`} />
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Assignees */}
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-surface-300">Assigned Members</label>

                    {/* Currently assigned */}
                    <div className="space-y-1.5">
                        {task.assignees?.map((a) => (
                            <div key={a.user.id} className="flex items-center gap-3 px-3 py-2 bg-surface-800 rounded-lg">
                                <Avatar name={a.user.name} size="sm" />
                                <span className="text-sm text-surface-200 flex-1">{a.user.name}</span>
                                <button
                                    onClick={() => handleUnassign(a.user.id)}
                                    className="p-1 text-surface-500 hover:text-red-400 rounded transition-colors"
                                    title="Unassign"
                                >
                                    <UserMinus className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Unassigned board members */}
                    {members.filter((m) => !assignedIds.has(m.user.id)).length > 0 && (
                        <div className="pt-2 border-t border-surface-700/50">
                            <p className="text-xs text-surface-500 mb-2">Add members:</p>
                            <div className="flex flex-wrap gap-2">
                                {members
                                    .filter((m) => !assignedIds.has(m.user.id))
                                    .map((m) => (
                                        <button
                                            key={m.user.id}
                                            onClick={() => handleAssign(m.user.id)}
                                            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-surface-800 border border-surface-700
                        rounded-lg text-xs text-surface-400 hover:text-surface-200 hover:border-brand-500/30
                        transition-all"
                                        >
                                            <UserPlus className="w-3 h-3" />
                                            {m.user.name}
                                        </button>
                                    ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Meta */}
                <div className="flex items-center gap-4 text-xs text-surface-500 pt-2 border-t border-surface-700/50">
                    <span>Created by {task.createdBy?.name}</span>
                    <span>•</span>
                    <span>{new Date(task.createdAt).toLocaleDateString()}</span>
                </div>

                {/* Actions */}
                <div className="flex justify-between pt-2">
                    <Button variant="danger" size="sm" onClick={handleDelete} isLoading={deleting}>
                        <Trash2 className="w-4 h-4" /> Delete
                    </Button>
                    <div className="flex gap-2">
                        <Button variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button onClick={handleSave} isLoading={saving}>
                            <Save className="w-4 h-4" /> Save Changes
                        </Button>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
