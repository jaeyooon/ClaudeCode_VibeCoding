const STORAGE_KEY = "pomodoro:minutes";
const MIN_MINUTES = 1;
const MAX_MINUTES = 60;
const DEFAULT_MINUTES = 25;

const minutesInput = document.getElementById("minutesInput");
const submitBtn = document.getElementById("submitBtn");

// 저장된 값이 있으면 input 에 채워 넣는다.
const savedMinutes = Number(localStorage.getItem(STORAGE_KEY));
if (savedMinutes >= MIN_MINUTES && savedMinutes <= MAX_MINUTES) {
  minutesInput.value = savedMinutes;
}

function getValidMinutes() {
  if (minutesInput.value.trim() === "") return null;

  const minutes = Number(minutesInput.value);
  if (!Number.isInteger(minutes)) return null;
  if (minutes < MIN_MINUTES || minutes > MAX_MINUTES) return null;

  return minutes;
}

function updateSubmitState() {
  submitBtn.disabled = getValidMinutes() === null;
}

minutesInput.oninput = updateSubmitState;

submitBtn.onclick = () => {
  const minutes = getValidMinutes();
  if (minutes === null) return;

  localStorage.setItem(STORAGE_KEY, String(minutes));
  window.location.href = "index.html";
};

updateSubmitState();
