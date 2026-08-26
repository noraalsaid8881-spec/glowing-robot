// ==============================
// العناصر الموجودة في الصفحة
// ==============================

const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const dateInput = document.getElementById("dateInput");

const addTaskButton = document.getElementById("addTask");

const searchInput = document.getElementById("searchInput");

const tasksList = document.getElementById("tasksList");
const emptyMessage = document.getElementById("emptyMessage");

const deleteCompletedButton = document.getElementById("deleteCompleted");

const filterSelect = document.getElementById("filterSelect");

// ==============================
// البيانات و الحفظ
// ==============================

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";

// ==============================
// إضافة مهمة
// ==============================

addTaskButton.addEventListener("click", addTask);

function addTask() {
  const title = taskInput.value.trim();

  const priority = priorityInput.value;

  const dueDate = dateInput.value;

  // منع المهمة الفارغة

  if (title === "") {
    alert("لم يتم كتابة المهمه يابني ادم");

    return;
  }

  // منع تكرار المهمة

  const duplicate = tasks.some(function (task) {
    return task.title.toLowerCase() === title.toLowerCase();
  });

  if (duplicate) {
    alert("هذه المهمة موجودة بالفعل");

    return;
  }

  // إنشاء المهمة

  const task = {
    id: Date.now(),

    title: title,

    completed: false,

    priority: priority,

    dueDate: dueDate,
  };

  tasks.push(task);

  saveTasks();

  // تنظيف الحقول

  taskInput.value = "";

  priorityInput.value = "medium";

  dateInput.value = "";

  showTasks();
}

// ==============================
// حفظ البيانات
// ==============================

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ==============================
// عرض المهام
// ==============================

function showTasks() {
  tasksList.innerHTML = "";

  const searchText = searchInput.value.toLowerCase().trim();

  const filteredTasks = tasks.filter(function (task) {
    // البحث

    const matchesSearch = task.title.toLowerCase().includes(searchText);

    // الفلترة

    const matchesFilter =
      currentFilter === "all" ||
      (currentFilter === "pending" && task.completed === false) ||
      (currentFilter === "completed" && task.completed === true);

    return matchesSearch && matchesFilter;
  });

  // إظهار رسالة لو مفيش Tasks

  if (filteredTasks.length === 0) {
    emptyMessage.style.display = "block";
  } else {
    emptyMessage.style.display = "none";
  }

  // إنشاء كل Task

  filteredTasks.forEach(function (task) {
    const taskElement = document.createElement("div");

    taskElement.className = "task";

    if (task.completed) {
      taskElement.classList.add("completed");
    }

    // معرفة هل الموعد انتهى

    const overdue = isOverdue(task);

    if (overdue) {
      taskElement.classList.add("overdue");
    }

    // اسم الأولوية

    let priorityText = "";

    if (task.priority === "high") {
      priorityText = "عالية";
    } else if (task.priority === "medium") {
      priorityText = "متوسطة";
    } else {
      priorityText = "منخفضة";
    }

    // حالة المهمة

    let statusText = "";

    let statusClass = "";

    if (task.completed) {
      statusText = "مكتملة";

      statusClass = "completed";
    } else if (overdue) {
      statusText = "متأخرة";

      statusClass = "overdue";
    } else {
      statusText = "قيد التنفيذ";

      statusClass = "pending";
    }

    // تاريخ المهمة

    let dateText = "بدون موعد";

    if (task.dueDate) {
      dateText = formatDate(task.dueDate);
    }

    taskElement.innerHTML = `

            <div class="task-top">

                <div class="task-title">
                    ${task.title}
                </div>

            </div>


            <div class="task-info">

                <span class="priority ${task.priority}">
                    الأولوية: ${priorityText}
                </span>


                <span class="due-date">
                    الموعد: ${dateText}
                </span>


                <span class="status ${statusClass}">
                    ${statusText}
                </span>

            </div>


            <div class="task-buttons">

                <button
                    class="complete-btn"
                    onclick="toggleTask(${task.id})"
                >
                    ${task.completed ? "إلغاء الإكمال" : "إكمال"}
                </button>


                <button
                    class="edit-btn"
                    onclick="editTask(${task.id})"
                >
                    تعديل
                </button>


                <button
                    class="delete-btn"
                    onclick="deleteTask(${task.id})"
                >
                    حذف
                </button>

            </div>

        `;

    tasksList.appendChild(taskElement);
  });

  updateStats();
}

