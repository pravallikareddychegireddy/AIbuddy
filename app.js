// FinBuddy AI - app.js

document.querySelectorAll(".tab-btn").forEach(function(btn) {
  btn.addEventListener("click", function() {
    document.querySelectorAll(".tab-btn").forEach(function(b) { b.classList.remove("active"); });
    document.querySelectorAll(".tab-content").forEach(function(t) { t.classList.remove("active"); });
    btn.classList.add("active");
    document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
  });
});

function formatINR(n) {
  n = Math.round(n);
  if (n >= 10000000) return "Rs." + (n/10000000).toFixed(2) + " Cr";
  if (n >= 100000)   return "Rs." + (n/100000).toFixed(2) + " L";
  return "Rs." + n.toLocaleString("en-IN");
}

var breakdownChartInstance = null;
var sipChartInstance = null;

// ===== DASHBOARD: Calculate Health Score =====
function calculateHealthScore() {
  var income = parseFloat(document.getElementById("income").value) || 0;
  var expenses = parseFloat(document.getElementById("expenses").value) || 0;
  var savings = parseFloat(document.getElementById("savings").value) || 0;
  var investment = parseFloat(document.getElementById("investment").value) || 0;
  var emi = parseFloat(document.getElementById("emi").value) || 0;

  if (income === 0) {
    alert("Please enter your monthly income");
    return;
  }

  var surplus = income - expenses - emi;
  var savingsRate = (savings / income) * 100;
  var investmentRate = (investment / income) * 100;
  var debtRatio = (emi / income) * 100;
  var expenseRatio = (expenses / income) * 100;

  var score = 0;
  var breakdown = {};

  // Savings Rate (max 25 points): ideally 20-30% of income
  if (savingsRate >= 20 && savingsRate <= 30) {
    breakdown.savings = 25;
  } else if (savingsRate >= 15 && savingsRate < 40) {
    breakdown.savings = Math.max(0, Math.min(25, savingsRate * 1.25));
  } else {
    breakdown.savings = savingsRate > 40 ? 25 : Math.max(0, savingsRate * 0.8);
  }

  // Investment Rate (max 20 points): ideally 10-20% of income
  if (investmentRate >= 10 && investmentRate <= 20) {
    breakdown.investment = 20;
  } else if (investmentRate > 0 && investmentRate < 30) {
    breakdown.investment = Math.min(20, investmentRate * 1.5);
  } else {
    breakdown.investment = 0;
  }

  // Expense Ratio (max 20 points): should be <60% of income
  if (expenseRatio <= 50) {
    breakdown.expenses = 20;
  } else if (expenseRatio <= 70) {
    breakdown.expenses = Math.max(0, 20 - (expenseRatio - 50) / 2);
  } else {
    breakdown.expenses = Math.max(0, 20 - (expenseRatio - 50));
  }

  // Debt Ratio (max 15 points): should be <15% of income
  if (debtRatio === 0) {
    breakdown.debt = 15;
  } else if (debtRatio <= 15) {
    breakdown.debt = 15 - (debtRatio / 15) * 5;
  } else if (debtRatio <= 30) {
    breakdown.debt = 10 - ((debtRatio - 15) / 15) * 5;
  } else {
    breakdown.debt = 0;
  }

  // Emergency Fund (max 20 points): should have 6 months of expenses
  var emergencyMonths = savings / (expenses > 0 ? expenses : 1);
  if (emergencyMonths >= 6) {
    breakdown.emergency = 20;
  } else if (emergencyMonths >= 3) {
    breakdown.emergency = Math.min(20, (emergencyMonths / 6) * 20);
  } else if (emergencyMonths > 0) {
    breakdown.emergency = Math.min(20, (emergencyMonths / 3) * 10);
  } else {
    breakdown.emergency = 0;
  }

  // Overall surplus check (max 5 points)
  breakdown.surplus = surplus > 0 ? 5 : 0;

  score = Math.round(breakdown.savings + breakdown.investment + breakdown.expenses + breakdown.debt + breakdown.emergency + breakdown.surplus);
  score = Math.min(100, score);

  // Display score
  document.getElementById("score-circle").innerHTML = '<span id="score-value">' + score + '</span><small>/100</small>';
  
  var label = "";
  var labelClass = "";
  if (score >= 80) {
    label = "👏 Excellent! You're on the right track!";
    labelClass = "excellent";
  } else if (score >= 60) {
    label = "😊 Good! A few improvements needed.";
    labelClass = "good";
  } else if (score >= 40) {
    label = "⚠️  Fair. Let's improve your finances!";
    labelClass = "fair";
  } else {
    label = "💪 Poor. Time for major changes!";
    labelClass = "poor";
  }
  document.getElementById("score-label").innerHTML = label;
  document.getElementById("score-label").className = "score-label " + labelClass;

  // Breakdown details
  var breakdownHTML = '<div class="breakdown-item"><span>Savings Rate: </span><strong>' + savingsRate.toFixed(1) + '%</strong></div>' +
    '<div class="breakdown-item"><span>Investment Rate: </span><strong>' + investmentRate.toFixed(1) + '%</strong></div>' +
    '<div class="breakdown-item"><span>Debt Ratio: </span><strong>' + debtRatio.toFixed(1) + '%</strong></div>' +
    '<div class="breakdown-item"><span>Expense Ratio: </span><strong>' + expenseRatio.toFixed(1) + '%</strong></div>' +
    '<div class="breakdown-item"><span>Emergency Fund: </span><strong>' + emergencyMonths.toFixed(1) + ' months</strong></div>';
  document.getElementById("score-breakdown").innerHTML = breakdownHTML;
  document.getElementById("score-card").style.display = "block";

  // Generate alerts
  var alerts = [];
  if (debtRatio > 20) {
    alerts.push("⚠️ Your debt payments are high. Try to reduce EMI burden or increase income.");
  }
  if (expenseRatio > 70) {
    alerts.push("⚠️ You're spending too much! Consider cutting unnecessary expenses.");
  }
  if (savingsRate < 10) {
    alerts.push("⚠️ Your savings rate is low. Aim to save at least 15% of your income.");
  }
  if (investmentRate === 0) {
    alerts.push("🔔 You're not investing! Start with SIPs in mutual funds or ETFs.");
  }
  if (emergencyMonths < 3) {
    alerts.push("🛡️ Build an emergency fund! Target is 6 months of expenses.");
  }
  if (surplus < 0) {
    alerts.push("💸 You're spending more than you earn! Reduce expenses immediately.");
  }

  var alertsContainer = document.getElementById("alerts-container");
  if (alerts.length > 0) {
    alertsContainer.innerHTML = alerts.map(a => '<div class="alert-box">' + a + '</div>').join('');
    document.getElementById("alerts-section").style.display = "block";
  } else {
    document.getElementById("alerts-section").style.display = "none";
  }

  // Generate suggestions
  var suggestions = [];
  if (investmentRate < 15) {
    suggestions.push("💡 <strong>Start a SIP:</strong> Invest in balanced mutual funds with ₹3,000-5,000 monthly for long-term growth.");
  }
  if (expenseRatio > 50) {
    suggestions.push("💡 <strong>Track Spending:</strong> Use the 50-30-20 rule: 50% needs, 30% wants, 20% savings & investments.");
  }
  if (savingsRate > 30) {
    suggestions.push("💡 <strong>Invest Extra:</strong> Consider real estate or equity investments alongside SIPs.");
  }
  if (emergencyMonths > 6 && surplus > 10000) {
    suggestions.push("💡 <strong>Goal-Based Planning:</strong> Use our Goal Planner to invest for your dreams systematically.");
  }
  suggestions.push("💡 <strong>Review Quarterly:</strong> Check your health score every 3 months to track progress.");

  var suggestionsContainer = document.getElementById("suggestions-container");
  suggestionsContainer.innerHTML = suggestions.map(s => '<div class="suggestion-box">' + s + '</div>').join('');
  document.getElementById("suggestions-section").style.display = "block";

  // Pie chart
  drawBreakdownChart(expenses, investment, emi, income - expenses - investment - emi);
}

