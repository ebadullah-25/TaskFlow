
// const API_URL = "http://127.0.0.1:8000";

// // HTML elements
// const form = document.querySelector("#task-form");
// const input = document.querySelector("#task-input");
// const taskList = document.querySelector("#task-list");
// const taskCount = document.querySelector("#task-count");
// const emptyMessage = document.querySelector("#empty-message");
// const searchInput = document.querySelector("#search-input");

// const descriptionInput = document.querySelector("#task-description");
// const priorityInput = document.querySelector("#task-priority");
// const categoryInput = document.querySelector("#task-category");
// const dueDateInput = document.querySelector("#task-due-date");

// const editModal = document.querySelector("#edit-modal");
// const editForm = document.querySelector("#edit-task-form");
// const editTitle = document.querySelector("#edit-title");
// const editDescription = document.querySelector("#edit-description");
// const editPriority = document.querySelector("#edit-priority");
// const editCategory = document.querySelector("#edit-category");
// const editDueDate = document.querySelector("#edit-due-date");
// const cancelEdit = document.querySelector("#cancel-edit");

// let editingTaskId = null;


// // Convert database date to datetime-local format
// function toLocalDateTime(dateValue) {
//     if (!dateValue) return "";

//     const date = new Date(dateValue);

//     if (Number.isNaN(date.getTime())) return "";

//     const offset = date.getTimezoneOffset() * 60000;

//     return new Date(date.getTime() - offset)
//         .toISOString()
//         .slice(0, 16);
// }


// // Update task count
// function updateTaskCount() {
//     const items = taskList.querySelectorAll(".task-item");

//     const completed = taskList.querySelectorAll(
//         ".task-item.completed"
//     ).length;

//     const pending = items.length - completed;

//     taskCount.textContent =
//         `${items.length} tasks · ${completed} completed · ${pending} pending`;

//     emptyMessage.hidden = items.length !== 0;
// }


// // Create a task element
// function createTask(task) {
//     const li = document.createElement("li");
//     li.className = "task-item";
//     li.dataset.taskId = task.id;

//     // Checkbox
//     const checkbox = document.createElement("input");
//     checkbox.type = "checkbox";
//     checkbox.checked = task.is_completed;
//     checkbox.setAttribute(
//         "aria-label",
//         "Mark task as completed"
//     );

//     // Task details
//     const taskDetails = document.createElement("div");
//     taskDetails.className = "task-details";

//     const title = document.createElement("h3");
//     title.className = "task-text";
//     title.textContent = task.title;

//     const description = document.createElement("p");
//     description.textContent =
//         `Description: ${task.description || "No description provided"}`;

//     const status = document.createElement("p");
//     status.textContent = task.is_completed
//         ? "Status: Completed"
//         : "Status: Pending";

//     const priority = document.createElement("p");
//     priority.textContent =
//         `Priority: ${task.priority || "Not specified"}`;

//     const category = document.createElement("p");
//     category.textContent =
//         `Category: ${task.category || "Uncategorized"}`;

//     const dueDate = document.createElement("p");
//     dueDate.textContent = task.due_date
//         ? `Due date: ${new Date(task.due_date).toLocaleString()}`
//         : "Due date: Not set";

//     taskDetails.append(
//         title,
//         description,
//         status,
//         priority,
//         category,
//         dueDate
//     );

//     // Edit button
//     const editButton = document.createElement("button");
//     editButton.type = "button";
//     editButton.className = "edit-btn";
//     editButton.textContent = "Edit";

//     // Delete button
//     const deleteButton = document.createElement("button");
//     deleteButton.type = "button";
//     deleteButton.className = "delete-btn";
//     deleteButton.textContent = "Delete";

//     li.classList.toggle("completed", task.is_completed);


//     // Complete or uncomplete task
//     checkbox.addEventListener("change", async function () {
//         checkbox.disabled = true;

//         try {
//             const response = await fetch(
//                 `${API_URL}/tasks/${task.id}`,
//                 {
//                     method: "PATCH",
//                     headers: {
//                         "Content-Type": "application/json"
//                     },
//                     body: JSON.stringify({
//                         is_completed: checkbox.checked
//                     })
//                 }
//             );

//             if (!response.ok) {
//                 throw new Error(await response.text());
//             }

//             task.is_completed = checkbox.checked;

//             li.classList.toggle(
//                 "completed",
//                 checkbox.checked
//             );

//             status.textContent = checkbox.checked
//                 ? "Status: Completed"
//                 : "Status: Pending";

//             updateTaskCount();

//         } catch (error) {
//             checkbox.checked = !checkbox.checked;
//             console.error("Completion error:", error);
//             alert("Unable to update task status. Please try again.");
//         } finally {
//             checkbox.disabled = false;
//         }
//     });


//     // Open edit form
//     editButton.addEventListener("click", function () {
//         editingTaskId = task.id;

//         editTitle.value = task.title || "";
//         editDescription.value = task.description || "";
//         editPriority.value = task.priority || "medium";
//         editCategory.value = task.category || "";
//         editDueDate.value = toLocalDateTime(task.due_date);

//         editModal.hidden = false;

//         editModal.scrollIntoView({
//             behavior: "smooth",
//             block: "start"
//         });

