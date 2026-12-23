# LinguaBloom🌸
a simple and cute web application for tracking your daily language learning process!

Language Learning Tracker helps you keep track of **which language you studied, how long you studied, and what vocabulary you learned each day!**

## ✨Features
## 📅Study Calendar
* view your language learning activities on a calendar
* Click on a date to create a study record
* Track your learning process day by day

## 🌎Language Selection
currently supports:
* Korean
* Chinese
* English
* French
* Japanese

You can select the language you studied while creating a study record

## ⏱️Study Time Tracking
* Record how much time you spent studying
* Keep track of your daily study time

## 📖Vocabulary Tracker
* Add your wirds you learned during your today's study session
* Save the word and its meaning
* Generate your vocabulary list based on your daily study records

## 💾Local Storage
* Study records and vocabulary can be saved using browser local storage
* Your data remains available after refershing the page

## 🛠️Tech Stack
* **React**
* **JavaScript**
* **CSS**
* **HTML**
* **Vite**
* **FullCalendar**
* **Local Storage**

## 📂Project Structure
language-learning-tracker/
├── src/
│   ├── assets/
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
├── public/
├── package.json
├── vite.config.js
└── README.md

## 🚀Getting Started
**Step 1. Clone the repository**
`git clone git@github.com:spa269/language-learning-tracker.git`

**Step 2. Install dependencies**
`npm install`

**Step 3. Set up Supabase (login + database)**
1. Create a free project at [supabase.com](https://supabase.com)
2. In the dashboard, open **SQL Editor**, paste the contents of `supabase/schema.sql`, and click **Run**
3. Copy `.env.example` to `.env.local` and fill in your **Project URL** and **anon public key** (Project Settings → API)

**Step 4. Start the development server**
`npm run dev`

Then open the local development URL provided by Vite in your browser

## 🎯Future Imporvments
Planned features included
* Managae generating vocabulary list separately by language
* Vocabulary list.png generations 
* Vocabulary quizzes
* Weekely and Monthly study statistics
* Study streak tracking
* Visualize language learning progress
* Improve the UI and animations
* Add a backend for persistent user data

## 💡 Motivation


As an international student, I have been studying English and wanted a simple way to track my language learning process. However, I realized that I wanted something more than just a tool for **recording how long or how often I studied**. 
I wanted an application where I could also save and review **what I actually learned**, such as vocabulary and study content.

While taking a French course as an elective, I became more interested in language learning and thought it would be meaningful to build an application that I could **actually use for my own studies**.

This project combines my interest in **language learning** and **web development**, while giving me an opportunity to practie building a real application with **React, state management, local storeage, and component-based UI design**.


## 📌 Current Status

**🚧 In Development**

The core calendar, study record, language selection, study time tracking, and vocabulary features are currently being developed.

More features will be added as the project progresses.



