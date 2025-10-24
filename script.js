const STORAGE_KEY = "notes_app_v2";
let notes = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

const grid = document.getElementById("grid");
const newBtn = document.getElementById("newBtn");
const editor = document.getElementById("editor");
const noteTitle = document.getElementById("noteTitle");
const noteBody = document.getElementById("noteBody");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");
const search = document.getElementById("search");
const clearAll = document.getElementById("clearAll");
const exportBtn = document.getElementById("exportBtn");
const themeToggle = document.getElementById("themeToggle");

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
function now() {
  return new Date().toLocaleString();
}
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function render(filter = "") {
  grid.innerHTML = "";
  const filtered = notes.filter((n) =>
    (n.title + n.body).toLowerCase().includes(filter.toLowerCase())
  );
  if (filtered.length === 0) {
    grid.innerHTML =
      '<p style="opacity:0.6;text-align:center">No notes found.</p>';
    return;
  }
  filtered.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  filtered.forEach((n) => {
    const el = document.createElement("div");
    el.className = "note";
    el.innerHTML = `
      <div>
        <h3>${n.title || "Untitled"}</h3>
        <p>${n.body.slice(0, 100)}${n.body.length > 100 ? "..." : ""}</p>
      </div>
      <div class="meta">
        <span>${n.updatedAt}</span>
        <div class="actions">
          <button class="ghost" onclick="editNote('${n.id}')">Edit</button>
          <button class="danger" onclick="deleteNote('${n.id}')">Del</button>
        </div>
      </div>
    `;
    grid.appendChild(el);
  });
}

function addNote() {
  editor.style.display = "block";
  noteTitle.value = "";
  noteBody.value = "";
}
function cancelEdit() {
  editor.style.display = "none";
}
function saveNote() {
  const t = noteTitle.value.trim(),
    b = noteBody.value.trim();
  if (!t && !b) return alert("Enter note content!");
  notes.push({ id: uid(), title: t, body: b, updatedAt: now() });
  save();
  render();
  cancelEdit();
}
function editNote(id) {
  const n = notes.find((x) => x.id === id);
  if (!n) return;
  noteTitle.value = n.title;
  noteBody.value = n.body;
  editor.style.display = "block";
  saveBtn.onclick = () => {
    n.title = noteTitle.value.trim();
    n.body = noteBody.value.trim();
    n.updatedAt = now();
    save();
    render();
    cancelEdit();
    saveBtn.onclick = saveNote;
  };
}
function deleteNote(id) {
  if (confirm("Delete this note?")) {
    notes = notes.filter((n) => n.id !== id);
    save();
    render();
  }
}

newBtn.onclick = addNote;
cancelBtn.onclick = cancelEdit;
saveBtn.onclick = saveNote;
clearAll.onclick = () => {
  if (confirm("Delete all?")) {
    notes = [];
    save();
    render();
  }
};
search.oninput = (e) => render(e.target.value);
exportBtn.onclick = () => {
  const blob = new Blob([JSON.stringify(notes, null, 2)], {
    type: "application/json",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "notes.json";
  a.click();
};

render();

// 🌙 Theme Toggle
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  themeToggle.textContent = "☀️";
}
themeToggle.onclick = () => {
  document.body.classList.toggle("dark");
  const dark = document.body.classList.contains("dark");
  themeToggle.textContent = dark ? "☀️" : "🌙";
  localStorage.setItem("theme", dark ? "dark" : "light");
};