// ==============================
// إكمال / إلغاء إكمال
// ==============================

function toggleTask(id) {
  const task = tasks.find(function (task) {
    return task.id === id;
  });

  if (!task) {
    return;
  }

  task.completed = !task.completed;

  saveTasks();

  showTasks();
}

// ==============================
// تعديل المهمة
// ==============================

function editTask(id) {
  const task = tasks.find(function (task) {
    return task.id === id;
  });

  if (!task) {
    return;
  }

  const newTitle = prompt("اكتب اسم المهمة الجديد:", task.title);

  if (newTitle === null) {
    return;
  }

  const title = newTitle.trim();

  if (title === "") {
    alert("لا يمكن أن تكون المهمة فارغة");

    return;
  }

  // منع التكرار

  const duplicate = tasks.some(function (otherTask) {
    return (
      otherTask.id !== id &&
      otherTask.title.toLowerCase() === title.toLowerCase()
    );
  });

  if (duplicate) {
    alert("هذه المهمة موجودة بالفعل");

    return;
  }

  task.title = title;

  saveTasks();

  showTasks();
}

// ==============================
// حذف المهمة
// ==============================

function deleteTask(id) {
  const confirmed = confirm("هل أنت متأكد من حذف هذه المهمة؟");

  if (!confirmed) {
    return;
  }

  tasks = tasks.filter(function (task) {
    return task.id !== id;
  });

  saveTasks();

  showTasks();
}

// ==============================
// البحث
// ==============================

searchInput.addEventListener("input", showTasks);

// ==============================
// الفلترة
// ==============================

filterSelect.addEventListener("change", function(){

  currentFilter =filterSelect.value;

  showTasks();

} )

// ==============================
// معرفة المهمة المتأخرة
// ==============================

function isOverdue(task) {
  if (task.completed) {
    return false;
  }

  if (!task.dueDate) {
    return false;
  }

  const today = new Date();

  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(task.dueDate);

  dueDate.setHours(0, 0, 0, 0);

  return dueDate < today;
}

// ==============================
// تنسيق التاريخ
// ==============================

function formatDate(date) {
  const parts = date.split("-");

  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

// ==============================
// الإحصائيات
// ==============================

function updateStats() {
  const total = tasks.length;

  const completed = tasks.filter(function (task) {
    return task.completed;
  }).length;

  const pending = tasks.filter(function (task) {
    return !task.completed;
  }).length;

  const highPriority = tasks.filter(function (task) {
    return task.priority === "high";
  }).length;

  document.getElementById("totalTasks").textContent = total;

  document.getElementById("completedTasks").textContent = completed;

  document.getElementById("pendingTasks").textContent = pending;

  document.getElementById("highTasks").textContent = highPriority;
}

// ==============================
// حذف كل المهام المكتملة
// ==============================

deleteCompletedButton.addEventListener("click", deleteCompletedTasks);

function deleteCompletedTasks() {
  const completedCount = tasks.filter(function (task) {
    return task.completed;
  }).length;

  if (completedCount === 0) {
    alert("404 لا توجد مهام مكتملة");

    return;
  }

  const confirmed = confirm("هل تريد حذف كل المهام المكتملة؟");

  if (!confirmed) {
    return;
  }

  tasks = tasks.filter(function (task) {
    return !task.completed;
  });

  saveTasks();

  showTasks();
}

// ==============================
// تشغيل البرنامج
// ==============================

showTasks();
