import mongoose from "mongoose";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import { afterAll, afterEach, beforeAll } from "vitest";
import { cache } from "../src/utils/cache.js";

import User from "../src/models/user.model.js";
import Post from "../src/models/post.model.js";
import Comment from "../src/models/comment.model.js";
import Like from "../src/models/likes.model.js";
import Follow from "../src/models/follow.model.js";
import Bookmark from "../src/models/bookmark.model.js";
import Notification from "../src/models/notification.model.js";

let replSet: MongoMemoryReplSet;

beforeAll(async () => {
  replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: "wiredTiger" },
  });

  const uri = replSet.getUri();
  await mongoose.connect(uri);

  await Promise.all([
    User.syncIndexes(),
    Post.syncIndexes(),
    Comment.syncIndexes(),
    Like.syncIndexes(),
    Follow.syncIndexes(),
    Bookmark.syncIndexes(),
    Notification.syncIndexes(),
  ]);
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  await Promise.all(
    Object.values(collections).map((collection) => collection.deleteMany({})),
  );
  cache.flushAll();
});

afterAll(async () => {
  await mongoose.disconnect();
  if (replSet) {
    await replSet.stop();
  }
});
