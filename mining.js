// ============ CHINGO MINING SYSTEM ============
const startBtn = document.getElementById("startMiningBtn");
const statusEl = document.getElementById("miningStatus");
const timerEl = document.getElementById("miningTimer");

let miningActive = false;
let miningStartTime = null;
const miningDuration = 24 * 60 * 60 * 1000; // 24 hours
const miningReward = 240; // +240 Chingo per day (10/hr)

// Dummy placeholder if not defined elsewhere
if (typeof points === "undefined") var points = 0;
if (typeof updateStats === "undefined") {
  function updateStats() {
    console.log(`💰 Total Chingo: ${points}`);
  }
}

// Restore previous mining session if still active
if (localStorage.getItem("miningStartTime")) {
  miningStartTime = new Date(localStorage.getItem("miningStartTime"));
  miningActive = true;
  statusEl.textContent = "⛏️ Mining in progress...";
  startBtn.disabled = true;
  updateMiningStatus();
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

function updateMiningStatus() {
  if (!miningActive) return;

  const interval = setInterval(() => {
    const now = new Date();
    const elapsed = now - miningStartTime;
    const remaining = miningDuration - elapsed;

    if (remaining <= 0) {
      clearInterval(interval);
      miningActive = false;
      localStorage.removeItem("miningStartTime");
      statusEl.textContent = `✅ Mining complete! +${miningReward} Chingo earned!`;
      points += miningReward;
      updateStats();
      startBtn.disabled = false;
      timerEl.textContent = "00:00:00";
      return;
    }

    const hours = Math.floor((remaining / 1000 / 60 / 60) % 24);
    const minutes = Math.floor((remaining / 1000 / 60) % 60);
    const seconds = Math.floor((remaining / 1000) % 60);
    timerEl.textContent = `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }, 1000);
}