function drawBreakdownChart(expenses, investment, emi, savings) {
  var ctx = document.getElementById("breakdownChart").getContext("2d");
  
  if (breakdownChartInstance) {
    breakdownChartInstance.destroy();
  }

  breakdownChartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Expenses", "Investments", "Debt/EMI", "Remaining"],
      datasets: [{
        data: [expenses, investment, emi, Math.max(0, savings)],
        backgroundColor: ["#FF6B6B", "#4ECDC4", "#FFE66D", "#95E1D3"],
        borderWidth: 2,
        borderColor: "#fff"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            padding: 15,
            font: { size: 13 }
          }
        }
      }
    }
  });
  
  document.getElementById("chart-section").style.display = "block";
}

// ===== SIP PLANNER: Calculate SIP Returns =====
function calculateSIP() {
  var monthlyAmount = parseFloat(document.getElementById("sip-amount").value) || 0;
  var annualRate = parseFloat(document.getElementById("sip-rate").value) || 0;
  var years = parseFloat(document.getElementById("sip-years").value) || 0;

  if (monthlyAmount === 0 || annualRate === 0 || years === 0) {
    alert("Please fill in all SIP fields");
    return;
  }

  var months = years * 12;
  var monthlyRate = annualRate / 100 / 12;
  
  // Future Value of SIP formula: FV = PMT * [((1 + r)^n - 1) / r]
  var totalValue = 0;
  if (monthlyRate === 0) {
    totalValue = monthlyAmount * months;
  } else {
    totalValue = monthlyAmount * (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate;
  }

  var totalInvested = monthlyAmount * months;
  var returns = totalValue - totalInvested;
  var multiple = (totalValue / totalInvested).toFixed(2);

  // Display results
  document.getElementById("sip-invested").innerHTML = formatINR(totalInvested);
  document.getElementById("sip-returns").innerHTML = formatINR(returns);
  document.getElementById("sip-total").innerHTML = formatINR(totalValue);
  document.getElementById("sip-gain").innerHTML = multiple + "x";

  var tipText = "Your ₹" + monthlyAmount.toLocaleString("en-IN") + " monthly investment will grow to " + formatINR(totalValue) + " in " + years + " years, earning " + formatINR(returns) + " in returns!";
  document.getElementById("sip-tip").innerHTML = tipText;
  document.getElementById("sip-result").style.display = "block";

  // Draw chart
  drawSIPChart(monthlyAmount, monthlyRate, months);
}

function drawSIPChart(monthlyAmount, monthlyRate, months) {
  var chartLabels = [];
  var chartInvested = [];
  var chartValue = [];

  for (var i = 0; i <= months; i += Math.ceil(months / 12)) {
    var year = (i / 12).toFixed(1);
    chartLabels.push(year + "yr");

    var invested = monthlyAmount * i;
    chartInvested.push(invested);

    var value = 0;
    if (monthlyRate === 0) {
      value = monthlyAmount * i;
    } else {
      value = monthlyAmount * (Math.pow(1 + monthlyRate, i) - 1) / monthlyRate;
    }
    chartValue.push(value);
  }

  var ctx = document.getElementById("sipChart").getContext("2d");
  
  if (sipChartInstance) {
    sipChartInstance.destroy();
  }

  sipChartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels: chartLabels,
      datasets: [{
        label: "Amount Invested",
        data: chartInvested,
        borderColor: "#FF6B6B",
        backgroundColor: "rgba(255, 107, 107, 0.1)",
        borderWidth: 2,
        tension: 0.4,
        fill: true
      }, {
        label: "Total Value",
        data: chartValue,
        borderColor: "#4ECDC4",
        backgroundColor: "rgba(78, 205, 196, 0.1)",
        borderWidth: 2,
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: "bottom"
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return "₹" + (value / 100000).toFixed(0) + "L";
            }
          }
        }
      }
    }
  });

  document.getElementById("sip-chart-card").style.display = "block";
}

