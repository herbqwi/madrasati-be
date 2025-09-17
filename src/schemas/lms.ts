import { z } from 'zod';

// Post schemas
export const createPostSchema = z.object({
  subjectOfferingId: z.string().uuid(),
  type: z.enum(['post', 'announcement', 'assignment', 'lesson']).default('post'),
  title: z.string().min(1),
  body: z.string().min(1),
  pinned: z.boolean().default(false),
});

export const updatePostSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).optional(),
  body: z.string().min(1).optional(),
  pinned: z.boolean().optional(),
});

export const getPostByIdSchema = z.object({
  id: z.string().uuid(),
});

export const listPostsSchema = z.object({
  subjectOfferingId: z.string().uuid(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
  type: z.enum(['post', 'announcement', 'assignment', 'lesson']).optional(),
  pinned: z.boolean().optional(),
});

// Comment schemas
export const createCommentSchema = z.object({
  postId: z.string().uuid(),
  body: z.string().min(1),
  parentCommentId: z.string().uuid().optional(),
});

export const updateCommentSchema = z.object({
  id: z.string().uuid(),
  body: z.string().min(1),
});

export const getCommentByIdSchema = z.object({
  id: z.string().uuid(),
});

export const listCommentsSchema = z.object({
  postId: z.string().uuid(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
});

// Reaction schemas
export const createReactionSchema = z.object({
  parentType: z.enum(['post', 'comment']),
  parentId: z.string().uuid(),
  kind: z.string().min(1),
});

export const removeReactionSchema = z.object({
  parentType: z.enum(['post', 'comment']),
  parentId: z.string().uuid(),
});

// Lesson schemas
export const createLessonSchema = z.object({
  subjectOfferingId: z.string().uuid(),
  title: z.string().min(1),
  content: z.any(),
  position: z.number().min(0),
  resources: z.any().optional(),
});

export const updateLessonSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).optional(),
  content: z.any().optional(),
  position: z.number().min(0).optional(),
  resources: z.any().optional(),
});

export const getLessonByIdSchema = z.object({
  id: z.string().uuid(),
});

export const listLessonsSchema = z.object({
  subjectOfferingId: z.string().uuid(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
});

// Response schemas
export const postResponseSchema = z.object({
  id: z.string().uuid(),
  subjectOfferingId: z.string().uuid(),
  authorId: z.string().uuid(),
  type: z.string(),
  title: z.string(),
  body: z.string(),
  pinned: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const postWithDetailsSchema = z.object({
  id: z.string().uuid(),
  subjectOfferingId: z.string().uuid(),
  authorId: z.string().uuid(),
  type: z.string(),
  title: z.string(),
  body: z.string(),
  pinned: z.boolean(),
  author: z.object({
    id: z.string().uuid(),
    firstName: z.string(),
    lastName: z.string(),
    fullName: z.string(),
    avatarUrl: z.string().nullable(),
  }),
  subjectOffering: z.object({
    id: z.string().uuid(),
    subject: z.object({
      name: z.string(),
      code: z.string(),
    }),
    class: z.object({
      name: z.string(),
      label: z.string().nullable(),
    }),
  }),
  commentCount: z.number(),
  reactionCount: z.number(),
  userReaction: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const commentResponseSchema = z.object({
  id: z.string().uuid(),
  postId: z.string().uuid(),
  authorId: z.string().uuid(),
  body: z.string(),
  parentCommentId: z.string().uuid().nullable(),
  depth: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const commentWithDetailsSchema = z.object({
  id: z.string().uuid(),
  postId: z.string().uuid(),
  authorId: z.string().uuid(),
  body: z.string(),
  parentCommentId: z.string().uuid().nullable(),
  depth: z.number(),
  author: z.object({
    id: z.string().uuid(),
    firstName: z.string(),
    lastName: z.string(),
    fullName: z.string(),
    avatarUrl: z.string().nullable(),
  }),
  reactionCount: z.number(),
  userReaction: z.string().nullable(),
  replies: z.array(z.any()).optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const lessonResponseSchema = z.object({
  id: z.string().uuid(),
  subjectOfferingId: z.string().uuid(),
  title: z.string(),
  content: z.any(),
  position: z.number(),
  resources: z.any().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const paginatedPostListSchema = z.object({
  items: z.array(postWithDetailsSchema),
  total: z.number(),
  limit: z.number(),
  offset: z.number(),
  hasMore: z.boolean(),
});

export const paginatedCommentListSchema = z.object({
  items: z.array(commentWithDetailsSchema),
  total: z.number(),
  limit: z.number(),
  offset: z.number(),
  hasMore: z.boolean(),
});

export const paginatedLessonListSchema = z.object({
  items: z.array(lessonResponseSchema),
  total: z.number(),
  limit: z.number(),
  offset: z.number(),
  hasMore: z.boolean(),
});