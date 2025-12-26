export const UserRole = {
    USER: "USER",
    ADMIN: "ADMIN"
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];
export const JobStatus = {
    PENDING: "PENDING",
    IN_PROGRESS: "IN_PROGRESS",
    COMPLETED: "COMPLETED",
    CANCELLED: "CANCELLED",
    REJECTED: "REJECTED"
} as const;
export type JobStatus = (typeof JobStatus)[keyof typeof JobStatus];
export const MediaType = {
    IMAGE: "IMAGE",
    VIDEO: "VIDEO"
} as const;
export type MediaType = (typeof MediaType)[keyof typeof MediaType];
export const MessageStatus = {
    SENT: "SENT",
    DELIVERED: "DELIVERED",
    READ: "READ"
} as const;
export type MessageStatus = (typeof MessageStatus)[keyof typeof MessageStatus];
export const NotificationType = {
    FOLLOW: "FOLLOW",
    RATING: "RATING",
    JOB_UPDATE: "JOB_UPDATE",
    MESSAGE: "MESSAGE",
    TALENT_POST: "TALENT_POST",
    SYSTEM: "SYSTEM"
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];