// ===== GOAL PLANNER: Select Goal =====
var goalTemplates = {
  car: { title: "🚗 Car Purchase Plan", label: "Target Car Price (₹)", default: 800000 },
  house: { title: "🏠 House Purchase Plan", label: "Target House Price (₹)", default: 5000000 },
  education: { title: "🎓 Education Fund", label: "Target Education Cost (₹)", default: 1500000 },
  vacation: { title: "✈️ Dream Vacation Plan", label: "Target Vacation Budget (₹)", default: 300000 },
  retirement: { title: "👴 Retirement Fund", label: "Target Retirement Amount (₹)", default: 2500000 },
  emergency: { title: "🛡️ Emergency Fund", label: "Target Emergency Fund (₹)", default: 300000 }
};

function selectGoal(element, goalType) {
  document.querySelectorAll(".goal-btn").forEach(function(btn) {
    btn.classList.remove("active");
  });
  element.classList.add("active");

  var template = goalTemplates[goalType];
  document.getElementById("goal-title").innerHTML = template.title;
  document.getElementById("goal-amount-label").innerHTML = template.label;
  document.getElementById("goal-amount").placeholder = "e.g. " + template.default.toLocaleString("en-IN");
  document.getElementById("goal-amount").value = "";
  document.getElementById("goal-result").style.display = "none";
}

