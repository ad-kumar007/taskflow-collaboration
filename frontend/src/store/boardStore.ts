import { create } from 'zustand';
import { boardApi } from '../services/api';

export interface BoardMember {
    id: string;
    role: string;
    user: { id: string; name: string; email: string };
}

export interface TaskAssignee {
    id: string;
    user: { id: string; name: string; email: string };
}

export interface Task {
    id: string;
    title: string;
    description: string;
    status: string;
    position: number;
    createdAt: string;
    updatedAt: string;
    listId?: string;
    createdBy: { id: string; name: string; email: string };
    assignees: TaskAssignee[];
    list?: { id: string; title: string; boardId: string };
}

export interface List {
    id: string;
    title: string;
    position: number;
    boardId: string;
    tasks: Task[];
}

export interface Board {
    id: string;
    title: string;
    description: string;
    createdAt: string;
    createdBy: { id: string; name: string; email: string };
    members: BoardMember[];
    lists: List[];
    _count?: { lists: number };
}

interface BoardState {
    boards: Board[];
    currentBoard: Board | null;
    isLoading: boolean;
    error: string | null;
    fetchBoards: () => Promise<void>;
    fetchBoard: (id: string) => Promise<void>;
    createBoard: (title: string, description?: string) => Promise<void>;
    deleteBoard: (id: string) => Promise<void>;
    setCurrentBoard: (board: Board | null) => void;
    updateBoardLocally: (board: Board) => void;
    addListLocally: (list: List) => void;
    updateListLocally: (list: List) => void;
    removeListLocally: (listId: string) => void;
    addTaskLocally: (listId: string, task: Task) => void;
    updateTaskLocally: (task: Task) => void;
    removeTaskLocally: (taskId: string) => void;
    moveTaskLocally: (taskId: string, fromListId: string, toListId: string, position: number, task?: Task) => void;
}

export const useBoardStore = create<BoardState>((set, get) => ({
    boards: [],
    currentBoard: null,
    isLoading: false,
    error: null,

    fetchBoards: async () => {
        set({ isLoading: true, error: null });
        try {
            const res = await boardApi.getAll();
            set({ boards: res.data.data, isLoading: false });
        } catch (err: any) {
            set({ isLoading: false, error: err.response?.data?.error || 'Failed to fetch boards' });
        }
    },

    fetchBoard: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
            const res = await boardApi.getById(id);
            set({ currentBoard: res.data.data, isLoading: false });
        } catch (err: any) {
            set({ isLoading: false, error: err.response?.data?.error || 'Failed to fetch board' });
        }
    },

    createBoard: async (title: string, description?: string) => {
        try {
            const res = await boardApi.create({ title, description });
            set((state) => ({ boards: [res.data.data, ...state.boards] }));
        } catch (err: any) {
            throw err;
        }
    },

    deleteBoard: async (id: string) => {
        try {
            await boardApi.delete(id);
            set((state) => ({ boards: state.boards.filter((b) => b.id !== id) }));
        } catch (err: any) {
            throw err;
        }
    },

    setCurrentBoard: (board) => set({ currentBoard: board }),

    updateBoardLocally: (board) => {
        set((state) => ({
            currentBoard: state.currentBoard?.id === board.id
                ? { ...state.currentBoard, ...board }
                : state.currentBoard,
        }));
    },

    addListLocally: (list) => {
        set((state) => {
            if (!state.currentBoard) return {};
            return {
                currentBoard: {
                    ...state.currentBoard,
                    lists: [...state.currentBoard.lists, { ...list, tasks: list.tasks || [] }],
                },
            };
        });
    },

    updateListLocally: (list) => {
        set((state) => {
            if (!state.currentBoard) return {};
            return {
                currentBoard: {
                    ...state.currentBoard,
                    lists: state.currentBoard.lists.map((l) =>
                        l.id === list.id ? { ...l, ...list } : l
                    ),
                },
            };
        });
    },

    removeListLocally: (listId) => {
        set((state) => {
            if (!state.currentBoard) return {};
            return {
                currentBoard: {
                    ...state.currentBoard,
                    lists: state.currentBoard.lists.filter((l) => l.id !== listId),
                },
            };
        });
    },

    addTaskLocally: (listId, task) => {
        set((state) => {
            if (!state.currentBoard) return {};
            return {
                currentBoard: {
                    ...state.currentBoard,
                    lists: state.currentBoard.lists.map((l) =>
                        l.id === listId ? { ...l, tasks: [...l.tasks, task] } : l
                    ),
                },
            };
        });
    },

    updateTaskLocally: (task) => {
        set((state) => {
            if (!state.currentBoard) return {};
            return {
                currentBoard: {
                    ...state.currentBoard,
                    lists: state.currentBoard.lists.map((l) => ({
                        ...l,
                        tasks: l.tasks.map((t) => (t.id === task.id ? { ...t, ...task } : t)),
                    })),
                },
            };
        });
    },

    removeTaskLocally: (taskId) => {
        set((state) => {
            if (!state.currentBoard) return {};
            return {
                currentBoard: {
                    ...state.currentBoard,
                    lists: state.currentBoard.lists.map((l) => ({
                        ...l,
                        tasks: l.tasks.filter((t) => t.id !== taskId),
                    })),
                },
            };
        });
    },

    moveTaskLocally: (taskId, fromListId, toListId, position, updatedTask) => {
        set((state) => {
            if (!state.currentBoard) return {};

            const lists = state.currentBoard.lists.map((l) => ({ ...l, tasks: [...l.tasks] }));

            // Find the task in the source list
            const sourceList = lists.find((l) => l.id === fromListId);
            if (!sourceList) return {};

            const taskIndex = sourceList.tasks.findIndex((t) => t.id === taskId);
            if (taskIndex === -1) return {};

            const [movedTask] = sourceList.tasks.splice(taskIndex, 1);
            const finalTask = updatedTask || { ...movedTask, position };

            // Add to target list
            const targetList = lists.find((l) => l.id === toListId);
            if (!targetList) return {};
            targetList.tasks.splice(position, 0, finalTask);

            return { currentBoard: { ...state.currentBoard, lists } };
        });
    },
}));
