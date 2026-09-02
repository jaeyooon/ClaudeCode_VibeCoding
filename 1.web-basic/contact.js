function addContact() {
  var nameInput = document.getElementById("nameInput");
  var phoneInput = document.getElementById("phoneInput");
  var name = nameInput.value.trim();
  var phone = phoneInput.value.trim();

  if (name === "" || phone === "") {
    alert("이름과 전화번호를 모두 입력해주세요");
    return;
  }

  var card = document.createElement("div");
  card.className = "card";

  var nameEl = document.createElement("p");
  nameEl.className = "name";
  nameEl.textContent = name;

  var phoneEl = document.createElement("p");
  phoneEl.textContent = phone;

  var deleteBtn = document.createElement("button");
  deleteBtn.className = "delete";
  deleteBtn.textContent = "삭제";
  deleteBtn.onclick = function () {
    deleteContact(deleteBtn);
  };

  card.appendChild(nameEl);
  card.appendChild(phoneEl);
  card.appendChild(deleteBtn);

  document.getElementById("list").appendChild(card);

  nameInput.value = "";
  phoneInput.value = "";
}

function deleteContact(button) {
  button.parentElement.remove();
}
