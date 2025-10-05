 
// Grab elements
const highBtn = document.getElementById("highBtn");
const lowBtn = document.getElementById("lowBtn");
const guessBtn = document.getElementById("guessBtn");
const guessInput = document.getElementById("guessInput");
const message = document.getElementById("message");
const replayBtn = document.getElementById("replayBtn");
const guessArea = document.getElementById("guessArea");
const historyList = document.getElementById("historyList"); // ✅ fixed id mismatch

// Utility function to set message with style
function setMessage(text, type) {
  message.textContent = text;
  message.className = ""; // reset
  message.classList.add(type); // add "win", "lose", "notice"

  // Add animation depending on outcome
if (type === "win") {
  message.classList.add("splash");
} else if (type === "lose") {
  message.classList.add("shake");
}

// Remove animation class after it finishes (so it can replay next time)
message.addEventListener("animationend", () => {
  message.classList.remove("splash", "shake");
}, {once: true}); 
}


// Store player choice
let playerChoice = null;
let history = [];

// --- Step 1: Handle choice buttons ---
highBtn.addEventListener("click", () => {
  playerChoice = "high";
  setMessage("You picked HIGH (16 - 30). Enter your guess!", "notice");
  guessArea.style.display = "block";
});

lowBtn.addEventListener("click", () => {
  playerChoice = "low";
  setMessage("You picked LOW (1 - 15). Enter your guess!", "notice");
  guessArea.style.display = "block";
});

// --- Step 2: Handle guess ---
guessBtn.addEventListener("click", () => {
  if (!playerChoice) {
    setMessage("Pick HIGH or LOW first!", "notice");
    return;
  }

  const userNumber = parseInt(guessInput.value);

  // Validate input according to choice
  if (playerChoice === "low" && (isNaN(userNumber) || userNumber < 1 || userNumber > 15)) {
    setMessage("For LOW, enter a number between 1 and 15.", "notice");
    return;
  }

  if (playerChoice === "high" && (isNaN(userNumber) || userNumber < 16 || userNumber > 30)) {
    setMessage("For HIGH, enter a number between 16 and 30.", "notice");
    return;
  }

  // Generate random number based on choice
  let randomNum;
  if (playerChoice === "low") {
    randomNum = Math.floor(Math.random() * 15) + 1; // 1-15
  } else {
    randomNum = Math.floor(Math.random() * 15) + 16; // 16-30
  }

  // Compare user's guess with random pick
  if (userNumber === randomNum) {
    setMessage(`🎉 Correct! The number was ${randomNum}`, "win");
    updateHistory(`✅ Win with ${userNumber}`, true);
  } else {
    setMessage(`❌ Wrong! The number was ${randomNum}`, "lose");
    updateHistory(`❌ Loss with ${userNumber} (Random: ${randomNum})`, false);
  }

  // Show replay button
  replayBtn.style.display = "inline-block";
});

// --- Step 3: Replay function ---
replayBtn.addEventListener("click", () => {
  playerChoice = null;
  guessInput.value = "";
  message.textContent = "";
  replayBtn.style.display = "none";
  guessArea.style.display = "none"; // ✅ hide until next choice
});

function updateHistory(result, isWin) {
  // push new item object and keep last 10
  history.unshift({ text: result, win: isWin });
  if (history.length > 10) history.pop();

  // clear existing list and recreate items so we can animate the newest
  const historyList = document.getElementById("historyList");
  historyList.innerHTML = "";

  history.forEach((item, idx) => {
    const li = document.createElement("li");
    li.classList.add(item.win ? "win-log" : "lose-log");
    li.textContent = item.text;

    // animate only the newest (idx === 0)
    if (idx === 0) {
      li.classList.add("slide-in");
      // remove class after animation so it can be re-used next time
      li.addEventListener("animationend", () => li.classList.remove("slide-in"), { once: true });
    }

    historyList.appendChild(li);
  });
}