//         editTitle.focus();
//     });


//     // Delete task
//     deleteButton.addEventListener("click", async function () {
//         const confirmed = confirm(
//             `Are you sure you want to delete "${task.title}"?`
//         );

//         if (!confirmed) return;

//         deleteButton.disabled = true;

//         try {
//             const response = await fetch(
//                 `${API_URL}/delete_task/${task.id}`,
//                 {
//                     method: "DELETE"
//                 }
//             );

//             if (!response.ok) {
//                 throw new Error(await response.text());
//             }

//             li.remove();
//             updateTaskCount();

//         } catch (error) {
//             console.error("Delete error:", error);
//             alert("Unable to delete the task. Please try again.");
//         } finally {
//             deleteButton.disabled = false;
//         }
//     });


//     // Add elements to task list
//     li.append(
//         checkbox,
//         taskDetails,
//         editButton,
//         deleteButton
//     );

//     taskList.appendChild(li);
// }


// // Save edited task
// editForm.addEventListener("submit", async function (event) {
//     event.preventDefault();

//     if (editingTaskId === null) return;

//     const title = editTitle.value.trim();

//     if (!title) {
//         alert("Task title cannot be empty.");
//         editTitle.focus();
//         return;
//     }

//     let dueDate = null;

//     if (editDueDate.value) {
//         const parsedDate = new Date(editDueDate.value);

//         if (Number.isNaN(parsedDate.getTime())) {
//             alert("Please enter a valid due date.");
//             return;
//         }

//         dueDate = parsedDate.toISOString();
//     }

//     const updatedTask = {
//         title: title,
//         description: editDescription.value.trim(),
//         priority: editPriority.value,
//         category: editCategory.value.trim() || null,
//         due_date: dueDate
//     };

//     const saveButton = editForm.querySelector(
//         'button[type="submit"]'
//     );

//     saveButton.disabled = true;

//     try {
//         const response = await fetch(
//             `${API_URL}/tasks/${editingTaskId}`,
//             {
//                 method: "PATCH",
//                 headers: {
//                     "Content-Type": "application/json"
//                 },
//                 body: JSON.stringify(updatedTask)
//             }
//         );

//         if (!response.ok) {
//             throw new Error(await response.text());
//         }

//         editModal.hidden = true;
//         editingTaskId = null;
//         editForm.reset();

//         await loadTasks();

//     } catch (error) {
//         console.error("Edit error:", error);
//         alert("Unable to update the task. Please check the browser console.");
//     } finally {
//         saveButton.disabled = false;
//     }
// });


// // Cancel editing
// cancelEdit.addEventListener("click", function () {
//     editModal.hidden = true;
//     editingTaskId = null;
//     editForm.reset();
// });


// // Load tasks from backend
// async function loadTasks() {
//     try {
//         const response = await fetch(
//             `${API_URL}/tasks/count?skip=0&limit=100`
//         );

//         if (!response.ok) {
//             throw new Error(await response.text());
//         }

//         const result = await response.json();

//         taskList.innerHTML = "";

//         result.tasks.forEach(function (task) {
//             createTask(task);
//         });

//         updateTaskCount();

//     } catch (error) {
//         console.error("Tasks load error:", error);
//         taskCount.textContent = "Unable to load tasks";
//     }
// }


// // Add new task
// form.addEventListener("submit", async function (event) {
//     event.preventDefault();

//     const taskText = input.value.trim();

//     if (!taskText) {
//         input.focus();
//         return;
//     }

//     const dueDate = dueDateInput.value
//         ? new Date(dueDateInput.value).toISOString()
//         : null;

//     const taskData = {
//         title: taskText,
//         description: descriptionInput.value.trim(),
//         is_completed: false,
//         priority: priorityInput.value,
//         category: categoryInput.value.trim() || null,
//         due_date: dueDate
//     };

//     const addButton = form.querySelector(".add-btn");
//     addButton.disabled = true;

//     try {
//         const response = await fetch(
//             `${API_URL}/create_task`,
//             {
//                 method: "POST",
//                 headers: {
//                     "Content-Type": "application/json"
//                 },
//                 body: JSON.stringify(taskData)
//             }
//         );

//         if (!response.ok) {
//             throw new Error(await response.text());
//         }

//         form.reset();
//         priorityInput.value = "medium";

//         await loadTasks();
//         input.focus();

//     } catch (error) {
//         console.error("Create task error:", error);
//         alert("Unable to add the task. Please try again.");
//     } finally {
//         addButton.disabled = false;
//     }
// });


// // Start app
// loadTasks();


// searchInput.addEventListener("input", function () {
//     const searchText = searchInput.value.trim().toLowerCase();

//     const tasks = taskList.querySelectorAll(".task-item");

//     tasks.forEach(function (task) {
//         const title = task
//             .querySelector(".task-text")
//             .textContent.toLowerCase();

//         task.style.display = title.includes(searchText)
//             ? ""
//             : "none";
//     });
// });


// let heading = document.getElementById("main-title");

// heading.textContent = "Ebad's Task Manager";

// let subtitle = document.querySelector(".subtitle");

// subtitle.textContent = "Welcome to Ebad's Task Manager";



// let taskcount = document.getElementById("task-count");

// taskcount.textContent = "5 tasks";