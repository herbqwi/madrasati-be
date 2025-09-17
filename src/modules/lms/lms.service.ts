import { db } from '@/db/client';
import { 
  post, 
  comment, 
  reaction, 
  lesson, 
  person, 
  subjectOffering, 
  subject, 
  class_ 
} from '@/db/schema';
import { eq, and, desc, count, sql } from 'drizzle-orm';
import type { 
  CreatePostSchema, 
  UpdatePostSchema, 
  GetPostByIdSchema,
  ListPostsSchema,
  CreateCommentSchema,
  UpdateCommentSchema,
  GetCommentByIdSchema,
  ListCommentsSchema,
  CreateReactionSchema,
  RemoveReactionSchema,
  CreateLessonSchema,
  UpdateLessonSchema,
  GetLessonByIdSchema,
  ListLessonsSchema
} from '@/schemas/lms';

export class LMSService {
  // Post methods
  async createPost(data: CreatePostSchema & { authorId: string }) {
    const [newPost] = await db
      .insert(post)
      .values({
        subjectOfferingId: data.subjectOfferingId,
        authorId: data.authorId,
        type: data.type,
        title: data.title,
        body: data.body,
        pinned: data.pinned,
      })
      .returning();

    return newPost;
  }

  async updatePost(data: UpdatePostSchema) {
    const updateData: any = {};
    
    if (data.title) updateData.title = data.title;
    if (data.body) updateData.body = data.body;
    if (data.pinned !== undefined) updateData.pinned = data.pinned;
    
    updateData.updatedAt = new Date();

    const [updatedPost] = await db
      .update(post)
      .set(updateData)
      .where(eq(post.id, data.id))
      .returning();

    return updatedPost;
  }

  async getPostById(data: GetPostByIdSchema) {
    const [postRecord] = await db
      .select()
      .from(post)
      .where(eq(post.id, data.id))
      .limit(1);

    return postRecord;
  }

  async getPostWithDetails(data: GetPostByIdSchema, userId?: string) {
    const [postRecord] = await db
      .select({
        id: post.id,
        subjectOfferingId: post.subjectOfferingId,
        authorId: post.authorId,
        type: post.type,
        title: post.title,
        body: post.body,
        pinned: post.pinned,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
        author: {
          id: person.id,
          firstName: person.firstName,
          lastName: person.lastName,
          fullName: person.fullName,
          avatarUrl: person.avatarUrl,
        },
        subjectOffering: {
          id: subjectOffering.id,
          subject: {
            name: subject.name,
            code: subject.code,
          },
          class: {
            name: class_.name,
            label: class_.label,
          }
        }
      })
      .from(post)
      .innerJoin(person, eq(post.authorId, person.id))
      .innerJoin(subjectOffering, eq(post.subjectOfferingId, subjectOffering.id))
      .innerJoin(subject, eq(subjectOffering.subjectId, subject.id))
      .innerJoin(class_, eq(subjectOffering.classId, class_.id))
      .where(eq(post.id, data.id))
      .limit(1);

    if (!postRecord) {
      return null;
    }

    // Get comment count
    const [commentCountResult] = await db
      .select({ count: count() })
      .from(comment)
      .where(eq(comment.postId, data.id));

    // Get reaction count
    const [reactionCountResult] = await db
      .select({ count: count() })
      .from(reaction)
      .where(
        and(
          eq(reaction.parentType, 'post'),
          eq(reaction.parentId, data.id)
        )
      );

    // Get user's reaction if userId provided
    let userReaction = null;
    if (userId) {
      const [userReactionRecord] = await db
        .select({ kind: reaction.kind })
        .from(reaction)
        .where(
          and(
            eq(reaction.parentType, 'post'),
            eq(reaction.parentId, data.id),
            eq(reaction.personId, userId)
          )
        )
        .limit(1);

      userReaction = userReactionRecord?.kind || null;
    }

    return {
      ...postRecord,
      commentCount: commentCountResult.count,
      reactionCount: reactionCountResult.count,
      userReaction,
    };
  }

