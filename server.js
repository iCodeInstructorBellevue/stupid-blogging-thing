const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const upload = multer({ dest: 'uploads/' });
const PORT = process.env.PORT || 2999;
const DATA_FILE = path.join(__dirname, 'posts.json');

// Change this or set an environment variable in production
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'secret123';

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")))

// Helper functions to read/write JSON
const getPosts = () => {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') {
      fs.writeFileSync(DATA_FILE, "[]", 'utf8');
      return [];
    }
    throw err; // Re-throw unexpected errors (e.g., permission denied)
  }
}
const savePosts = (posts) => fs.writeFileSync(DATA_FILE, JSON.stringify(posts, null, 2));

// 1. Homepage - List all posts
app.get('/', (req, res) => {
  const posts = getPosts().reverse(); // Newest first
  res.render('index', { posts });
});

// 2. Single Post View
app.get('/post/:id', (req, res) => {
  const post = getPosts().find(p => p.id === req.params.id);
  if (!post) return res.status(404).send('Post not found');
  res.render('post', { post });
});

// 3. New Post Form
app.get('/new', (req, res) => {
  res.render('new', { error: null });
});

// 4. Create Post Handler
app.post('/new', upload.single("the_file"), (req, res) => {
  if(!req.file) console.log("no file")

  const { title, content} = req.body;

  const posts = getPosts();
  const newPost = {
    id: Date.now().toString(),
    title,
    date: new Date().toISOString().split('T')[0],
    content,
    file: req.file?.filename ?? "nothing"
  };

  posts.push(newPost);
  savePosts(posts);
  res.redirect('/');
});

app.listen(PORT, "0.0.0.0", () => console.log(`Blog running at http://localhost:${PORT}`));
