import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DndContext, DragEndEvent, DragOverEvent, DragStartEvent, DragOverlay, PointerSensor, useSensor, useSensors, closestCorners } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useBoardStore, Task, List } from '../store/boardStore';
import { useAuthStore } from '../store/authStore';
import { listApi, taskApi, boardApi, activityApi } from '../services/api';
import { getSocket, joinBoard, leaveBoard } from '../socket';
import { SOCKET_EVENTS } from '../lib/constants';
import Navbar from '../components/layout/Navbar';
import TaskCard from '../components/task/TaskCard';
import TaskModal from '../components/task/TaskModal';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Spinner from '../components/ui/Spinner';
import Avatar from '../components/ui/Avatar';
import {
    Plus, ArrowLeft, Search, Users, UserPlus, X,
    Clock, MoveRight, Edit3, UserCheck, Trash2, Activity,
} from 'lucide-react';

export default function BoardView() {
    const { id: boardId } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { currentBoard, isLoading, fetchBoard, addListLocally, removeListLocally,
        addTaskLocally, updateTaskLocally, removeTaskLocally, moveTaskLocally } = useBoardStore();
    const { user } = useAuthStore();

    const [newListTitle, setNewListTitle] = useState('');
    const [addingList, setAddingList] = useState(false);
    const [activeTask, setActiveTask] = useState<Task | null>(null);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [creatingTaskListId, setCreatingTaskListId] = useState<string | null>(null);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [showMembers, setShowMembers] = useState(false);
    const [memberEmail, setMemberEmail] = useState('');
    const [showActivity, setShowActivity] = useState(false);
    const [activities, setActivities] = useState<any[]>([]);
    const [activityPage, setActivityPage] = useState(1);
    const [activityTotal, setActivityTotal] = useState(0);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
    );

    // Fetch board data
    useEffect(() => {
        if (boardId) fetchBoard(boardId);
    }, [boardId, fetchBoard]);

    // Socket.io real-time events
    useEffect(() => {
        if (!boardId) return;
        const socket = getSocket();
        if (!socket) return;

        joinBoard(boardId);

        socket.on(SOCKET_EVENTS.TASK_CREATED, (task: Task) => {
            addTaskLocally(task.list?.id || task.listId || '', task);
        });
        socket.on(SOCKET_EVENTS.TASK_UPDATED, (task: Task) => {
            updateTaskLocally(task);
        });
        socket.on(SOCKET_EVENTS.TASK_DELETED, (data: { taskId: string }) => {
            removeTaskLocally(data.taskId);
        });
        socket.on(SOCKET_EVENTS.TASK_MOVED, (data: any) => {
            // Refresh board to get accurate positions
            fetchBoard(boardId);
        });
        socket.on(SOCKET_EVENTS.MEMBER_ASSIGNED, () => {
            fetchBoard(boardId);
        });
        socket.on(SOCKET_EVENTS.LIST_CREATED, (list: List) => {
            addListLocally(list);
        });
        socket.on(SOCKET_EVENTS.LIST_DELETED, (data: { listId: string }) => {
            removeListLocally(data.listId);
        });

        return () => {
            leaveBoard(boardId);
            socket.off(SOCKET_EVENTS.TASK_CREATED);
            socket.off(SOCKET_EVENTS.TASK_UPDATED);
            socket.off(SOCKET_EVENTS.TASK_DELETED);
            socket.off(SOCKET_EVENTS.TASK_MOVED);
            socket.off(SOCKET_EVENTS.MEMBER_ASSIGNED);
            socket.off(SOCKET_EVENTS.LIST_CREATED);
            socket.off(SOCKET_EVENTS.LIST_DELETED);
        };
    }, [boardId]);

    // Add new list
    const handleAddList = async () => {
        if (!newListTitle.trim() || !boardId) return;
        setAddingList(true);
        try {
            const res = await listApi.create(boardId, { title: newListTitle.trim() });
            addListLocally(res.data.data);
            setNewListTitle('');
        } catch (err) {
            console.error('Failed to create list:', err);
        }
        setAddingList(false);
    };

    // Delete a list
    const handleDeleteList = async (listId: string) => {
        if (!confirm('Delete this list and all its tasks?')) return;
        try {
            await listApi.delete(listId);
            removeListLocally(listId);
        } catch (err) {
            console.error('Failed to delete list:', err);
        }
    };

    // Create new task
    const handleCreateTask = async (listId: string) => {
        if (!newTaskTitle.trim() || !boardId) return;
        try {
            const res = await taskApi.create(boardId, { title: newTaskTitle.trim(), listId });
            addTaskLocally(listId, res.data.data);
            setNewTaskTitle('');
            setCreatingTaskListId(null);
        } catch (err) {
            console.error('Failed to create task:', err);
        }
    };

    // Drag and drop handlers
    const handleDragStart = (event: DragStartEvent) => {
        const { active } = event;
        const task = findTask(active.id as string);
        if (task) setActiveTask(task);
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveTask(null);
        if (!over || !boardId) return;

        const taskId = active.id as string;
        const overId = over.id as string;

        // Find source list
        const sourceList = currentBoard?.lists.find((l) =>
            l.tasks.some((t) => t.id === taskId)
        );
        if (!sourceList) return;

        // Determine target list — if dropped over a task, find its list; if over list container, use that
        let targetListId = sourceList.id;
        let position = 0;

        const targetListDirect = currentBoard?.lists.find((l) => l.id === overId);
        if (targetListDirect) {
            targetListId = targetListDirect.id;
            position = targetListDirect.tasks.length;
        } else {
            const listWithOverTask = currentBoard?.lists.find((l) =>
                l.tasks.some((t) => t.id === overId)
            );
            if (listWithOverTask) {
                targetListId = listWithOverTask.id;
                const overIndex = listWithOverTask.tasks.findIndex((t) => t.id === overId);
                position = overIndex >= 0 ? overIndex : 0;
            }
        }

        if (sourceList.id === targetListId && position === sourceList.tasks.findIndex((t) => t.id === taskId)) {
            return; // No change
        }

        // Optimistic update
        moveTaskLocally(taskId, sourceList.id, targetListId, position);

        // Persist to server
        try {
            await taskApi.move(taskId, { listId: targetListId, position });
        } catch (err) {
            console.error('Failed to move task:', err);
            fetchBoard(boardId); // Rollback on error
        }
    };

    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id as string;
        const overId = over.id as string;

        const activeList = currentBoard?.lists.find((l) => l.tasks.some((t) => t.id === activeId));
        const overList = currentBoard?.lists.find((l) => l.id === overId || l.tasks.some((t) => t.id === overId));

        if (!activeList || !overList || activeList.id === overList.id) return;

        // Move task across lists in real-time
        const taskIdx = activeList.tasks.findIndex((t) => t.id === activeId);
        if (taskIdx === -1) return;

        const overIdx = overList.tasks.findIndex((t) => t.id === overId);
        const position = overIdx >= 0 ? overIdx : overList.tasks.length;

        moveTaskLocally(activeId, activeList.id, overList.id, position);
    };

    const findTask = (taskId: string): Task | null => {
        for (const list of currentBoard?.lists || []) {
            const task = list.tasks.find((t) => t.id === taskId);
            if (task) return task;
        }
        return null;
    };

    // Add member
    const handleAddMember = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!memberEmail.trim() || !boardId) return;
        try {
            await boardApi.addMember(boardId, memberEmail.trim());
            fetchBoard(boardId);
            setMemberEmail('');
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to add member');
        }
    };

    // Load activity
    const loadActivity = useCallback(async (page: number = 1) => {
        if (!boardId) return;
        try {
            const res = await activityApi.getByBoard(boardId, { page, limit: 15 });
            setActivities(page === 1 ? res.data.data.items : [...activities, ...res.data.data.items]);
            setActivityTotal(res.data.data.totalPages);
            setActivityPage(page);
        } catch (err) {
            console.error('Failed to load activity:', err);
        }
    }, [boardId, activities]);

    // Filter tasks by search
    const filterTasks = (tasks: Task[]) => {
        if (!searchQuery) return tasks;
        const q = searchQuery.toLowerCase();
        return tasks.filter(
            (t) => t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q)
        );
    };

    // Activity icon helper
    const getActivityIcon = (action: string) => {
        switch (action) {
            case 'task_created': return <Plus className="w-3.5 h-3.5 text-green-400" />;
            case 'task_updated': return <Edit3 className="w-3.5 h-3.5 text-blue-400" />;
            case 'task_deleted': return <Trash2 className="w-3.5 h-3.5 text-red-400" />;
            case 'task_moved': return <MoveRight className="w-3.5 h-3.5 text-amber-400" />;
            case 'member_assigned': return <UserCheck className="w-3.5 h-3.5 text-violet-400" />;
            default: return <Clock className="w-3.5 h-3.5 text-surface-500" />;
        }
    };

    if (isLoading || !currentBoard) {
        return (
            <div className="min-h-screen">
                <Navbar />
                <Spinner />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />

            {/* Board Header */}
            <div className="glass border-b border-surface-700/50 px-4 sm:px-6 lg:px-8 py-4">
                <div className="max-w-full mx-auto flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                        <button
                            onClick={() => navigate('/')}
                            className="p-2 text-surface-400 hover:text-surface-200 hover:bg-surface-800 rounded-lg transition-all"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div className="min-w-0">
                            <h1 className="text-xl font-bold text-surface-100 truncate">{currentBoard.title}</h1>
                            {currentBoard.description && (
                                <p className="text-sm text-surface-400 truncate">{currentBoard.description}</p>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                        {/* Search */}
                        <div className="relative hidden sm:block">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                            <input
                                type="text"
                                placeholder="Search tasks..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9 pr-4 py-2 w-48 bg-surface-800 border border-surface-600 rounded-lg
                  text-sm text-surface-200 placeholder-surface-500 focus:outline-none
                  focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
                            />
                            {searchQuery && (
                                <button onClick={() => setSearchQuery('')}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-surface-500 hover:text-surface-300">
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>

                        <Button variant="ghost" size="sm" onClick={() => { setShowMembers(true); }}>
                            <Users className="w-4 h-4" />
                            <span className="hidden sm:inline">{currentBoard.members?.length}</span>
                        </Button>

                        <Button variant="ghost" size="sm" onClick={() => { setShowActivity(true); loadActivity(1); }}>
                            <Activity className="w-4 h-4" />
                            <span className="hidden sm:inline">Activity</span>
                        </Button>
                    </div>
                </div>
            </div>

            {/* Board Content */}
            <div className="flex-1 overflow-x-auto p-4 sm:p-6">
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCorners}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                >
                    <div className="flex gap-4 items-start min-h-[calc(100vh-220px)]">
                        {currentBoard.lists
                            .sort((a, b) => a.position - b.position)
                            .map((list) => (
                                <div
                                    key={list.id}
                                    className="w-72 flex-shrink-0 bg-surface-900/50 rounded-2xl border border-surface-700/50
                    flex flex-col max-h-[calc(100vh-240px)]"
                                >
                                    {/* List Header */}
                                    <div className="px-4 py-3 flex items-center justify-between">
                                        <h3 className="font-semibold text-surface-200 text-sm">
                                            {list.title}
                                            <span className="ml-2 text-surface-500 font-normal">
                                                {filterTasks(list.tasks).length}
                                            </span>
                                        </h3>
                                        <button
                                            onClick={() => handleDeleteList(list.id)}
                                            className="p-1 text-surface-500 hover:text-red-400 rounded transition-colors"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>

                                    {/* Task List */}
                                    <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-2">
                                        <SortableContext
                                            items={filterTasks(list.tasks).map((t) => t.id)}
                                            strategy={verticalListSortingStrategy}
                                        >
                                            {filterTasks(list.tasks).map((task) => (
                                                <TaskCard
                                                    key={task.id}
                                                    task={task}
                                                    onClick={() => {
                                                        setSelectedTask(task);
                                                        setShowTaskModal(true);
                                                    }}
                                                />
                                            ))}
                                        </SortableContext>
                                    </div>

                                    {/* Add Task */}
                                    <div className="p-2">
                                        {creatingTaskListId === list.id ? (
                                            <div className="space-y-2">
                                                <input
                                                    value={newTaskTitle}
                                                    onChange={(e) => setNewTaskTitle(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') handleCreateTask(list.id);
                                                        if (e.key === 'Escape') setCreatingTaskListId(null);
                                                    }}
                                                    placeholder="Task title..."
                                                    className="w-full px-3 py-2 bg-surface-800 border border-surface-600 rounded-lg
                            text-sm text-surface-200 placeholder-surface-500 focus:outline-none
                            focus:ring-2 focus:ring-brand-500/50"
                                                    autoFocus
                                                />
                                                <div className="flex gap-2">
                                                    <Button size="sm" onClick={() => handleCreateTask(list.id)}>
                                                        Add
                                                    </Button>
                                                    <Button variant="ghost" size="sm" onClick={() => setCreatingTaskListId(null)}>
                                                        Cancel
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => setCreatingTaskListId(list.id)}
                                                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-surface-500
                          hover:text-surface-300 hover:bg-surface-800 rounded-lg transition-all"
                                            >
                                                <Plus className="w-4 h-4" /> Add task
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}

                        {/* Add New List */}
                        <div className="w-72 flex-shrink-0">
                            <div className="bg-surface-900/30 rounded-2xl border border-dashed border-surface-700/50 p-4">
                                <input
                                    value={newListTitle}
                                    onChange={(e) => setNewListTitle(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleAddList()}
                                    placeholder="New list title..."
                                    className="w-full px-3 py-2 bg-transparent border-none text-sm text-surface-300
                    placeholder-surface-600 focus:outline-none"
                                />
                                {newListTitle && (
                                    <Button size="sm" className="mt-2" onClick={handleAddList} isLoading={addingList}>
                                        <Plus className="w-4 h-4" /> Add List
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Drag Overlay */}
                    <DragOverlay>
                        {activeTask ? (
                            <div className="drag-overlay">
                                <TaskCard task={activeTask} isDragOverlay />
                            </div>
                        ) : null}
                    </DragOverlay>
                </DndContext>
            </div>

            {/* Task Detail Modal */}
            {showTaskModal && selectedTask && (
                <TaskModal
                    task={selectedTask}
                    boardId={boardId!}
                    members={currentBoard.members}
                    onClose={() => { setShowTaskModal(false); setSelectedTask(null); }}
                    onUpdate={(updated) => updateTaskLocally(updated)}
                    onDelete={(taskId) => { removeTaskLocally(taskId); setShowTaskModal(false); setSelectedTask(null); }}
                />
            )}

            {/* Members Modal */}
            <Modal isOpen={showMembers} onClose={() => setShowMembers(false)} title="Board Members" size="sm">
                <div className="space-y-4">
                    <form onSubmit={handleAddMember} className="flex gap-2">
                        <Input
                            placeholder="Add by email..."
                            value={memberEmail}
                            onChange={(e) => setMemberEmail(e.target.value)}
                            className="flex-1"
                        />
                        <Button type="submit" size="sm">
                            <UserPlus className="w-4 h-4" />
                        </Button>
                    </form>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                        {currentBoard.members?.map((m) => (
                            <div key={m.user.id} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-surface-800">
                                <Avatar name={m.user.name} size="sm" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm text-surface-200 truncate">{m.user.name}</p>
                                    <p className="text-xs text-surface-500 truncate">{m.user.email}</p>
                                </div>
                                <span className="text-xs text-surface-500 capitalize">{m.role}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </Modal>

            {/* Activity Modal */}
            <Modal isOpen={showActivity} onClose={() => setShowActivity(false)} title="Activity Log" size="lg">
                <div className="space-y-3 max-h-96 overflow-y-auto">
                    {activities.length === 0 ? (
                        <p className="text-center text-surface-500 py-8">No activity yet</p>
                    ) : (
                        activities.map((a) => (
                            <div key={a.id} className="flex items-start gap-3 px-3 py-2 rounded-lg hover:bg-surface-800/50">
                                <div className="p-1.5 mt-0.5 bg-surface-800 rounded-lg">
                                    {getActivityIcon(a.action)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm text-surface-300">
                                        <span className="font-medium text-surface-200">{a.user?.name}</span>
                                        {' '}
                                        {a.action.replace(/_/g, ' ')}
                                        {a.task && (
                                            <span className="text-brand-400"> "{a.task.title}"</span>
                                        )}
                                    </p>
                                    {a.details && (() => {
                                        try {
                                            const d = JSON.parse(a.details);
                                            if (d.from && d.to) {
                                                return <p className="text-xs text-surface-500 mt-0.5">from "{d.from}" → "{d.to}"</p>;
                                            }
                                        } catch { /* ignore parse errors */ }
                                        return null;
                                    })()}
                                    <p className="text-xs text-surface-600 mt-1">
                                        {new Date(a.createdAt).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        ))
                    )}
                    {activityPage < activityTotal && (
                        <div className="text-center pt-2">
                            <Button variant="ghost" size="sm" onClick={() => loadActivity(activityPage + 1)}>
                                Load more
                            </Button>
                        </div>
                    )}
                </div>
            </Modal>
        </div>
    );
}