  async listPosts(data: ListPostsSchema, userId?: string) {
    const whereConditions = [eq(post.subjectOfferingId, data.subjectOfferingId)];
    
    if (data.type) {
      whereConditions.push(eq(post.type, data.type));
    }

    if (data.pinned !== undefined) {
      whereConditions.push(eq(post.pinned, data.pinned));
    }

    const [totalResult] = await db
      .select({ count: count() })
      .from(post)
      .where(and(...whereConditions));

    const posts = await db
      .select({
        id: post.id,
        subjectOfferingId: post.subjectOfferingId,
        authorId: post.authorId,
        type: post.type,
        title: post.title,
        body: post.body,
        pinned: post.pinned,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
        author: {
          id: person.id,
          firstName: person.firstName,
          lastName: person.lastName,
          fullName: person.fullName,
          avatarUrl: person.avatarUrl,
        },
        subjectOffering: {
          id: subjectOffering.id,
          subject: {
            name: subject.name,
            code: subject.code,
          },
          class: {
            name: class_.name,
            label: class_.label,
          }
        }
      })
      .from(post)
      .innerJoin(person, eq(post.authorId, person.id))
      .innerJoin(subjectOffering, eq(post.subjectOfferingId, subjectOffering.id))
      .innerJoin(subject, eq(subjectOffering.subjectId, subject.id))
      .innerJoin(class_, eq(subjectOffering.classId, class_.id))
      .where(and(...whereConditions))
      .orderBy(desc(post.pinned), desc(post.createdAt))
      .limit(data.limit)
      .offset(data.offset);

    // Get comment counts, reaction counts, and user reactions for each post
    const postsWithDetails = await Promise.all(
      posts.map(async (postRecord) => {
        const [commentCountResult] = await db
          .select({ count: count() })
          .from(comment)
          .where(eq(comment.postId, postRecord.id));

        const [reactionCountResult] = await db
          .select({ count: count() })
          .from(reaction)
          .where(
            and(
              eq(reaction.parentType, 'post'),
              eq(reaction.parentId, postRecord.id)
            )
          );

        let userReaction = null;
        if (userId) {
          const [userReactionRecord] = await db
            .select({ kind: reaction.kind })
            .from(reaction)
            .where(
              and(
                eq(reaction.parentType, 'post'),
                eq(reaction.parentId, postRecord.id),
                eq(reaction.personId, userId)
              )
            )
            .limit(1);

          userReaction = userReactionRecord?.kind || null;
        }

        return {
          ...postRecord,
          commentCount: commentCountResult.count,
          reactionCount: reactionCountResult.count,
          userReaction,
        };
      })
    );

    return {
      items: postsWithDetails,
      total: totalResult.count,
      limit: data.limit,
      offset: data.offset,
      hasMore: data.offset + data.limit < totalResult.count,
    };
  }

  async deletePost(postId: string) {
    // Delete reactions first
    await db
      .delete(reaction)
      .where(
        and(
          eq(reaction.parentType, 'post'),
          eq(reaction.parentId, postId)
        )
      );

    // Delete comments
    await db
      .delete(comment)
      .where(eq(comment.postId, postId));

    // Delete post
    await db
      .delete(post)
      .where(eq(post.id, postId));

    return { success: true };
  }

  // Comment methods
  async createComment(data: CreateCommentSchema & { authorId: string }) {
    // Calculate depth
    let depth = 0;
    if (data.parentCommentId) {
      const [parentComment] = await db
        .select({ depth: comment.depth })
        .from(comment)
        .where(eq(comment.id, data.parentCommentId))
        .limit(1);

      if (parentComment) {
        depth = parentComment.depth + 1;
      }
    }

    const [newComment] = await db
      .insert(comment)
      .values({
        postId: data.postId,
        authorId: data.authorId,
        body: data.body,
        parentCommentId: data.parentCommentId,
        depth,
      })
      .returning();

    return newComment;
  }

  async updateComment(data: UpdateCommentSchema) {
    const [updatedComment] = await db
      .update(comment)
      .set({
        body: data.body,
        updatedAt: new Date(),
      })
      .where(eq(comment.id, data.id))
      .returning();

    return updatedComment;
  }

  async getCommentById(data: GetCommentByIdSchema) {
    const [commentRecord] = await db
      .select()
      .from(comment)
      .where(eq(comment.id, data.id))
      .limit(1);

    return commentRecord;
  }

  async getCommentWithDetails(data: GetCommentByIdSchema, userId?: string) {
    const [commentRecord] = await db
      .select({
        id: comment.id,
        postId: comment.postId,
        authorId: comment.authorId,
        body: comment.body,
        parentCommentId: comment.parentCommentId,
        depth: comment.depth,
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt,
        author: {
          id: person.id,
          firstName: person.firstName,
          lastName: person.lastName,
          fullName: person.fullName,
          avatarUrl: person.avatarUrl,
        }
      })
      .from(comment)
      .innerJoin(person, eq(comment.authorId, person.id))
      .where(eq(comment.id, data.id))
      .limit(1);

    if (!commentRecord) {
      return null;
    }

    // Get reaction count
    const [reactionCountResult] = await db
      .select({ count: count() })
      .from(reaction)
      .where(
        and(
          eq(reaction.parentType, 'comment'),
          eq(reaction.parentId, data.id)
        )
      );

    // Get user's reaction if userId provided
    let userReaction = null;
    if (userId) {
      const [userReactionRecord] = await db
        .select({ kind: reaction.kind })
        .from(reaction)
        .where(
          and(
            eq(reaction.parentType, 'comment'),
            eq(reaction.parentId, data.id),
            eq(reaction.personId, userId)
          )
        )
        .limit(1);

      userReaction = userReactionRecord?.kind || null;
    }

    return {
      ...commentRecord,
      reactionCount: reactionCountResult.count,
      userReaction,
    };
  }

