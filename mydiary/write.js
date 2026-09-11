const STORAGE_KEY = "diaries";

// 오늘 날짜를 "YYYY.MM.DD" 형식 문자열로 반환합니다.
function getTodayString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
}

// <input type="date"> 값("YYYY-MM-DD")을 "YYYY.MM.DD" 형식으로 변환합니다.
function formatDateInputValue(value) {
  return value.replaceAll("-", ".");
}

// localStorage에 저장된 일기 목록을 배열로 반환합니다.
function getSavedDiaries() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

// 저장 버튼 클릭 시: 입력된 날짜/제목/내용을 새 일기로 localStorage에 저장하고
// 메인 페이지로 돌아갑니다.
function handleSave() {
  const dateInput = document.getElementById("write-date");
  const titleInput = document.getElementById("write-title");
  const contentInput = document.getElementById("write-content");

  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  if (title === "" || content === "") {
    alert("제목과 내용을 모두 입력해주세요.");
    return;
  }

  const date = dateInput.value ? formatDateInputValue(dateInput.value) : getTodayString();

  const diaries = getSavedDiaries();
  diaries.unshift({ title, content, date });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(diaries));

  window.location.href = "index.html";
}

// 취소 버튼 클릭 시: 작성을 중단하고 메인 페이지로 돌아갑니다.
function handleCancel() {
  window.location.href = "index.html";
}
