import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBoardStore } from '../store/boardStore';
import { useAuthStore } from '../store/authStore';
import Navbar from '../components/layout/Navbar';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Spinner from '../components/ui/Spinner';
import Avatar from '../components/ui/Avatar';
import { Plus, Trash2, LayoutDashboard, Users } from 'lucide-react';

export default function Dashboard() {
    const { boards, isLoading, fetchBoards, createBoard, deleteBoard } = useBoardStore();
    const { user } = useAuthStore();
    const navigate = useNavigate();
    const [showCreate, setShowCreate] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        fetchBoards();
    }, [fetchBoards]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;
        setCreating(true);
        try {
            await createBoard(title.trim(), description.trim());
            setShowCreate(false);
            setTitle('');
            setDescription('');
        } catch {
            // handled
        }
        setCreating(false);
    };

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this board?')) {
            await deleteBoard(id);
        }
    };

    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-surface-100">
                            Welcome back, {user?.name?.split(' ')[0]} 👋
                        </h1>
                        <p className="text-surface-400 mt-1">Here are your boards</p>
                    </div>
                    <Button onClick={() => setShowCreate(true)}>
                        <Plus className="w-4 h-4" /> New Board
                    </Button>
                </div>

                {/* Boards grid */}
                {isLoading ? (
                    <Spinner />
                ) : boards.length === 0 ? (
                    <div className="text-center py-20">
                        <LayoutDashboard className="w-16 h-16 text-surface-600 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-surface-300 mb-2">No boards yet</h3>
                        <p className="text-surface-500 mb-6">Create your first board to get started</p>
                        <Button onClick={() => setShowCreate(true)}>
                            <Plus className="w-4 h-4" /> Create Board
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {boards.map((board, index) => (
                            <div
                                key={board.id}
                                onClick={() => navigate(`/board/${board.id}`)}
                                className="group glass rounded-2xl p-6 cursor-pointer hover:border-brand-500/30
                  transition-all duration-300 hover:shadow-lg hover:shadow-brand-600/10
                  animate-slide-up"
                                style={{ animationDelay: `${index * 50}ms` }}
                            >
                                {/* Color bar */}
                                <div className="h-1 w-16 bg-gradient-to-r from-brand-500 to-violet-500 rounded-full mb-4" />

                                <div className="flex items-start justify-between">
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-lg font-semibold text-surface-100 truncate group-hover:text-brand-300 transition-colors">
                                            {board.title}
                                        </h3>
                                        {board.description && (
                                            <p className="text-sm text-surface-400 mt-1 line-clamp-2">
                                                {board.description}
                                            </p>
                                        )}
                                    </div>
                                    <button
                                        onClick={(e) => handleDelete(board.id, e)}
                                        className="p-2 opacity-0 group-hover:opacity-100 text-surface-500
                      hover:text-red-400 hover:bg-surface-700 rounded-lg transition-all"
                                        title="Delete board"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Footer */}
                                <div className="flex items-center justify-between mt-6 pt-4 border-t border-surface-700/50">
                                    <div className="flex items-center gap-1.5 text-surface-500 text-xs">
                                        <Users className="w-3.5 h-3.5" />
                                        <span>{board.members?.length || 0} members</span>
                                    </div>
                                    <div className="flex -space-x-1.5">
                                        {board.members?.slice(0, 3).map((m) => (
                                            <Avatar key={m.user.id} name={m.user.name} size="sm" />
                                        ))}
                                        {(board.members?.length || 0) > 3 && (
                                            <div className="w-6 h-6 rounded-full bg-surface-600 flex items-center justify-center text-[10px]
                        text-surface-300 ring-2 ring-surface-900">
                                                +{board.members.length - 3}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Create Board Modal */}
            <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New Board">
                <form onSubmit={handleCreate} className="space-y-4">
                    <Input
                        label="Board Title"
                        placeholder="e.g. Sprint Planning"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        autoFocus
                        required
                    />
                    <Input
                        label="Description (optional)"
                        placeholder="What's this board for?"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="ghost" onClick={() => setShowCreate(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" isLoading={creating}>
                            Create Board
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
