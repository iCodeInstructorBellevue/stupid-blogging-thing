const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const upload = multer({ dest: 'uploads/' });
const PORT = process.env.PORT || 2999;
const DATA_FILE = path.join(__dirname, 'posts.json');
const USER_FILE = path.join(__dirname, 'users.json');

// Change this or set an environment variable in production
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'secret123';

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

// Helper functions to read/write JSON
const getPosts = () => JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
const savePosts = (posts) => fs.writeFileSync(DATA_FILE, JSON.stringify(posts, null, 2));
const getUsers = () => JSON.parse(fs.readFileSync(USER_FILE, 'utf8'));
const saveUsers = (posts) => fs.writeFileSync(USER_FILE, JSON.stringify(posts, null, 2));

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


app.get('/login', (req, res) => {
  res.render('login', {
    error: null
  })
})


// 4. Create Post Handler
app.post('/new', upload.single("the_file"), (req, res) => {
  if(!req.file) console.log("no file")

  const { title, content} = req.body;
  const ip = req.ip

  const posts = getPosts();
  const newPost = {
    id: Date.now().toString(),
    ip: ip,
    title,
    date: new Date().toISOString().split('T')[0],
    content
  };

  posts.push(newPost);
  savePosts(posts);
  res.redirect('/');
});

app.post('/login', (req, res) => {
  const ip = req.ip
  const users = getUsers()
  const {username, password} = req.body
  for (const curuser of users) {
    if (curuser.username === username && curuser.password === password){
      return res.sendStatus(200)
  
    }
  }
  return res.sendStatus (400)
})

app.listen(PORT, "0.0.0.0", () => console.log(`Blog running at http://localhost:${PORT}`));
