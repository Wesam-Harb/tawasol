// backend/src/scripts/seed.ts
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import Post from "../models/post.model.js";
import dotenv from "dotenv";

dotenv.config();

const dummyUsers = [
  {
    fullName: "Nexus Labs",
    username: "nexuslabs",
    email: "nexus@pulse.dev",
    bio: "Pioneering WebGPU real-time shaders and AI architectures.",
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150",
  },
  {
    fullName: "Kaelen Sol",
    username: "kaelensol",
    email: "kaelen@pulse.dev",
    bio: "Distributed systems nerd. TypeScript + Rust aficionado.",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
  },
  {
    fullName: "Dr. Aris Thorne",
    username: "aris_ai",
    email: "aris@pulse.dev",
    bio: "AI researcher focusing on autonomous canvas interaction.",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
  },
  {
    fullName: "Elena Rostova",
    username: "erostova",
    email: "elena@pulse.dev",
    bio: "Design systems and micro-interactions lover.",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150",
  },
];

async function seed() {
  await mongoose.connect(
    process.env.MONGODB_CONNETION_STRING || "mongodb://localhost:27017/pulse",
  );
  console.log("Connected to MongoDB for seeding...");

  const hashedPassword = await bcrypt.hash("Password123!", 10);

  for (const u of dummyUsers) {
    const exists = await User.findOne({ username: u.username });
    if (!exists) {
      const user = await User.create({
        ...u,
        password: hashedPassword,
      });

      // Give each dummy user a post with hashtags
      await Post.create({
        user: user._id,
        content: `Hello from ${user.username}! Exploring #NextGenWeb and #AIagents today.`,
        hashtags: ["nextgenweb", "aiagents"],
        likesCount: Math.floor(Math.random() * 50) + 5,
        commentsCount: Math.floor(Math.random() * 10),
      });
    }
  }

  console.log("Seeding complete! You now have users and posts.");
  process.exit(0);
}

seed();
