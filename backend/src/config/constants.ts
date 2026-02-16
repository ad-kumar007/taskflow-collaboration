/** Application-wide constants. Avoid magic values. */
export const APP_CONFIG = {
    PORT: parseInt(process.env.PORT || '3001', 10),
    CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
    JWT_SECRET: process.env.JWT_SECRET || 'fallback-dev-secret',
    JWT_EXPIRY: '7d',
    BCRYPT_ROUNDS: 10,
} as const;

export const PAGINATION = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
} as const;

export const BOARD_ROLES = {
    OWNER: 'owner',
    MEMBER: 'member',
} as const;

export const TASK_STATUS = {
    TODO: 'todo',
    IN_PROGRESS: 'in_progress',
    DONE: 'done',
} as const;

export const ACTIVITY_ACTIONS = {
    TASK_CREATED: 'task_created',
    TASK_UPDATED: 'task_updated',
    TASK_DELETED: 'task_deleted',
    TASK_MOVED: 'task_moved',
    MEMBER_ASSIGNED: 'member_assigned',
    MEMBER_UNASSIGNED: 'member_unassigned',
} as const;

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
