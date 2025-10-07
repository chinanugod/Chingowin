// ============ CORE GAME VARIABLES ============
let points = parseInt(localStorage.getItem("chingowin_points")) || 0;
let streak = parseInt(localStorage.getItem("chingowin_streak")) || 0;
let tokens = parseInt(localStorage.getItem("chingowin_tokens")) || 0;

const pointsEl = document.getElementById("points");
const streakEl = document.getElementById("streak");
const challengeBox = document.getElementById("challengeMode");

// ============ UI UPDATE ============
function updateStats() {
  pointsEl.textContent = points;
  streakEl.textContent = streak;
  document.getElementById("challengeTokens").textContent = tokens;
  challengeBox.style.display = tokens > 0 ? "block" : "none";

  localStorage.setItem("chingowin_points", points);
  localStorage.setItem("chingowin_streak", streak);
  localStorage.setItem("chingowin_tokens", tokens);
}

// ============ GUESS GAME ============
const message = document.getElementById("message");
const highBtn = document.getElementById("highBtn");
const lowBtn = document.getElementById("lowBtn");
const guessArea = document.getElementById("guessArea");
const guessInput = document.getElementById("guessInput");
const guessBtn = document.getElementById("guessBtn");
const replayBtn = document.getElementById("replayBtn");
const historyList = document.getElementById("historyList");

let choice = null;
let history = JSON.parse(localStorage.getItem("chingowin_history")) || [];

function saveHistory(result) {
  history.unshift(result);
  if (history.length > 10) history.pop();
  localStorage.setItem("chingowin_history", JSON.stringify(history));
}

function renderHistory() {
  historyList.innerHTML = "";
  history.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    historyList.appendChild(li);
  });
}

highBtn.addEventListener("click", () => {
  choice = "high";
  guessArea.style.display = "block";
});
lowBtn.addEventListener("click", () => {
  choice = "low";
  guessArea.style.display = "block";
});

guessBtn.addEventListener("click", () => {
  const guess = parseInt(guessInput.value);
  if (isNaN(guess) || guess < 0 || guess > 30) {
    message.textContent = "Enter a valid number between 0 and 30.";
    return;
  }

  const randomNum = Math.floor(Math.random() * 31);
  const isHigh = randomNum >= 15;
  const playerWon =
    (choice === "high" && isHigh && guess >= 15) ||
    (choice === "low" && !isHigh && guess < 15);

  if (playerWon) {
    points += 10;
    streak++;
    if (streak % 3 === 0) tokens++;
    message.textContent = `🎉 You won! Number was ${randomNum}.`;
  } else {
    streak = 0;
    message.textContent = `❌ You lost! Number was ${randomNum}.`;
  }

  saveHistory(`Guess: ${guess}, Num: ${randomNum} → ${playerWon ? "Win" : "Lose"}`);
  renderHistory();
  updateStats();
  replayBtn.style.display = "block";
});

replayBtn.addEventListener("click", () => {
  message.textContent = "";
  guessInput.value = "";
  guessArea.style.display = "none";
  replayBtn.style.display = "none";
});

renderHistory();
updateStats();

// ============ CHECK-IN & TASKS ============
document.getElementById("checkInBtn").addEventListener("click", () => {
  points += 5;
  message.textContent = "✅ Daily check-in complete! +5 Chingo";
  updateStats();
});
document.getElementById("taskBtn").addEventListener("click", () => {
  points += 10;
  message.textContent = "🎯 Task completed! +10 Chingo";
  updateStats();
});

const taskOptionBtn = document.getElementById("taskOptionBtn");
if (taskOptionBtn) {
  taskOptionBtn.addEventListener("click", () => {
    points += 10;
    message.textContent = "🎯 Task completed! +10 Chingo";
    updateStats();
  });
}

// ============ CHINGO MINING SYSTEM ============
(() => {
  const startBtn = document.getElementById("startMiningBtn");
  const statusEl = document.getElementById("miningStatus");
  const timerEl = document.getElementById("miningTimer");

  let miningActive = false;
  let miningStartTime = null;
  const miningDuration = 24 * 60 * 60 * 1000; // 24 hours
  const miningReward = 240;
  let miningInterval = null;

  // Dummy fallbacks (if not defined globally)
  if (typeof window.points === "undefined") {
    window.points = 0;
  }
  if (typeof window.updateStats === "undefined") {
    window.updateStats = function () {
      console.log(`💰 Total Chingo: ${window.points}`);
    };
  }

  // --- Resume or initialize mining ---
  const savedStartTime = localStorage.getItem("miningStartTime");
  if (savedStartTime) {
    const elapsed = Date.now() - new Date(savedStartTime);
    if (elapsed < miningDuration) {
      miningActive = true;
      miningStartTime = new Date(savedStartTime);
      statusEl.textContent = "⛏️ Mining in progress...";
      startBtn.disabled = true;
      updateMiningStatus();
    } else {
      localStorage.removeItem("miningStartTime");
    }
  }

  startBtn.addEventListener("click", () => {
    if (miningActive) return;
    miningStartTime = new Date();
    localStorage.setItem("miningStartTime", miningStartTime);
    miningActive = true;
    statusEl.textContent = "⛏️ Mining started!";
    startBtn.disabled = true;
    updateMiningStatus();
  });

  // --- Persistent visual timer with smooth resume ---
  function updateMiningStatus() {
    if (!miningActive) return;

    if (miningInterval) clearInterval(miningInterval); // prevent duplicates
    miningInterval = setInterval(() => {
      const now = Date.now();
      const elapsed = now - miningStartTime;
      const remaining = miningDuration - elapsed;

      if (remaining <= 0) {
        clearInterval(miningInterval);
        miningActive = false;
        localStorage.removeItem("miningStartTime");
        statusEl.textContent = `✅ Mining complete! +${miningReward} Chingo earned!`;
        window.points += miningReward;
        window.updateStats();
        startBtn.disabled = false;
        timerEl.textContent = "00:00:00";
        return;
      }

      const hrs = Math.floor(remaining / 1000 / 60 / 60);
      const mins = Math.floor((remaining / 1000 / 60) % 60);
      const secs = Math.floor((remaining / 1000) % 60);
      timerEl.textContent = `${hrs.toString().padStart(2, "0")}:${mins
        .toString()
        .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }, 1000);
  }

  // --- Visibility persistence: resumes instantly on tab switch ---
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && miningActive) {
      updateMiningStatus(); // refresh display immediately
    }
  });
})();
