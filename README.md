# FinBuddy AI - Your Personal Finance Mentor
### ET AI Hackathon 2026 | Problem Statement 9: AI Money Mentor

FinBuddy AI is a free, browser-based personal finance mentor built for India's 14 crore+ retail investors.
No app download. No login. No financial jargon. Just clear, actionable money guidance.

---

## Features

| Feature | What it does |
|---|---|
| Money Health Score | Scores your finances out of 100 across 4 dimensions |
| Smart Alerts | Flags overspending, low savings, missing emergency fund |
| AI Suggestions | Personalized tips based on your financial profile |
| SIP Planner | Calculates future returns using compound interest formula |
| Goal-Based Planner | Monthly savings plan for car, house, education, retirement |
| AI Chatbot | Answers finance questions in plain, simple language |

---

## Tech Stack

- Frontend: HTML5, CSS3, Vanilla JavaScript (zero dependencies)
- Charts: Chart.js (CDN)
- AI: Rule-based knowledge base (mock AI, upgradeable to Gemini/OpenAI API)
- Backend: None required — runs entirely in the browser

---

## Project Structure

```
finbuddy-ai/
  index.html    # All UI tabs and layout
  style.css     # Modern dashboard styling
  app.js        # All logic: scoring, SIP, goals, chatbot
  README.md     # This file
```

---

## Setup (3 steps)

1. Clone or download this folder
2. Open `index.html` in any browser (Chrome, Firefox, Edge)
3. That is it — no npm install, no server needed

```bash
git clone https://github.com/yourusername/finbuddy-ai
cd finbuddy-ai
# Open index.html in browser
```

---

## How It Works

### Money Health Score Formula
```
Score = Savings Score (30) + Emergency Fund Score (25) + Investment Score (25) + Debt Score (20)

Savings Score   = min(30, (savingsRatio / 20) * 30)     -- ideal: save 20%+ of income
Emergency Score = min(25, (emergencyMonths / 6) * 25)   -- ideal: 6 months of expenses
Investment Score= min(25, (investRatio / 15) * 25)      -- ideal: invest 15%+ of income
Debt Score      = 20 if EMI < 30% income, else decreases -- ideal: EMI below 30%
```

### SIP Calculation (Compound Interest)
```
FV = P x [((1+r)^n - 1) / r] x (1+r)

P = monthly SIP amount
r = monthly interest rate (annual rate / 12)
n = total months
```

### Goal Planner Formula
```
Monthly SIP needed = (Target - GrownSavings) x r / [((1+r)^n - 1) x (1+r)]
```

---

## Architecture

```
User Input (HTML Form)
       |
       v
JavaScript Logic (app.js)
  |-- Health Score Calculator
  |-- SIP Compound Interest Engine
  |-- Goal PMT Calculator
  |-- Rule-based AI Chatbot (KB lookup)
       |
       v
Dynamic Output (DOM updates)
  |-- Score circle with conic-gradient animation
  |-- Smart alert cards (danger / warning / success)
  |-- AI suggestion cards
  |-- Chart.js visualizations (doughnut + line charts)
```

Agent flow for chatbot:
```
User Question --> toLowerCase() --> KB keyword match --> Contextual Answer
                                 --> No match       --> Generic guidance
```

---

## Impact Model

### Assumptions
- Target users: 1,000 Indian salaried individuals (monthly income Rs.30,000 - Rs.80,000)
- Average current savings rate: 8% of income (below recommended 20%)
- After using FinBuddy: savings rate improves to 15% (conservative estimate)
- Average income: Rs.50,000/month
- Improvement: Rs.50,000 x 7% = Rs.3,500 extra saved per user per month

### Projected Impact

| Users | Extra Savings/Month | Annual Impact |
|---|---|---|
| 1,000 | Rs.3,500/user | Rs.4.2 Crore/year |
| 10,000 | Rs.3,500/user | Rs.42 Crore/year |
| 1,00,000 | Rs.3,500/user | Rs.420 Crore/year |

If 1,000 users each start a Rs.5,000/month SIP for 10 years at 12% p.a.:
- Total invested: Rs.60 Crore
- Total corpus created: Rs.116 Crore
- Wealth created: Rs.56 Crore in returns

---

## Screenshots

| Dashboard | SIP Planner |
|---|---|
| [screenshot-dashboard.png] | [screenshot-sip.png] |

| Goal Planner | AI Chatbot |
|---|---|
| [screenshot-goals.png] | [screenshot-chat.png] |

---

## Future Improvements

- [ ] Gemini / OpenAI API integration for dynamic AI responses
- [ ] Form 16 / CAMS statement upload for portfolio X-Ray
- [ ] Mutual fund live NAV data via MFAPI
- [ ] WhatsApp / SMS alerts for financial milestones
- [ ] Hindi and regional language support
- [ ] User profile save (localStorage)
- [ ] Tax regime comparison (old vs new)
- [ ] Couple money planner mode

---

## Unique Feature: Instant Score Animation

The Money Health Score uses a CSS conic-gradient animated circle that fills in real time based on the score — giving users an immediate, visceral sense of their financial health. No page reload, no loading spinner.

---

## Pitch Video Script (3 Minutes)

See `PITCH_SCRIPT.md`

---

## Team

Built for ET AI Hackathon 2026
Problem Statement 9: AI Money Mentor

---

## License

MIT License — free to use, modify, and distribute.