  async listComments(data: ListCommentsSchema, userId?: string) {
    const [totalResult] = await db
      .select({ count: count() })
      .from(comment)
      .where(eq(comment.postId, data.postId));

    const comments = await db
      .select({
        id: comment.id,
        postId: comment.postId,
        authorId: comment.authorId,
        body: comment.body,
        parentCommentId: comment.parentCommentId,
        depth: comment.depth,
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt,
        author: {
          id: person.id,
          firstName: person.firstName,
          lastName: person.lastName,
          fullName: person.fullName,
          avatarUrl: person.avatarUrl,
        }
      })
      .from(comment)
      .innerJoin(person, eq(comment.authorId, person.id))
      .where(eq(comment.postId, data.postId))
      .orderBy(comment.depth, desc(comment.createdAt))
      .limit(data.limit)
      .offset(data.offset);

    // Get reaction counts and user reactions for each comment
    const commentsWithDetails = await Promise.all(
      comments.map(async (commentRecord) => {
        const [reactionCountResult] = await db
          .select({ count: count() })
          .from(reaction)
          .where(
            and(
              eq(reaction.parentType, 'comment'),
              eq(reaction.parentId, commentRecord.id)
            )
          );

        let userReaction = null;
        if (userId) {
          const [userReactionRecord] = await db
            .select({ kind: reaction.kind })
            .from(reaction)
            .where(
              and(
                eq(reaction.parentType, 'comment'),
                eq(reaction.parentId, commentRecord.id),
                eq(reaction.personId, userId)
              )
            )
            .limit(1);

          userReaction = userReactionRecord?.kind || null;
        }

        return {
          ...commentRecord,
          reactionCount: reactionCountResult.count,
          userReaction,
        };
      })
    );

    return {
      items: commentsWithDetails,
      total: totalResult.count,
      limit: data.limit,
      offset: data.offset,
      hasMore: data.offset + data.limit < totalResult.count,
    };
  }

  async deleteComment(commentId: string) {
    // Delete reactions first
    await db
      .delete(reaction)
      .where(
        and(
          eq(reaction.parentType, 'comment'),
          eq(reaction.parentId, commentId)
        )
      );

    // Delete comment
    await db
      .delete(comment)
      .where(eq(comment.id, commentId));

    return { success: true };
  }

  // Reaction methods
  async createReaction(data: CreateReactionSchema & { personId: string }) {
    const [newReaction] = await db
      .insert(reaction)
      .values({
        parentType: data.parentType,
        parentId: data.parentId,
        personId: data.personId,
        kind: data.kind,
      })
      .onConflictDoUpdate({
        target: [reaction.parentType, reaction.parentId, reaction.personId],
        set: {
          kind: data.kind,
          updatedAt: new Date(),
        }
      })
      .returning();

    return newReaction;
  }

  async removeReaction(data: RemoveReactionSchema & { personId: string }) {
    await db
      .delete(reaction)
      .where(
        and(
          eq(reaction.parentType, data.parentType),
          eq(reaction.parentId, data.parentId),
          eq(reaction.personId, data.personId)
        )
      );

    return { success: true };
  }

  // Lesson methods
  async createLesson(data: CreateLessonSchema) {
    const [newLesson] = await db
      .insert(lesson)
      .values({
        subjectOfferingId: data.subjectOfferingId,
        title: data.title,
        content: data.content,
        position: data.position,
        resources: data.resources,
      })
      .returning();

    return newLesson;
  }

  async updateLesson(data: UpdateLessonSchema) {
    const updateData: any = {};
    
    if (data.title) updateData.title = data.title;
    if (data.content) updateData.content = data.content;
    if (data.position !== undefined) updateData.position = data.position;
    if (data.resources !== undefined) updateData.resources = data.resources;
    
    updateData.updatedAt = new Date();

    const [updatedLesson] = await db
      .update(lesson)
      .set(updateData)
      .where(eq(lesson.id, data.id))
      .returning();

    return updatedLesson;
  }

  async getLessonById(data: GetLessonByIdSchema) {
    const [lessonRecord] = await db
      .select()
      .from(lesson)
      .where(eq(lesson.id, data.id))
      .limit(1);

    return lessonRecord;
  }

  async listLessons(data: ListLessonsSchema) {
    const [totalResult] = await db
      .select({ count: count() })
      .from(lesson)
      .where(eq(lesson.subjectOfferingId, data.subjectOfferingId));

    const lessons = await db
      .select()
      .from(lesson)
      .where(eq(lesson.subjectOfferingId, data.subjectOfferingId))
      .orderBy(lesson.position, desc(lesson.createdAt))
      .limit(data.limit)
      .offset(data.offset);

    return {
      items: lessons,
      total: totalResult.count,
      limit: data.limit,
      offset: data.offset,
      hasMore: data.offset + data.limit < totalResult.count,
    };
  }

  async deleteLesson(lessonId: string) {
    await db
      .delete(lesson)
      .where(eq(lesson.id, lessonId));

    return { success: true };
  }
}