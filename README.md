# AI Bootcamp Projects

This repository contains projects built during the AI Bootcamp.

## Projects

### Simple To-Do List

A clean, user-friendly to-do list application for managing daily tasks.

**Location:** `simple-todo-list/`

**Features:**
- Add, complete, and delete tasks
- Data persistence using localStorage
- Mobile-first responsive design
- Accessible interface with keyboard navigation
- Input validation
- Clean, modern UI

**Tech Stack:**
- HTML5
- CSS3 (with CSS Variables)
- Vanilla JavaScript (ES6+)
- LocalStorage API

**How to Run Locally:**

1. **Option 1: Open directly in browser**
   ```bash
   open simple-todo-list/index.html
   ```

2. **Option 2: Run with Python HTTP server**
   ```bash
   cd simple-todo-list
   python3 -m http.server 8000
   ```
   Then open `http://localhost:8000`

3. **Option 3: Run with Node.js http-server**
   ```bash
   cd simple-todo-list
   npx http-server -p 8000
   ```
   Then open `http://localhost:8000`

**Deployment:**

This application can be deployed to any static hosting service:
- Vercel
- Netlify
- GitHub Pages
- Cloudflare Pages

For Vercel deployment:
```bash
cd simple-todo-list
vercel --prod
```

## License

MIT
