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

  // show no-points options when points is 0
  const noPoints = document.getElementById("noPointsOptions");
  if (noPoints) {
    noPoints.style.display = points <= 0 ? "block" : "none";
  }
}

// ============ SLIDER (auto + manual) ============
(function initSlider() {
  const slider = document.getElementById("slider");
  const prevBtn = document.getElementById("prevSlide");
  const nextBtn = document.getElementById("nextSlide");
  const slides = slider ? slider.querySelectorAll(".slide") : [];
  if (!slider || slides.length === 0) return;

  let current = 0;
  let autoInterval = null;
  const AUTO_DELAY = 5000; // 5s

  function goTo(index) {
    current = (index + slides.length) % slides.length;
    slider.style.transform = `translateX(-${current * 100}%)`;
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  nextBtn && nextBtn.addEventListener("click", () => {
    next();
    restartAuto();
  });
  prevBtn && prevBtn.addEventListener("click", () => {
    prev();
    restartAuto();
  });

  function startAuto() {
    if (autoInterval) clearInterval(autoInterval);
    autoInterval = setInterval(next, AUTO_DELAY);
  }
  function stopAuto() {
    if (autoInterval) clearInterval(autoInterval);
    autoInterval = null;
  }
  function restartAuto() {
    stopAuto();
    startAuto();
  }

  // pause on hover (desktop)
  slider.addEventListener("mouseenter", stopAuto);
  slider.addEventListener("mouseleave", startAuto);

  // init
  goTo(0);
  startAuto();

  // make slider responsive on resize (keeps visual consistent)
  window.addEventListener("resize", () => goTo(current));
})();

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
    li.textContent = item.text;
    li.className = item.win ? "win-log slide-in" : "lose-log slide-in";
    historyList.appendChild(li);
  });
}

highBtn.addEventListener("click", () => {
  choice = "high";
  guessArea.style.display = "block";
  message.className = "notice";
  message.textContent = "You picked HIGH. Enter a number (6–10) and press GUESS.";
});

lowBtn.addEventListener("click", () => {
  choice = "low";
  guessArea.style.display = "block";
  message.className = "notice";
  message.textContent = "You picked LOW. Enter a number (1–5) and press GUESS.";
});

guessBtn.addEventListener("click", () => {
  if (!choice) {
    message.className = "notice";
    message.textContent = "Please choose HIGH or LOW first.";
    return;
  }

  const guess = parseInt(guessInput.value, 10);
  if (isNaN(guess) || guess < 1 || guess > 10) {
    message.className = "lose";
    message.textContent = "Enter a valid number between 1 and 10.";
    return;
  }

  // enforce zone-based guesses
  if (choice === "high" && (guess < 6 || guess > 10)) {
    message.className = "notice";
    message.textContent = "Since you picked HIGH, choose a number between 6 and 10.";
    return;
  }
  if (choice === "low" && (guess < 1 || guess > 5)) {
    message.className = "notice";
    message.textContent = "Since you picked LOW, choose a number between 1 and 5.";
    return;
  }

  const randomNum = Math.floor(Math.random() * 10) + 1;

  // win = exact number match within correct zone
  const win = guess === randomNum;

  if (win) {
    points += 10;
    streak++;

    // Jackpot when reaching 2 consecutive wins
    if (streak > 0 && streak % 2 === 0) {
      tokens++;
      message.className = "win splash";
      message.textContent = `🎯 JACKPOT! 2 Wins in a row! (${randomNum}) +10 Chingo +1 Token`;
    } else {
      message.className = "win splash";
      message.textContent = `🎉 Exact Match! You guessed ${guess} correctly. +10 Chingo.`;
    }
  } else {
    streak = 0;
    message.className = "lose shake";
    message.textContent = `❌ Missed! Random number was ${randomNum}. Try again.`;
  }

  saveHistory({
    text: `Choice:${choice.toUpperCase()} Guess:${guess} Num:${randomNum} → ${win ? "Win" : "Lose"}${streak % 2 === 0 && win ? " (Jackpot)" : ""}`,
    win: win,
  });

  renderHistory();
  updateStats();
  replayBtn.style.display = "block";
});

replayBtn.addEventListener("click", () => {
  message.textContent = "";
  message.className = "";
  guessInput.value = "";
  guessArea.style.display = "none";
  replayBtn.style.display = "none";
  choice = null;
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
      // mining already completed in past — remove saved timestamp
      localStorage.removeItem("miningStartTime");
    }
  }

  startBtn.addEventListener("click", () => {
    if (miningActive) return;
    miningStartTime = new Date();
    localStorage.setItem("miningStartTime", miningStartTime.toString());
    miningActive = true;
    statusEl.textContent = "⛏️ Mining started!";
    startBtn.disabled = true;
    updateMiningStatus();
  });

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
        // *** IMPORTANT: update the same points variable used across the app ***
        points += miningReward;
        updateStats();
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
