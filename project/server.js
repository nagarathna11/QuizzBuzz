const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database setup
const db = new sqlite3.Database('./database/quiz.db', (err) => {
  if (err) console.error('Database error:', err);
  else console.log('SQLite database connected');
});

// Create tables
db.serialize(() => {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Questions table
  db.run(`CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    correct_index INTEGER NOT NULL,
    explanation TEXT NOT NULL,
    subject TEXT NOT NULL,
    year TEXT NOT NULL
  )`, () => {
    // Seed questions if empty
    db.get("SELECT COUNT(*) as count FROM questions", (err, row) => {
      if (err) return;
      if (row.count === 0) seedQuestions();
    });
  });
});

// Seed UPSC previous year questions
function seedQuestions() {
  const questions = [
    // GEOGRAPHY (5 questions)
    ["Which one of the following is the correct sequence of occurrence of 'Tropical Cyclones' in the Bay of Bengal during post-monsoon season?",
      "October-November-December", "November-December-January", "September-October-November", "August-September-October",
      0, "Post-monsoon cyclones peak in October-November. IMD records show Oct → Nov → Dec sequence. This pattern is crucial for disaster management in coastal states.", "Geography", "PYQ 2020"],
    ["With reference to 'Laterite soils', which statement is correct? (1) Rich in iron and aluminium. (2) Formed due to intense leaching.",
      "Only 1", "Only 2", "Both 1 and 2", "Neither 1 nor 2",
      2, "Laterite soils are rich in iron & aluminium oxides due to intense leaching in high rainfall regions. They are commonly found in Kerala, Karnataka, and parts of Odisha.", "Geography", "2019"],
    ["'Western Disturbances' mainly affect which region during winter?",
      "Western Himalayas", "Eastern Ghats", "Coromandel Coast", "Thar Desert",
      0, "Western disturbances originate from Mediterranean Sea and bring winter rain and snow to Western Himalayas (Jammu & Kashmir, Himachal Pradesh, Uttarakhand).", "Geography", "2021"],
    ["Which river is known as 'Sorrow of Bihar' due to frequent floods?",
      "Kosi", "Gandak", "Bagmati", "Mahananda",
      0, "Kosi river causes devastating floods in Bihar, hence called 'Sorrow of Bihar'. It has shifted its course frequently causing widespread damage.", "Geography", "2016"],
    ["The Chilika Lake is located in which Indian state?",
      "Odisha", "Andhra Pradesh", "Tamil Nadu", "West Bengal",
      0, "Chilika Lake is Asia's largest brackish water lagoon located in Odisha. It is a Ramsar site and important biodiversity hotspot.", "Geography", "2018"],

    // HISTORY (5 questions)
    ["Who is known as the 'Father of Indian Unrest'?",
      "Bal Gangadhar Tilak", "Gopal Krishna Gokhale", "Lala Lajpat Rai", "Bipin Chandra Pal",
      0, "Bal Gangadhar Tilak was given this title by British colonial rulers for his radical nationalism and slogan 'Swaraj is my birthright'.", "History", "2018"],
    ["The Buddhist text 'Milindapanho' records dialogue between King Menander and monk:",
      "Nagarjuna", "Asvaghosa", "Nagasena", "Vasubandhu",
      2, "Milindapanho (Questions of Milinda) is a dialogue between Indo-Greek king Menander and Buddhist sage Nagasena, discussing Buddhist philosophy.", "History", "2020"],
    ["Which Indus Valley Civilization site was a major port city?",
      "Lothal", "Kalibangan", "Rakhigarhi", "Dholavira",
      0, "Lothal in Gujarat had a dockyard, indicating advanced maritime trade. It was a major port city of the Indus Valley Civilization.", "History", "2019"],
    ["The 'Battle of Plassey' was fought in which year?",
      "1757", "1764", "1775", "1857",
      0, "Battle of Plassey (1757) marked East India Company's dominance in Bengal after victory over Siraj-ud-Daulah. It laid foundation for British rule in India.", "History", "2015"],
    ["Who founded the Indian National Congress in 1885?",
      "A.O. Hume", "Dadabhai Naoroji", "W.C. Banerjee", "Surendranath Banerjea",
      0, "The Indian National Congress was founded by Allan Octavian Hume, a retired British civil servant, along with Indian leaders.", "History", "2017"],

    // SOCIOLOGY (4 questions)
    ["The concept of 'Sanskritization' was introduced by which Indian sociologist?",
      "M.N. Srinivas", "G.S. Ghurye", "A.R. Desai", "Yogendra Singh",
      0, "M.N. Srinivas coined Sanskritization to describe lower castes adopting upper-caste rituals, customs, and way of life.", "Sociology", "2017"],
    ["'Dominant Caste' concept in Indian sociology was propounded by:",
      "Louis Dumont", "M.N. Srinivas", "Andre Beteille", "Dipankar Gupta",
      1, "M.N. Srinivas introduced Dominant Caste – a caste with numerical strength, land control, education, and political power.", "Sociology", "2018"],
    ["Who authored 'Social Background of Indian Nationalism'?",
      "A.R. Desai", "Ramachandra Guha", "Bipan Chandra", "Sumit Sarkar",
      0, "A.R. Desai's Marxist analysis of Indian nationalism remains a foundational text in Indian sociology.", "Sociology", "2019"],
    ["The term 'Verstehen' (interpretive understanding) is associated with which sociologist?",
      "Max Weber", "Emile Durkheim", "Karl Marx", "Auguste Comte",
      0, "Max Weber introduced 'Verstehen' meaning interpretive understanding of social action from the actor's perspective.", "Sociology", "2016"],

    // CURRENT AFFAIRS (4 questions)
    ["Which edition of the SCO summit was hosted by India in 2023?",
      "22nd", "23rd", "21st", "24th",
      0, "The 22nd Shanghai Cooperation Organisation summit was held virtually under India's presidency in July 2023.", "Current Affairs", "CA 2023"],
    ["'Gaganyaan' mission is primarily associated with:",
      "Human spaceflight", "Mars orbiter", "Solar mission", "Lunar rover",
      0, "Gaganyaan is ISRO's crewed orbital spacecraft program to send Indian astronauts (Gaganyatris) to space by 2025.", "Current Affairs", "2022"],
    ["'PM Gati Shakti' Master Plan aims at:",
      "Infrastructure connectivity", "Digital payments", "EV adoption", "Agri exports",
      0, "PM Gati Shakti is a digital platform to bring 16 ministries together for integrated infrastructure planning and execution.", "Current Affairs", "2021"],
    ["India's first solar mission is named:",
      "Aditya-L1", "Mangalyaan", "Chandrayaan-3", "Gaganyaan",
      0, "Aditya-L1 is India's first solar mission to study the Sun's corona, launched in September 2023.", "Current Affairs", "2023"],

    // ECONOMY (4 questions)
    ["Main purpose of Monetary Policy Committee (MPC) in India is:",
      "Control inflation", "Increase FDI", "Regulate stock market", "Manage fiscal deficit",
      0, "MPC sets repo rate to maintain price stability while keeping growth in mind. It was established under RBI Act 1934.", "Economy", "2020"],
    ["'Operation Twist' by RBI refers to:",
      "Simultaneous buy/sell of govt bonds", "Currency swap", "Repo rate cut", "SLR reduction",
      0, "Operation Twist aims to flatten yield curve by buying long-term bonds and selling short-term bonds, reducing long-term interest rates.", "Economy", "2019"],
    ["FRBM Act target for fiscal deficit (% of GDP) for 2023-24 was:",
      "5.9%", "4.5%", "3.5%", "6.4%",
      0, "Union Budget 2023 set fiscal deficit target at 5.9% of GDP for FY24 under the FRBM Act framework.", "Economy", "2023"],
    ["What is the full form of GST?",
      "Goods and Services Tax", "General Sales Tax", "Government Service Tax", "Goods Supply Tax",
      0, "GST is a comprehensive indirect tax on manufacture, sale, and consumption of goods and services across India.", "Economy", "2018"]
  ];

  const stmt = db.prepare("INSERT INTO questions (text, option_a, option_b, option_c, option_d, correct_index, explanation, subject, year) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
  questions.forEach(q => stmt.run(q));
  stmt.finalize();
  console.log('22 UPSC previous year questions seeded');
}

// ==================== API ROUTES ====================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Quiz Buzz API is running' });
});

