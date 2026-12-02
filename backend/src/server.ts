import express from "express";
import db from "./config/db.js";
import AppError from "./utils/ApiError.js";
import { globalErrorHandler } from "./middlewares/GlobalError.js";

import cors from "cors";

import userRoutes from "./routes/user.route.js";
import cookieParser from "cookie-parser";
import postRoutes from "./routes/post.route.js";
import commentRoutes from "./routes/comment.route.js";
import followRoutes from "./routes/follow.route.js";
import likeRoutes from "./routes/like.route.js";
import notificationRoutes from "./routes/notification.route.js";
import bookmarkRoutes from "./routes/bookmark.route.js";
import { apiLimiter } from "./middlewares/rateLimiter.js";

const app = express();
app.set("trust proxy", 1);
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

db();

app.use("/api/v1", apiLimiter);

app.use("/api/v1/user", userRoutes);

app.use("/api/v1/post", postRoutes);

app.use("/api/v1/comment", commentRoutes);

app.use("/api/v1/follow", followRoutes);

app.use("/api/v1/like", likeRoutes);

app.use("/api/v1/notification", notificationRoutes);

app.use("/api/v1/bookmark", bookmarkRoutes);

app.all("/{*splat}", (req, res, next) => {
  next(
    AppError.createError(
      404,
      `Can't find ${req.originalUrl} on this server!`,
      "fail",
    ),
  );
});

app.use(globalErrorHandler);
app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
