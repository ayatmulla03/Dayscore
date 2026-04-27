# ⚡ DayScore — AI Daily Productivity Engine

A beautiful, professional productivity tracking web app with AI-powered insights, counseling, and a chatbot assistant.

## ✨ Features

### Core Tracking
- **📋 Smart Task Management** — Add tasks with categories, priorities, and durations
- **💧 Water Intake Tracker** — Visual glass counter with goal setting (contributes to score)
- **🏋️ Exercise Tracker** — 9 exercise types (running, gym, yoga, HIIT, etc.) with intensity levels
- **😴 Sleep Tracker** — Arc gauge with quality rating
- **😊 Mood & Energy** — Track daily mood, energy level, study hours, breaks, and distractions
- **📱 Screen Time** — Monitor usage with productive vs leisure classification

### AI Intelligence
- **🧠 AI Daily Score** — 100-point score based on:
  - Task completion (25 pts)
  - Priority execution (20 pts)
  - Focus time (20 pts)
  - Health balance (20 pts) — sleep + exercise
  - Goal diversity (10 pts)
  - Water intake (5 pts)
  - Penalties for distractions & excessive screen time

- **✨ AI Report** — Detailed breakdown with:
  - Overall performance analysis
  - Productivity metrics
  - Focus score
  - Health balance
  - Hydration status
  - Strength & weak areas
  - Personalized recommendations
  - Counseling notes

- **🧠 AI Insights Panel** — Deep dive with:
  - Weekly trend analysis
  - Strength areas
  - Improvement opportunities
  - Personal counseling messages
  - Tomorrow's action plan

### Interactive Features
- **💬 DayBot Chatbot** — AI assistant that answers:
  - Productivity tips
  - Health & fitness advice
  - Sleep optimization
  - Stress management
  - Motivation & habit building
  - Time management strategies
  - Daily life questions
  - Context-aware replies using your actual data

- **📈 Visual Dashboard** — 7-day score trend, category breakdown, key stats
- **📅 Day Comparison** — Compare past days with scores and metrics
- **🔁 Habit Tracker** — Build habits with streak counting
- **🎉 Confetti Celebration** — Triggers on scores 80+
- **🔔 Toast Notifications** — Encouraging messages

### Design
- **Premium gradient UI** — Beautiful purple-pink gradients
- **Glassmorphism effects** — Modern frosted glass aesthetics
- **Smooth animations** — Micro-interactions throughout
- **Responsive design** — Works on desktop, tablet, mobile
- **Clean white theme** — Professional and easy on the eyes
- **Inter font** — Modern, readable typography

## 🚀 Quick Start

1. Open `index.html` in your browser
2. Sign up with any email and password (stored locally)
3. Start tracking your day
4. Click quick cards to log activities
5. Generate AI reports to see insights
6. Chat with DayBot for advice

## 🔧 Tech Stack

- Pure HTML/CSS/JavaScript — no frameworks
- localStorage for data persistence
- Local authentication (no server needed)
- Modular popup system
- AI scoring algorithms

## 📁 File Structure

```
productivity-tracker/
├── index.html    — Login/signup page
├── app.html      — Main dashboard (protected)
├── auth.js       — Authentication logic
├── app.js        — App logic, scoring, AI, chatbot
├── style.css     — Premium UI styles
└── README.md     — This file
```

## 🎯 Scoring System

- **Tasks (25 pts)** — Completion rate
- **Priority (20 pts)** — High-priority task completion
- **Focus (20 pts)** — Study/work hours + task duration
- **Health (20 pts)** — Sleep (10) + Exercise (10)
- **Diversity (10 pts)** — Working across multiple categories
- **Water (5 pts)** — Hydration goal achievement
- **Penalties** — Distractions (up to -10) & excessive screen time

## 💡 Tips

- Complete high-priority tasks first for maximum score
- Log 7-8 hours of sleep
- Drink 8 glasses of water
- Add 30+ mins of exercise
- Minimize distractions
- Keep screen time under 6 hours

## 🔮 Future Enhancements

- Firebase integration for cloud sync
- Weekly/monthly reports
- Goal setting & tracking
- Team challenges
- Export data to CSV
- Dark mode toggle
- Custom themes

---

Built with ❤️ for productivity enthusiasts
