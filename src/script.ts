const todoForm = document.getElementById("todoForm") as HTMLFormElement;
const todoInput = document.getElementById("todoInput") as HTMLInputElement;
const todoList = document.getElementById("todoList") as HTMLDivElement;
const itemsLeft = document.getElementById("itemsLeft") as HTMLSpanElement;
const clearCompletedButton = document.getElementById(
  "clearCompleted",
) as HTMLButtonElement;
const themeToggle = document.getElementById("themeToggle") as HTMLButtonElement;
const themeIcon = document.getElementById("themeIcon") as HTMLImageElement;

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}
let todos: Todo[] = [];

function saveTodos(): void {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function loadTodos(): void {
  const savedTodos = localStorage.getItem("todos");

  if (savedTodos !== null) {
    todos = JSON.parse(savedTodos) as Todo[];
  }
}

type Filter = "all" | "active" | "completed";
let currentFilter: Filter = "all";

let draggedTodoId: number | null = null;

function addTodo(title: string): void {
  const newTodo: Todo = {
    id: Date.now(),
    title: title,
    completed: false,
  };

  todos.push(newTodo);
  saveTodos();
}

function toggleTodo(id: number): void {
  todos = todos.map((todo) => {
    if (todo.id === id) {
      return {
        ...todo,
        completed: !todo.completed,
      };
    }

    return todo;
  });
  saveTodos();
}

function deleteTodo(id: number): void {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
}

function clearCompleted(): void {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
}

function filterTodos(): Todo[] {
  if (currentFilter === "active") {
    return todos.filter((todo) => !todo.completed);
  }

  if (currentFilter === "completed") {
    return todos.filter((todo) => todo.completed);
  }

  return todos;
}

function renderTodos(): void {
  todoList.innerHTML = "";

  const filteredTodos = filterTodos();

  if (filteredTodos.length === 0) {
    const emptyMessage = document.createElement("p");

    if (todos.length === 0) {
      emptyMessage.textContent = "Your todo list is empty. Add a new todo!";
    } else if (currentFilter === "active") {
      emptyMessage.textContent = "No active todos. Great job!";
    } else if (currentFilter === "completed") {
      emptyMessage.textContent = "No completed todos yet.";
    }

    emptyMessage.className =
      "text-center text-sm text-[#9394A5] dark:text-[#777A92] py-10 px-4";

    todoList.appendChild(emptyMessage);
  }

  filteredTodos.forEach((todo) => {
    const todoItem = document.createElement("div");

    todoItem.draggable = true;
    todoItem.dataset.id = String(todo.id);

    todoItem.className =
      "group flex items-center gap-4 px-5 py-4 border-b border-[#E4E5F1] dark:border-[#393A4C]";

    const checkbox = document.createElement("button");

    checkbox.type = "button";
    checkbox.dataset.id = String(todo.id);
    checkbox.className = `todo-checkbox w-5 h-5 shrink-0 rounded-full border flex items-center justify-center transition ${
      todo.completed
        ? "bg-gradient-to-br from-[#57DDFF] to-[#C058F3] border-transparent"
        : "border-[#D2D3DB] dark:border-[#393A4C] hover:border-[#8B7CF6]"
    }`;

    checkbox.setAttribute(
      "aria-label",
      todo.completed ? "Mark as active" : "Mark as completed",
    );

    if (todo.completed) {
      checkbox.textContent = "✓";
      checkbox.classList.add("text-white", "text-xs");
    }

    const title = document.createElement("p");

    title.textContent = todo.title;

    title.className = `text-sm flex-1 ${
      todo.completed
        ? "line-through text-[#D2D3DB] dark:text-[#4D5067]"
        : "text-[#484B6A] dark:text-white"
    }`;

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.dataset.id = String(todo.id);
    deleteButton.className =
      "delete-todo sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity";
    deleteButton.setAttribute("aria-label", `Delete ${todo.title}`);

    deleteButton.innerHTML = `
            <img src="./images/icon-cross.svg" alt="" class="w-3 h-3">
        `;

    todoItem.append(checkbox, title, deleteButton);

    todoList.appendChild(todoItem);
  });

  itemsLeft.textContent = `${filteredTodos.length} items left`;
}


function setTheme(theme: "light" | "dark"): void {
  document.documentElement.classList.toggle("dark", theme === "dark");

  if (theme === "dark") {
    themeIcon.src = "./images/icon-sun.svg";
    themeIcon.alt = "Switch to light mode";
  } else {
    themeIcon.src = "./images/icon-moon.svg";
    themeIcon.alt = "Switch to dark mode";
  }

  localStorage.setItem("theme", theme);
}


themeToggle.addEventListener("click", () => {
  const isDark = document.documentElement.classList.contains("dark");

  if (isDark) {
    setTheme("light");
  } else {
    setTheme("dark");
  }
});



todoList.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;

  const deleteButton = target.closest(
    ".delete-todo",
  ) as HTMLButtonElement | null;

  if (deleteButton) {
    const id = Number(deleteButton.dataset.id);

    deleteTodo(id);

    renderTodos();

    return;
  }

  const checkbox = target.closest(".todo-checkbox") as HTMLButtonElement | null;

  if (checkbox) {
    const id = Number(checkbox.dataset.id);

    toggleTodo(id);

    renderTodos();
  }
});

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = todoInput.value.trim();

  if (title === "") {
    return;
  }

  addTodo(title);

  renderTodos();

  todoInput.value = "";
});

todoList.addEventListener("dragstart", (event) => {
  const target = event.target as HTMLElement;

  const todoItem = target.closest("[data-id]") as HTMLDivElement | null;

  if (!todoItem) return;

  draggedTodoId = Number(todoItem.dataset.id);

  event.dataTransfer?.setData("text/plain", String(draggedTodoId));

  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
  }
});

todoList.addEventListener("dragover", (event) => {
  event.preventDefault();

  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = "move";
  }
});

todoList.addEventListener("drop", (event) => {
  event.preventDefault();

  const target = event.target as HTMLElement;

  const targetItem = target.closest("[data-id]") as HTMLDivElement | null;

  if (!targetItem || draggedTodoId === null) return;

  const targetTodoId = Number(targetItem.dataset.id);

  if (draggedTodoId === targetTodoId) return;

  const draggedIndex = todos.findIndex((todo) => todo.id === draggedTodoId);

  const targetIndex = todos.findIndex((todo) => todo.id === targetTodoId);

  if (draggedIndex === -1 || targetIndex === -1) return;

  const [draggedTodo] = todos.splice(draggedIndex, 1);

  if (!draggedTodo) return;

  todos.splice(targetIndex, 0, draggedTodo);

  saveTodos();

  renderTodos();

  draggedTodoId = null;
});

todoList.addEventListener("dragend", () => {
  draggedTodoId = null;
});

const filterButtons =
  document.querySelectorAll<HTMLButtonElement>("[data-filter]");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    if (filter === "all" || filter === "active" || filter === "completed") {
      currentFilter = filter;
    }

    filterButtons.forEach((btn) => {
      btn.classList.remove("text-[#3A7CFD]");
    });

    filterButtons.forEach((btn) => {
      if (btn.dataset.filter === currentFilter) {
        btn.classList.add("text-[#3A7CFD]");
      }
    });

    renderTodos();
  });
});

clearCompletedButton.addEventListener("click", () => {
  clearCompleted();

  renderTodos();
});

loadTodos();
renderTodos();