# Quiz Buzz — Setup

**Files (keep this folder structure):**
```
quiz-buzz/
├── package.json
├── server.js
├── public/
│   └── index.html
└── database/        (auto-created by SQLite on first run)
```

**Steps to run:**
1. Install [Node.js](https://nodejs.org) if you don't have it.
2. Open a terminal in the `quiz-buzz` folder.
3. Run:
   ```
   npm install
   npm start
   ```
4. Open `http://localhost:3000` in your browser.

**Note:** The frontend (`index.html`) currently uses `localStorage` for login/register — it doesn't call the backend API in `server.js`. The backend routes (`/api/register`, `/api/login`, `/api/questions`, etc.) are ready if you want to wire the frontend to use them instead.
