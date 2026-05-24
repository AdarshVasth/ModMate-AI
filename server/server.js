require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const Post = require("./models/Post");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected 🤩🔥"))
  .catch((err) => console.log(err));

// HOME
app.get("/", (req, res) => {
  res.send("ModMate AI Backend Running 🚀");
});

// GET ALL POSTS (with optional status filter)
app.get("/posts", async (req, res) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const posts = await Post.find(filter).sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET SINGLE POST
app.get("/posts/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE POST
app.post("/posts", async (req, res) => {
  try {
    const newPost = new Post(req.body);
    await newPost.save();
    res.status(201).json({ message: "Post Saved 😎", post: newPost });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE POST STATUS (moderation action)
app.patch("/posts/:id", async (req, res) => {
  try {
    const { status, moderatorAction, moderatorNote } = req.body;
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { status, moderatorAction, moderatorNote, updatedAt: new Date() },
      { new: true }
    );
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json({ message: `Post ${moderatorAction} ✅`, post });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE POST
app.delete("/posts/:id", async (req, res) => {
  try {
    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: "Post Deleted 😤" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ANALYTICS SUMMARY
app.get("/analytics", async (req, res) => {
  try {
    const [total, spam, toxic, safe, pending] = await Promise.all([
      Post.countDocuments(),
      Post.countDocuments({ status: "spam" }),
      Post.countDocuments({ status: "toxic" }),
      Post.countDocuments({ status: "safe" }),
      Post.countDocuments({ moderatorAction: null })
    ]);
    res.json({
      total, spam, toxic, safe, pending,
      spamRate: total > 0 ? ((spam / total) * 100).toFixed(1) : 0,
      toxicRate: total > 0 ? ((toxic / total) * 100).toFixed(1) : 0
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// BULK MODERATE
app.post("/posts/bulk", async (req, res) => {
  try {
    const { ids, action } = req.body;
    await Post.updateMany(
      { _id: { $in: ids } },
      { moderatorAction: action, updatedAt: new Date() }
    );
    res.json({ message: `Bulk ${action} applied to ${ids.length} posts` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// SEED DATABASE
app.get("/seed", async (req, res) => {
  try {
    await Post.deleteMany();
    await Post.insertMany([
      {
        title: "FREE CRYPTO GIVEAWAY!!!",
        content: "Click suspicious link now...",
        status: "spam", flair: "Scam Warning",
        toxicity: 92, spamScore: 98, recommendation: "Remove Immediately"
      },
      {
        title: "Need help learning Python",
        content: "Beginner asking for resources.",
        status: "safe", flair: "Help",
        toxicity: 5, spamScore: 2, recommendation: "Safe Post"
      },
      {
        title: "You all are idiots",
        content: "This subreddit is trash.",
        status: "toxic", flair: "Rant",
        toxicity: 88, spamScore: 15, recommendation: "Warn User"
      },
      {
        title: "BUY FOLLOWERS NOW",
        content: "Get followers fast!",
        status: "spam", flair: "Advertisement",
        toxicity: 30, spamScore: 95, recommendation: "Remove Immediately"
      }
    ]);
    res.send("Database Seeded 😎");
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000 🚀");
});
