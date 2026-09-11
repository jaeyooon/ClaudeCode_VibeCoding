const STORAGE_KEY = "diaries";

// localStorage에 저장된 일기 목록을 배열로 반환합니다.
function getSavedDiaries() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

// 일기 데이터(제목/내용/날짜)로 하나의 .diary-item 요소를 생성합니다.
function createDiaryItem({ title, content, date }) {
  const diaryItem = document.createElement("div");
  diaryItem.className = "diary-item";
  diaryItem.innerHTML = `
    <h3 class="diary-title"></h3>
    <textarea class="diary-content" readonly></textarea>
    <div class="diary-footer">
      <span class="diary-date"></span>
      <div class="diary-actions">
        <button type="button" class="btn btn-edit" onclick="handleEdit(this)">수정</button>
        <button type="button" class="btn btn-delete" onclick="handleDelete(this)">삭제</button>
      </div>
    </div>
  `;

  diaryItem.querySelector(".diary-title").textContent = title;
  diaryItem.querySelector(".diary-content").value = content;
  diaryItem.querySelector(".diary-date").textContent = date;

  return diaryItem;
}

// 페이지 로드 시: localStorage에 저장된 일기들을 최신순으로 목록 맨 위에 렌더링합니다.
function renderSavedDiaries() {
  const diaryList = document.querySelector(".diary-list");
  const diaries = getSavedDiaries();

  // 저장 시 배열 맨 앞(unshift)에 최신 항목이 오므로, 뒤에서부터 prepend하면
  // 최신 항목이 최종적으로 맨 위에 위치하게 됩니다.
  for (let i = diaries.length - 1; i >= 0; i--) {
    diaryList.prepend(createDiaryItem(diaries[i]));
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderSavedDiaries();
  sortDiaries("newest");
});

// .diary-date 텍스트("YYYY.MM.DD") 기준으로 일기 목록 순서를 정렬합니다.
function sortDiaries(order) {
  const diaryList = document.querySelector(".diary-list");
  const items = Array.from(diaryList.querySelectorAll(".diary-item"));

  items.sort((a, b) => {
    const dateA = a.querySelector(".diary-date").textContent.trim();
    const dateB = b.querySelector(".diary-date").textContent.trim();
    return order === "newest" ? dateB.localeCompare(dateA) : dateA.localeCompare(dateB);
  });

  items.forEach((item) => diaryList.appendChild(item));
}

// 최신순/오래된 순 버튼 중 클릭된 버튼만 active 스타일로 표시합니다.
function setActiveSortButton(button) {
  document.querySelectorAll(".sort-btn").forEach((btn) => btn.classList.remove("active"));
  button.classList.add("active");
}

// 최신순 버튼 클릭 시: 최근에 작성된 일기가 위로 오도록 정렬합니다.
function handleSortNewest(button) {
  sortDiaries("newest");
  setActiveSortButton(button);
}

// 오래된 순 버튼 클릭 시: 오래 전에 작성된 일기가 위로 오도록 정렬합니다.
function handleSortOldest(button) {
  sortDiaries("oldest");
  setActiveSortButton(button);
}

// 일기 작성 버튼 클릭 시: 새로운 일기를 추가하는 페이지로 이동합니다.
function handleAdd() {
  window.location.href = "write.html";
}

// 전체 삭제 버튼 클릭 시: 확인 후 모든 일기 목록을 삭제합니다.
function handleDeleteAll() {
  const diaryList = document.querySelector(".diary-list");
  if (diaryList.children.length === 0) {
    return;
  }

  const confirmed = confirm("모든 일기를 삭제하시겠습니까?");
  if (confirmed) {
    diaryList.innerHTML = "";
  }
}

// 수정 버튼 클릭 시: 일기 제목/내용을 입력 가능한 상태로 전환하고,
// 다시 누르면(저장) 입력된 값으로 반영합니다.
function handleEdit(button) {
  const diaryItem = button.closest(".diary-item");
  const titleEl = diaryItem.querySelector(".diary-title");
  const contentEl = diaryItem.querySelector(".diary-content"); // 항상 textarea

  const isEditing = button.dataset.editing === "true";

  if (!isEditing) {
    // 보기 모드 -> 수정 모드
    const titleInput = document.createElement("input");
    titleInput.type = "text";
    titleInput.className = "diary-title-input";
    titleInput.value = titleEl.textContent.trim();
    titleEl.replaceWith(titleInput);

    contentEl.classList.add("diary-content-input");
    contentEl.removeAttribute("readonly");
    contentEl.focus();

    button.textContent = "저장";
    button.dataset.editing = "true";
  } else {
    // 수정 모드 -> 보기 모드 (저장)
    const titleInput = diaryItem.querySelector(".diary-title-input");

    const newTitleEl = document.createElement("h3");
    newTitleEl.className = "diary-title";
    newTitleEl.textContent = titleInput.value.trim();
    titleInput.replaceWith(newTitleEl);

    contentEl.value = contentEl.value.trim();
    contentEl.classList.remove("diary-content-input");
    contentEl.setAttribute("readonly", "");

    button.textContent = "수정";
    button.dataset.editing = "false";
  }
}

// 삭제 버튼 클릭 시: 확인 후 해당 일기 항목을 목록에서 제거합니다.
function handleDelete(button) {
  const diaryItem = button.closest(".diary-item");
  const confirmed = confirm("이 일기를 삭제하시겠습니까?");
  if (confirmed) {
    diaryItem.remove();
  }
}