// Register user
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || name.trim().length < 2) {
    return res.status(400).json({ error: "Full name is required (minimum 2 characters)" });
  }

  const emailRegex = /^[^\s@]+@([^\s@.,]+\.)+[^\s@]{2,}$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ error: "Invalid email format" });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.run("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name.trim(), email.toLowerCase(), hashedPassword],
      function (err) {
        if (err) {
          if (err.message.includes("UNIQUE")) {
            return res.status(400).json({ error: "Email already registered" });
          }
          return res.status(500).json({ error: "Database error. Please try again." });
        }
        res.json({ success: true, message: "Registration successful! Please login." });
      });
  } catch (err) {
    res.status(500).json({ error: "Server error. Please try again." });
  }
});

// Login user
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  db.get("SELECT id, name, email, password_hash FROM users WHERE email = ?", [email.toLowerCase()], async (err, user) => {
    if (err) {
      return res.status(500).json({ error: "Database error" });
    }

    if (!user) {
      return res.status(401).json({ error: "User not found. Please register first." });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: "Incorrect password" });
    }

    res.json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email },
      message: "Login successful!"
    });
  });
});

// Reset password (forgot password)
app.post('/api/reset-password', async (req, res) => {
  const { email, newPassword } = req.body;

  const emailRegex = /^[^\s@]+@([^\s@.,]+\.)+[^\s@]{2,}$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ error: "Invalid email format" });
  }

  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: "New password must be at least 6 characters" });
  }

  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    db.run("UPDATE users SET password_hash = ? WHERE email = ?", [hashedPassword, email.toLowerCase()], function (err) {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: "Email not found. Please register first." });
      }

      res.json({ success: true, message: "Password updated successfully! Please login with new password." });
    });
  } catch (err) {
    res.status(500).json({ error: "Server error. Please try again." });
  }
});

// Get random questions (10 questions, different each time)
app.get('/api/questions', (req, res) => {
  db.all("SELECT * FROM questions ORDER BY RANDOM() LIMIT 10", (err, rows) => {
    if (err) {
      return res.status(500).json({ error: "Failed to fetch questions" });
    }

    if (rows.length === 0) {
      return res.status(404).json({ error: "No questions found" });
    }

    const formattedQuestions = rows.map(q => ({
      id: q.id,
      text: q.text,
      options: [q.option_a, q.option_b, q.option_c, q.option_d],
      correctIndex: q.correct_index,
      explanation: q.explanation,
      subject: q.subject,
      year: q.year
    }));

    res.json(formattedQuestions);
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\nQuiz Buzz Server is running!`);
  console.log(`Frontend: http://localhost:${PORT}`);
  console.log(`API Base: http://localhost:${PORT}/api`);
  console.log(`Database: SQLite (./database/quiz.db)\n`);
});
