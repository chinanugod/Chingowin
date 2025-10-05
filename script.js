// --- Game Elements ---
const highBtn = document.getElementById("highBtn");
const lowBtn = document.getElementById("lowBtn");
const guessBtn = document.getElementById("guessBtn");
const guessInput = document.getElementById("guessInput");
const message = document.getElementById("message");
const replayBtn = document.getElementById("replayBtn");
const guessArea = document.getElementById("guessArea");
const historyList = document.getElementById("historyList");

// --- Auto Slider Logic ---
let slideIndex = 0;
const slides = document.querySelectorAll(".slide");
const slider = document.getElementById("slider");
const totalSlides = slides.length;
const prevSlide = document.getElementById("prevSlide");
const nextSlide = document.getElementById("nextSlide");

function showSlide(index) {
  if (index < 0) slideIndex = totalSlides - 1;
  else if (index >= totalSlides) slideIndex = 0;
  else slideIndex = index;

  slider.style.transform = `translateX(-${slideIndex * 100}%)`;
}

// Auto-slide every 5 seconds
setInterval(() => showSlide(slideIndex + 1), 5000);

// Manual controls
prevSlide.addEventListener("click", () => showSlide(slideIndex - 1));
nextSlide.addEventListener("click", () => showSlide(slideIndex + 1));


// NEW: Stats & Challenge elements
const pointsEl = document.getElementById("points");
const streakEl = document.getElementById("streak");
const challengeBox = document.getElementById("challengeMode");
const challengeBtn = document.getElementById("challengeBtn");

// Handle Replay at 0 options
const noPointsOptions = document.getElementById("noPointsOptions");
const shareBtn = document.getElementById("shareBtn");
const referBtn = document.getElementById("referBtn");
const taskBtn = document.getElementById("taskBtn");

// --- Player Data ---
let playerChoice = null;
let history = [];
let points = 150; // starting balance
let streak = 0;
let tokens = 0; // Challenge Tokens

// --- Utility: Set message with animations ---
function setMessage(text, type) {
  message.textContent = text;
  message.className = "";
  message.classList.add(type);

  if (type === "win") {
    message.classList.add("splash");
  } else if (type === "lose") {
    message.classList.add("shake");
  }

  message.addEventListener(
    "animationend",
    () => {
      message.classList.remove("splash", "shake");
    },
    { once: true }
  );
}

// --- Update Stats UI ---
function updateStats() {
  pointsEl.textContent = points;
  streakEl.textContent = streak;

  // update tokens
  document.getElementById("tokens").textContent = tokens;

  // show challenge section if tokens available
  challengeBox.style.display = tokens > 0 ? "block" : "none";
}

// --- Handle Choice ---
highBtn.addEventListener("click", () => {
  playerChoice = "high";
  setMessage("You picked HIGH (11 - 20). Enter your guess!", "notice");
  guessArea.style.display = "block";
});

lowBtn.addEventListener("click", () => {
  playerChoice = "low";
  setMessage("You picked LOW (1 - 10). Enter your guess!", "notice");
  guessArea.style.display = "block";
});

// --- Handle Guess ---
guessBtn.addEventListener("click", () => {
  if (!playerChoice) {
    setMessage("Pick HIGH or LOW first!", "notice");
    return;
  }

    // Block play at 0 balance
  if (points <= 0) {
    setMessage("💰 You have 0 points. Replay to try again!", "lose");
    handleZeroPoints();
    guessArea.style.display = "none";
    replayBtn.style.display = "inline-block"; // ✅ make replay visible
    return;
  }

  const userNumber = parseInt(guessInput.value);

  // Input validation
  if (
    playerChoice === "low" &&
    (isNaN(userNumber) || userNumber < 1 || userNumber > 10)
  ) {
    setMessage("For LOW, enter a number between 1 and 15.", "notice");
    return;
  }
  if (
    playerChoice === "high" &&
    (isNaN(userNumber) || userNumber < 11 || userNumber > 20)
  ) {
    setMessage("For HIGH, enter a number between 16 and 30.", "notice");
    return;
  }

  // Generate random
  let randomNum =
    playerChoice === "low"
      ? Math.floor(Math.random() * 10) + 1
      : Math.floor(Math.random() * 10) + 11;

  // Compare guess
  if (userNumber === randomNum) {
    setMessage(`🎉 Correct! The number was ${randomNum}`, "win");
    updateHistory(`✅ Win with ${userNumber}`, true);

    points += 10; // reward
    streak += 1;

    // reward a token at streak 2
    if (streak === 2) {
      tokens += 1;
      setMessage("🔥 You unlocked a Challenge Token!", "win");
    }
  } else {
    setMessage(`❌ Wrong! The number was ${randomNum}`, "lose");
    updateHistory(`❌ Loss with ${userNumber} (Random: ${randomNum})`, false);

    // Deduct points but lighter penalty
    points -= 3;
    if (points < 0) points = 0;

    streak = 0; // reset streak
  }

  updateStats();
  replayBtn.style.display = "inline-block";
});