// ===== GOAL PLANNER: Calculate Goal =====
function calculateGoal() {
  var targetAmount = parseFloat(document.getElementById("goal-amount").value) || 0;
  var years = parseFloat(document.getElementById("goal-years").value) || 0;
  var annualRate = parseFloat(document.getElementById("goal-rate").value) || 10;
  var alreadySaved = parseFloat(document.getElementById("goal-saved").value) || 0;

  if (targetAmount === 0 || years === 0) {
    alert("Please fill in target amount and timeframe");
    return;
  }

  var remainingAmount = targetAmount - alreadySaved;
  if (remainingAmount <= 0) {
    remainingAmount = 0;
  }

  var months = years * 12;
  var monthlyRate = annualRate / 100 / 12;

  // PMT = FV / [((1 + r)^n - 1) / r]
  var monthlyPayment = 0;
  if (monthlyRate === 0) {
    monthlyPayment = remainingAmount / months;
  } else {
    monthlyPayment = remainingAmount / (Math.pow(1 + monthlyRate, months) - 1) * monthlyRate;
  }

  monthlyPayment = Math.max(0, monthlyPayment);

  var totalInvested = monthlyPayment * months;
  var returnsEarned = remainingAmount - totalInvested;
  if (returnsEarned < 0) returnsEarned = 0;

  // Target date
  var today = new Date();
  var targetDate = new Date(today.getFullYear() + years, today.getMonth(), today.getDate());
  var dateString = targetDate.toLocaleDateString("en-IN", { year: "numeric", month: "short" });

  // Display results
  document.getElementById("goal-monthly").innerHTML = formatINR(monthlyPayment);
  document.getElementById("goal-total-invest").innerHTML = formatINR(totalInvested);
  document.getElementById("goal-returns-earned").innerHTML = formatINR(Math.max(0, remainingAmount - totalInvested));
  document.getElementById("goal-date").innerHTML = dateString;

  var tipText = "Save <strong>₹" + Math.ceil(monthlyPayment).toLocaleString("en-IN") + "</strong> monthly for <strong>" + years + " years</strong> to achieve your goal of " + formatINR(targetAmount) + "!";
  document.getElementById("goal-tip").innerHTML = tipText;

  document.getElementById("goal-result").style.display = "block";
}

