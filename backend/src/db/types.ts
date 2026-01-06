import type { ColumnType } from "kysely";
export type Generated<T> = T extends ColumnType<infer S, infer I, infer U>
  ? ColumnType<S, I | undefined, U>
  : ColumnType<T, T | undefined, T>;
export type Timestamp = ColumnType<Date, Date | string, Date | string>;

import type { UserRole, JobStatus, MediaType, MessageStatus, NotificationType } from "./enums";

export type Category = {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    parentId: string | null;
    level: Generated<number>;
    isActive: Generated<boolean>;
    sortOrder: Generated<number>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    deletedAt: Timestamp | null;
};
export type Follow = {
    id: string;
    followerId: string;
    followingId: string;
    createdAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
};
export type Job = {
    id: string;
    userId: string;
    title: string;
    description: string;
    status: Generated<JobStatus>;
    budget: string | null;
    deadline: Timestamp | null;
    completedAt: Timestamp | null;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    deletedAt: Timestamp | null;
};
export type Media = {
    id: string;
    talentPostId: string | null;
    url: string;
    type: MediaType;
    mimeType: string;
    size: number | null;
    width: number | null;
    height: number | null;
    duration: number | null;
    thumbnailUrl: string | null;
    sortOrder: Generated<number>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    deletedAt: Timestamp | null;
};
export type Message = {
    id: string;
    senderId: string;
    receiverId: string;
    subject: string | null;
    content: string;
    status: Generated<MessageStatus>;
    readAt: Timestamp | null;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    deletedAt: Timestamp | null;
};
export type Notification = {
    id: string;
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    link: string | null;
    isRead: Generated<boolean>;
    readAt: Timestamp | null;
    createdAt: Generated<Timestamp>;
    deletedAt: Timestamp | null;
};
export type Otp = {
    id: string;
    identifier: string;
    hashedOtp: string;
    expiresAt: Timestamp;
    used: Generated<boolean>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
};
export type Profile = {
    id: string;
    userId: string;
    firstName: string | null;
    lastName: string | null;
    bio: string | null;
    avatarUrl: string | null;
    phoneNumber: string | null;
    location: string | null;
    website: string | null;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    deletedAt: Timestamp | null;
};
export type Rating = {
    id: string;
    raterId: string;
    ratedId: string | null;
    talentPostId: string | null;
    value: number;
    comment: string | null;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    deletedAt: Timestamp | null;
};
export type Session = {
    id: string;
    userId: string;
    token: string;
    deviceId: string | null;
    ipAddress: string | null;
    userAgent: string | null;
    expiresAt: Timestamp;
    isActive: Generated<boolean>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
};
export type TalentPost = {
    id: string;
    userId: string;
    categoryId: string;
    title: string;
    description: string;
    price: string | null;
    location: string | null;
    isActive: Generated<boolean>;
    views: Generated<number>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    deletedAt: Timestamp | null;
};
export type User = {
    id: string;
    email: string;
    username: string;
    password: string;
    role: Generated<UserRole>;
    isActive: Generated<boolean>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    deletedAt: Timestamp | null;
};
export type DB = {
    categories: Category;
    follows: Follow;
    jobs: Job;
    media: Media;
    messages: Message;
    notifications: Notification;
    otps: Otp;
    profiles: Profile;
    ratings: Rating;
    sessions: Session;
    talent_posts: TalentPost;
    users: User;
};
