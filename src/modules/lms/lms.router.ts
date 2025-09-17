import { router, protectedProcedure, adminProcedure } from '@/trpc/trpc';
import { LMSService } from './lms.service';
import {
  createPostSchema,
  updatePostSchema,
  getPostByIdSchema,
  listPostsSchema,
  createCommentSchema,
  updateCommentSchema,
  getCommentByIdSchema,
  listCommentsSchema,
  createReactionSchema,
  removeReactionSchema,
  createLessonSchema,
  updateLessonSchema,
  getLessonByIdSchema,
  listLessonsSchema,
  postResponseSchema,
  postWithDetailsSchema,
  commentResponseSchema,
  commentWithDetailsSchema,
  lessonResponseSchema,
  paginatedPostListSchema,
  paginatedCommentListSchema,
  paginatedLessonListSchema,
} from '@/schemas/lms';
import { z } from 'zod';

const lmsService = new LMSService();

export const lmsRouter = router({
  // Post endpoints
  post: router({
    create: protectedProcedure
      .input(createPostSchema)
      .output(postResponseSchema)
      .mutation(async ({ input, ctx }) => {
        return await lmsService.createPost({
          ...input,
          authorId: ctx.session.personId,
        });
      }),

    update: protectedProcedure
      .input(updatePostSchema)
      .output(postResponseSchema)
      .mutation(async ({ input }) => {
        return await lmsService.updatePost(input);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.string().uuid() }))
      .mutation(async ({ input }) => {
        return await lmsService.deletePost(input.id);
      }),

    getById: protectedProcedure
      .input(getPostByIdSchema)
      .output(postWithDetailsSchema)
      .query(async ({ input, ctx }) => {
        const post = await lmsService.getPostWithDetails(input, ctx.session.personId);
        if (!post) {
          throw new Error('Post not found');
        }
        return post;
      }),

    list: protectedProcedure
      .input(listPostsSchema)
      .output(paginatedPostListSchema)
      .query(async ({ input, ctx }) => {
        return await lmsService.listPosts(input, ctx.session.personId);
      }),
  }),

  // Comment endpoints
  comment: router({
    create: protectedProcedure
      .input(createCommentSchema)
      .output(commentResponseSchema)
      .mutation(async ({ input, ctx }) => {
        return await lmsService.createComment({
          ...input,
          authorId: ctx.session.personId,
        });
      }),

    update: protectedProcedure
      .input(updateCommentSchema)
      .output(commentResponseSchema)
      .mutation(async ({ input }) => {
        return await lmsService.updateComment(input);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.string().uuid() }))
      .mutation(async ({ input }) => {
        return await lmsService.deleteComment(input.id);
      }),

    getById: protectedProcedure
      .input(getCommentByIdSchema)
      .output(commentWithDetailsSchema)
      .query(async ({ input, ctx }) => {
        const comment = await lmsService.getCommentWithDetails(input, ctx.session.personId);
        if (!comment) {
          throw new Error('Comment not found');
        }
        return comment;
      }),

    list: protectedProcedure
      .input(listCommentsSchema)
      .output(paginatedCommentListSchema)
      .query(async ({ input, ctx }) => {
        return await lmsService.listComments(input, ctx.session.personId);
      }),
  }),

  // Reaction endpoints
  reaction: router({
    create: protectedProcedure
      .input(createReactionSchema)
      .mutation(async ({ input, ctx }) => {
        return await lmsService.createReaction({
          ...input,
          personId: ctx.session.personId,
        });
      }),

    remove: protectedProcedure
      .input(removeReactionSchema)
      .mutation(async ({ input, ctx }) => {
        return await lmsService.removeReaction({
          ...input,
          personId: ctx.session.personId,
        });
      }),
  }),

  // Lesson endpoints
  lesson: router({
    create: protectedProcedure
      .input(createLessonSchema)
      .output(lessonResponseSchema)
      .mutation(async ({ input }) => {
        return await lmsService.createLesson(input);
      }),

    update: protectedProcedure
      .input(updateLessonSchema)
      .output(lessonResponseSchema)
      .mutation(async ({ input }) => {
        return await lmsService.updateLesson(input);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.string().uuid() }))
      .mutation(async ({ input }) => {
        return await lmsService.deleteLesson(input.id);
      }),

    getById: protectedProcedure
      .input(getLessonByIdSchema)
      .output(lessonResponseSchema)
      .query(async ({ input }) => {
        const lesson = await lmsService.getLessonById(input);
        if (!lesson) {
          throw new Error('Lesson not found');
        }
        return lesson;
      }),

    list: protectedProcedure
      .input(listLessonsSchema)
      .output(paginatedLessonListSchema)
      .query(async ({ input }) => {
        return await lmsService.listLessons(input);
      }),
  }),
});