// ===== AI CHATBOT =====
var knowledgeBase = {
  "sip": "A Systematic Investment Plan (SIP) is like setting up an auto-debit from your bank account to invest a fixed amount every month. Instead of investing a large lump sum, you invest small regular amounts. This reduces risk and builds discipline! Example: Investing ₹5,000 monthly in a mutual fund.",
  
  "emergency": "An emergency fund is money saved for unexpected situations like job loss, medical emergencies, or urgent repairs. You should save 3-6 months of your living expenses. For example, if your monthly expenses are ₹30,000, keep ₹90,000 to ₹1,80,000 as emergency fund in a savings account or liquid fund.",
  
  "50-30-20": "The 50-30-20 rule is a simple budgeting framework: Spend 50% of your income on NEEDS (rent, food, utilities), 30% on WANTS (entertainment, hobbies), and save/invest 20%. This helps you control spending while building wealth. Adjust percentages based on your situation.",
  
  "mutual fund": "A Mutual Fund is a pool of money collected from many investors and managed by professionals. Your money is invested in stocks, bonds, or other securities. Benefits: diversification, professional management, and lower cost. Great for beginners! Start with SIPs in funds aligned with your risk appetite.",
  
  "stock": "A stock represents ownership in a company. When you buy shares, you partially own that business. Stock prices change daily based on demand and company performance. Stocks offer high growth potential but with higher risk. Suitable for long-term investors with 5+ years horizon.",
  
  "bond": "A bond is a loan given to a government or company. When you buy a bond, they promise to repay your money plus interest. Bonds are safer than stocks but offer lower returns. Good for conservative investors or those near retirement.",
  
  "return": "Investment returns are the profits you earn. If you invest ₹1,00,000 and it becomes ₹1,25,000, your return is ₹25,000 (25%). Returns come from dividends, interest, or increase in value. Higher returns usually mean higher risk.",
  
  "risk": "Investment risk is the chance of losing money. Stocks are riskier (high returns possible), bonds are safer (lower returns). Diversification (spreading money across different investments) reduces risk. Your risk appetite depends on age, goals, and income stability.",
  
  "tax": "Don't forget taxes on investment returns! In India, you pay tax-free returns on Equity Linked Savings Scheme (ELSS) after 3 years, and tax benefits on NPS. Consulting a CA (Chartered Accountant) helps optimize tax efficiently.",
  
  "saving": "Saving is keeping money aside without spending it. Put your savings in a high-interest savings account or liquid fund to earn interest while staying safe. Then invest part of savings for higher long-term growth. Both saving and investing are important!",
  
  "debt": "Debt is money you borrowed (loan, credit card). High debt is risky because it eats your income as EMI. Priority: Pay off high-interest debt (credit cards) first. Then save emergency fund. Then invest in low-interest debt like home loans.",
  
  "invest": "Investing means putting money into assets (stocks, bonds, property) expecting growth. Investment returns compound over time. Start early even with small amounts! The power of compound interest is your best friend. Time in market beats timing the market!"
};

function askQuestion(question) {
  addMessageToChat("user", question);
  document.getElementById("chat-input").value = "";
  
  var response = generateBotResponse(question);
  setTimeout(function() {
    addMessageToChat("bot", response);
  }, 500);
}

function sendMessage() {
  var input = document.getElementById("chat-input");
  var question = input.value.trim();
  
  if (question === "") return;
  
  askQuestion(question);
}

function addMessageToChat(sender, message) {
  var messagesDiv = document.getElementById("chat-messages");
  var msgHTML = '<div class="chat-msg ' + sender + '">';
  msgHTML += '<div class="chat-avatar">' + (sender === "user" ? "👤" : "🤖") + '</div>';
  msgHTML += '<div class="chat-bubble">' + message + '</div>';
  msgHTML += '</div>';
  
  messagesDiv.innerHTML += msgHTML;
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function generateBotResponse(userInput) {
  userInput = userInput.toLowerCase();
  
  // Check for keywords
  var keywords = Object.keys(knowledgeBase);
  for (var i = 0; i < keywords.length; i++) {
    if (userInput.includes(keywords[i])) {
      return knowledgeBase[keywords[i]];
    }
  }
  
  // If no direct match, try sentiment-based responses
  if (userInput.includes("how") || userInput.includes("what") || userInput.includes("can")) {
    if (userInput.includes("start") || userInput.includes("begin")) {
      return "Great! To start investing: 1) Build an emergency fund (3-6 months expenses) 2) Open a brokerage account 3) Start small SIPs in diversified mutual funds 4) Track and review quarterly. You got this! 💪";
    }
    if (userInput.includes("save") || userInput.includes("money")) {
      return "To save more money: 1) Track all expenses 2) Cut unnecessary spending 3) Use the 50-30-20 rule 4) Automate savings via SIP 5) Avoid impulse purchases. Small changes lead to big results!";
    }
    if (userInput.includes("rich") || userInput.includes("wealthy")) {
      return "Building wealth is a journey! 🚀 Key formula: Earn(increase income) + Save(reduce expenses) + Invest(grow money) + Compound over time = Wealth! Start early, be consistent, and avoid debt. You can do it!";
    }
  }
  
  return "That's a great question! While I don't have specific info on that topic, here's my advice: Invest in knowledge (read books), diversify your portfolio, and don't rush. Slow and steady wins the race! 🐢 Feel free to use our calculators to plan your financial goals.";
}
