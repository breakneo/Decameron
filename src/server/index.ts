import { serve } from '@hono/node-server';
import {
  context,
  createServer,
  getServerPort,
  reddit,
  redis,
} from '@devvit/web/server';
import { createDecameronApp } from './app';

// Bridge Devvit Web's runtime Redis and Reddit clients cleanly
const redisAdapter = {
  get: (key: string) => redis.get(key),
  set: (key: string, value: string) => redis.set(key, value),
  hGetAll: (key: string) => redis.hGetAll(key),
  hSet: (key: string, fieldValues: Record<string, string>) => redis.hSet(key, fieldValues),
  hIncrBy: (key: string, field: string, value: number) => redis.hIncrBy(key, field, value),
  zAdd: (key: string, ...members: Array<{ member: string; score: number }>) =>
    redis.zAdd(key, ...members),
  zRange: (
    key: string,
    start: number,
    stop: number,
    options?: { by?: 'rank'; reverse?: boolean }
  ) =>
    redis.zRange(key, start, stop, {
      by: options?.by ?? 'rank',
      reverse: options?.reverse,
    }),
};

const redditAdapter = {
  getCurrentUsername: () => reddit.getCurrentUsername(),
  submitCustomPost: (opts: {
    subredditName: string;
    title: string;
    entry?: string;
    postData?: Record<string, string | number | boolean>;
    textFallback?: { text: string };
    styles?: {
      backgroundColor?: string;
      backgroundColorDark?: string;
      heightPixels?: number;
      supportsChromeless?: boolean;
    };
  }) => reddit.submitCustomPost(opts),
  submitComment: (opts: { id: string; text: string; runAs?: 'USER' | 'APP' }) =>
    reddit.submitComment({
      id: opts.id as `t3_${string}`,
      text: opts.text,
      runAs: opts.runAs,
    }),
  setUserFlair: (opts: {
    subredditName: string;
    username: string;
    text: string;
    backgroundColor?: string;
    textColor?: 'light' | 'dark';
  }) => reddit.setUserFlair(opts),
};

export const app = createDecameronApp({
  redis: redisAdapter,
  reddit: redditAdapter,
  getContext: () => ({
    postId: context.postId,
    subredditName: context.subredditName,
    postData: (context.postData as Record<string, unknown> | undefined) ?? undefined,
  }),
});

serve({
  fetch: app.fetch,
  createServer,
  port: getServerPort(),
});
