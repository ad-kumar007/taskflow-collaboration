export const API_BASE_URL = '/api';
export const SOCKET_URL = 'http://localhost:3001';

export const TASK_STATUS_OPTIONS = [
    { value: 'todo', label: 'To Do', color: '#94a3b8' },
    { value: 'in_progress', label: 'In Progress', color: '#f59e0b' },
    { value: 'done', label: 'Done', color: '#22c55e' },
] as const;

export const SOCKET_EVENTS = {
    JOIN_BOARD: 'join_board',
    LEAVE_BOARD: 'leave_board',
    TASK_CREATED: 'task_created',
    TASK_UPDATED: 'task_updated',
    TASK_DELETED: 'task_deleted',
    TASK_MOVED: 'task_moved',
    MEMBER_ASSIGNED: 'member_assigned',
    LIST_CREATED: 'list_created',
    LIST_UPDATED: 'list_updated',
    LIST_DELETED: 'list_deleted',
} as const;