// --- Replay ---
replayBtn.addEventListener("click", () => {
  playerChoice = null;
  guessInput.value = "";
  message.textContent = "";
  replayBtn.style.display = "none";
  guessArea.style.display = "none";
});

// Example placeholder actions
shareBtn.addEventListener("click", () => {
  alert("Shared! You earned +10 point.");
  points += 10;
  updateStats();
  noPointsOptions.style.display = "none";
});

referBtn.addEventListener("click", () => {
  alert("Referral recorded! You earned +30 points.");
  points += 30;
  updateStats();
  noPointsOptions.style.display = "none";
});

taskBtn.addEventListener("click", () => {
  alert("Task complete! You earned +20 points.");
  points += 20;
  updateStats();
  noPointsOptions.style.display = "none";
});

// Show options when points reach 0
function handleZeroPoints() {
  replayBtn.style.display = "none";
  noPointsOptions.style.display = "block";
}

// --- History ---
function updateHistory(result, isWin) {
  history.unshift({ text: result, win: isWin });
  if (history.length > 10) history.pop();

  historyList.innerHTML = "";
  history.forEach((item, idx) => {
    const li = document.createElement("li");
    li.classList.add(item.win ? "win-log" : "lose-log");
    li.textContent = item.text;

    if (idx === 0) {
      li.classList.add("slide-in");
      li.addEventListener(
        "animationend",
        () => li.classList.remove("slide-in"),
        { once: true }
      );
    }
    historyList.appendChild(li);
  });
}

// --- Challenge Button ---
challengeBtn.addEventListener("click", () => {
  if (tokens <= 0) {
    setMessage("❌ You don’t have a Challenge Token!", "notice");
    return;
  }

  tokens -= 1; // use up a token
  setMessage(
    "🔥 Challenge Mode activated! (Next update will define gameplay)",
    "notice"
  );
  updateStats();
});

// --- Init ---
updateStats();

// === Daily Check-in System ===

// Data setup
let lastCheckIn = localStorage.getItem("lastCheckInDate");
let checkInStreak = parseInt(localStorage.getItem("checkInStreak")) || 0;

const checkInBtn = document.getElementById("checkInBtn");
const checkBadge = document.getElementById("checkBadge");

// Update check-in badge (shows 🔴 if check-in available)
function updateCheckInBadge() {
  const today = new Date().toDateString();
  if (lastCheckIn !== today) {
    checkBadge.textContent = "!";
    checkBadge.style.display = "inline";
  } else {
    checkBadge.style.display = "none";
  }
}
updateCheckInBadge();

// Handle daily check-in
checkInBtn.addEventListener("click", () => {
  const today = new Date().toDateString();

  if (lastCheckIn === today) {
    setMessage("✅ You already checked in today!", "notice");
    return;
  }

  // New day check-in
  checkInStreak += 1;
  if (checkInStreak > 7) checkInStreak = 7;

  // Calculate reward: starts at 100, +50 per streak day, max 400
  const reward = 100 + (checkInStreak - 1) * 50;
  points += reward;

  // Store progress
  lastCheckIn = today;
  localStorage.setItem("lastCheckInDate", lastCheckIn);
  localStorage.setItem("checkInStreak", checkInStreak);

  setMessage(`🎁 Daily Check-in! +${reward} ${coinName}`, "win");
  updateStats();
  updateCheckInBadge();
});
