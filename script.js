// =============Date & Time shower=================================
function timeShower() {
  const now = new Date();
  document.getElementById("clock").innerText = now.toLocaleString();
}
timeShower();
setInterval(timeShower, 1000);
// ==========toggle===========================
const toggleBtn = document.getElementById("themeToggle");
const body = document.body;
const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
  body.classList.add("dark-mode");
  toggleBtn.textContent = "☀️ Light Mode";
} else {
  toggleBtn.textContent = "🌙 Dark Mode";
}

toggleBtn.addEventListener("click", () => {
  const isDark = body.classList.toggle("dark-mode");

  toggleBtn.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";

  localStorage.setItem("theme", isDark ? "dark" : "light");
});

// ============Daily Tasks adder===========================================

document.getElementById("addBtn").addEventListener("click", addTask);

const taskInput = document.getElementById("task");
const timeline = document.getElementById("timeline");
taskInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    addTask();
  }
});
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

renderTasks();

function renderTasks() {
  timeline.innerHTML = "";

  if (tasks.length === 0) {
    timeline.innerHTML = `<p class="PastDaysTasks">No tasks added for today.</p>`;
    return;
  }

  tasks.forEach((task, index) => {
    displayTask(task, index);
  });
}

function addTask() {
  let taskText = taskInput.value.trim();
  if (taskText === "") return;

  let task = {
    text: taskText,
    time: new Date().toLocaleTimeString(),
    completed: false,
  };

  tasks.push(task);
  localStorage.setItem("tasks", JSON.stringify(tasks));

  renderTasks();
  taskInput.value = "";
}

function displayTask(task, index) {
  const newTask = document.createElement("div");
  const statusBtn = document.createElement("button");
  const delBtn = document.createElement("button");

  newTask.classList.add("entry");

  const text = document.createElement("span");

  text.textContent = `${task.text} - ${task.time}`;

  if (task.completed) {
    text.style.textDecoration = "line-through";
    text.style.color = "green";
  }

  statusBtn.textContent = task.completed ? "  Done  " : "Pending...";

  delBtn.textContent = "Delete";

  statusBtn.addEventListener("click", () => {
    task.completed = !task.completed;

    localStorage.setItem("tasks", JSON.stringify(tasks));

    renderTasks();
  });

  delBtn.addEventListener("click", () => {
    tasks.splice(index, 1);

    localStorage.setItem("tasks", JSON.stringify(tasks));

    renderTasks();
  });

  newTask.appendChild(text);
  newTask.appendChild(statusBtn);
  newTask.appendChild(delBtn);

  timeline.appendChild(newTask);
}

const modal = document.getElementById("historyModal");

const modalDate = document.getElementById("modalDate");

const modalTasks = document.getElementById("modalTasks");

const closeBtn = document.getElementById("closeModal");

function showMonthHistory(month, monthTasks) {
  modalDate.textContent = month;

  modalTasks.innerHTML = "";

  if (monthTasks.length === 0) {
    modalTasks.innerHTML = `<p class="PastDaysTasks">No tasks available for this month.</p>`;
  } else {
    monthTasks.forEach((day) => {
      const dayDiv = document.createElement("div");

      dayDiv.innerHTML = `<strong>${day.date}</strong>`;

      if (day.tasks.length === 0) {
        const p = document.createElement("p");
        p.textContent = "No tasks recorded.";
        dayDiv.appendChild(p);
      } else {
        day.tasks.forEach((task) => {
          const p = document.createElement("p");

          p.textContent = "• " + task.text;

          dayDiv.appendChild(p);
        });
      }

      modalTasks.appendChild(dayDiv);

      modalTasks.appendChild(document.createElement("hr"));
    });
  }

  modal.style.display = "flex";
}
closeBtn.addEventListener("click", () => {
  modal.style.display = "none";
});

window.addEventListener("click", (e) => {
  if (e.target === modal) {
    modal.style.display = "none";
  }
});

//====================DAILY TASK=====================


function addPrevTask() {
  if (tasks.length === 0) return;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  PrevTasks.push({
    date: yesterday.toDateString(),
    tasks: tasks.map(task => ({ ...task })),
  });

  localStorage.setItem("PrevTask", JSON.stringify(PrevTasks));

  tasks = [];
  localStorage.setItem("tasks", JSON.stringify(tasks));

  renderTasks();
  renderPrevTasks();
}

function scheduleMidnightTask() {
  const now = new Date();
  const target = new Date();

  target.setHours(15, 41, 0, 0);

  if (now >= target) {
    target.setDate(target.getDate() + 1);
  }

  const delay = target - now;

  console.log(`Next task move in ${Math.floor(delay / 1000)} seconds`);

  setTimeout(() => {
    console.log("Moving today's tasks...");

    addPrevTask();

    scheduleMidnightTask();
  }, delay);
}

scheduleMidnightTask();


//================PREVIOUS TASK=====================

let PrevTasks = JSON.parse(localStorage.getItem("PrevTask")) || [];

function renderPrevTasks() {
  const dates = document.getElementById("dates");
  dates.innerHTML = "";

  if (PrevTasks.length === 0) {
    dates.innerHTML = `<p class="PastDaysTasks">No history available yet.</p>`;
    return;
  }

  const grouped = {};

  PrevTasks.forEach((task) => {
    const month = new Date(task.date).toLocaleString("default", {
      month: "long",
      year: "numeric",
    });

    if (!grouped[month]) {
      grouped[month] = [];
    }

    grouped[month].push(task);
  });

  Object.keys(grouped).forEach((month) => {
    const card = document.createElement("div");

    card.classList.add("entry");

    card.textContent = "📁 " + month;

    card.onclick = () => openMonth(month, grouped[month]);

    dates.appendChild(card);
  });
}
renderPrevTasks();

function openMonth(month, monthTasks) {
  modalDate.textContent = month;

  modalTasks.innerHTML = "";

  if (monthTasks.length === 0) {
    modalTasks.innerHTML = `<p class="PastDaysTasks">No history recorded for this month.</p>`;
  } else {
    monthTasks.forEach((day) => {
      const btn = document.createElement("button");

      btn.classList.add("history-date");

      btn.textContent = "📅 " + day.date;

      btn.onclick = () => showDayTasks(day);

      modalTasks.appendChild(btn);
    });
  }

  modal.style.display = "flex";
}

function showDayTasks(day) {
  modalDate.textContent = day.date;

  modalTasks.innerHTML = "";

  if (day.tasks.length === 0) {
    modalTasks.innerHTML = `<p class="PastDaysTasks">No tasks recorded for this day.</p>`;
  } else {
    day.tasks.forEach((task) => {
      const div = document.createElement("div");

      div.classList.add("goal");

      div.textContent = (task.completed ? "✅ " : "❌ ") + task.text;

      modalTasks.appendChild(div);
    });
  }
}

function displayPrevTask(task) {
  const dates = document.getElementById("dates");

  const container = document.createElement("div");
  container.classList.add("entry");

  container.textContent = task.date;

  container.addEventListener("click", () => {
    showHistory(task);
  });

  dates.appendChild(container);
}
