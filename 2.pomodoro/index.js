const STORAGE_KEY = "pomodoro:minutes";
const MIN_MINUTES = 1;
const MAX_MINUTES = 60;
const DEFAULT_MINUTES = 25;

const timeEl = document.getElementById("time");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const resetBtn = document.getElementById("resetBtn");

// 설정 페이지에서 저장한 시간을 읽어온다. 없거나 범위를 벗어나면 기본값 사용.
function getConfiguredMinutes() {
  const minutes = Number(localStorage.getItem(STORAGE_KEY));
  if (minutes >= MIN_MINUTES && minutes <= MAX_MINUTES) return minutes;
  return DEFAULT_MINUTES;
}

let remainingSeconds = getConfiguredMinutes() * 60;
let intervalId = null;

function render() {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  timeEl.textContent = `${mm}:${ss}`;
}

function startTimer() {
  if (intervalId !== null) return;

  intervalId = setInterval(() => {
    if (remainingSeconds <= 0) {
      stopTimer();
      return;
    }
    remainingSeconds -= 1;
    render();
  }, 1000);
}

function stopTimer() {
  clearInterval(intervalId);
  intervalId = null;
}

function resetTimer() {
  stopTimer();
  remainingSeconds = getConfiguredMinutes() * 60;
  render();
}

// 다른 탭의 설정 페이지에서 시간이 바뀌면 즉시 반영한다 (타이머가 멈춰 있을 때만).
window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY) return;
  if (intervalId !== null) return;
  remainingSeconds = getConfiguredMinutes() * 60;
  render();
});

startBtn.onclick = startTimer;
stopBtn.onclick = stopTimer;
resetBtn.onclick = resetTimer;

render();
