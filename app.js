const complaints = [
  {
    id: "CMP-1001",
    name: "Ananya Sharma",
    roll: "BT22CSE041",
    department: "Hostel",
    priority: "High",
    title: "Hostel room fan not working",
    description: "The ceiling fan in room B-214 has not worked for three days. Please send maintenance support.",
    status: "Pending",
    date: "2026-07-01"
  },
  {
    id: "CMP-1002",
    name: "Rohan Mehta",
    roll: "BT22ECE018",
    department: "Library",
    priority: "Low",
    title: "Library card renewal delay",
    description: "My library card renewal is pending even after submitting the form last week.",
    status: "Resolved",
    date: "2026-06-29"
  },
  {
    id: "CMP-1003",
    name: "Priya Nair",
    roll: "BT21IT033",
    department: "IT Support",
    priority: "Urgent",
    title: "Campus Wi-Fi login issue",
    description: "I cannot log in to campus Wi-Fi from my laptop. It shows invalid credentials.",
    status: "In Progress",
    date: "2026-07-02"
  },
  {
    id: "CMP-1004",
    name: "Arjun Verma",
    roll: "BT23ME012",
    department: "Transport",
    priority: "Medium",
    title: "Bus route timing mismatch",
    description: "The morning bus for route 4 is arriving 20 minutes earlier than the published schedule.",
    status: "Pending",
    date: "2026-07-03"
  }
];

const state = {
  activeView: "dashboard",
  dashboardFilter: "all",
  adminFilter: "all",
  search: "",
  user: null
};

const views = document.querySelectorAll(".view");
const navLinks = document.querySelectorAll(".nav-link");
const authTabs = document.querySelectorAll("[data-login-tab]");
const loginForms = document.querySelectorAll(".login-form");
const pageTitle = document.getElementById("pageTitle");
const latestComplaints = document.getElementById("latestComplaints");
const trackingResults = document.getElementById("trackingResults");
const adminRows = document.getElementById("adminRows");
const toast = document.getElementById("toast");
const accountName = document.getElementById("accountName");
const roleBadge = document.getElementById("roleBadge");

function statusClass(status) {
  return status.replace(/\s+/g, "-");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function setLoginTab(role) {
  authTabs.forEach((tab) => {
    const isActive = tab.dataset.loginTab === role;
    tab.classList.toggle("active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });
  loginForms.forEach((form) => {
    form.classList.toggle("active", form.id === `${role}Login`);
  });
}

function applySession(user) {
  state.user = user;
  document.body.classList.remove("auth-required", "student-session", "admin-session");
  document.body.classList.add(`${user.role}-session`);
  roleBadge.textContent = user.role;
  accountName.textContent = user.name;
  renderAll();
  switchView(user.role === "admin" ? "admin" : "dashboard");
}

function logout() {
  state.user = null;
  document.body.classList.add("auth-required");
  document.body.classList.remove("student-session", "admin-session", "menu-open");
  document.querySelectorAll(".login-form").forEach((form) => form.reset());
  setLoginTab("student");
  showToast("Logged out successfully.");
}

function switchView(viewId) {
  if (viewId === "admin" && state.user?.role !== "admin") {
    showToast("Admin login required.");
    return;
  }

  if (viewId === "new-complaint" && state.user?.role === "admin") {
    showToast("Student login required.");
    return;
  }

  state.activeView = viewId;
  views.forEach((view) => view.classList.toggle("active", view.id === viewId));
  navLinks.forEach((link) => link.classList.toggle("active", link.dataset.view === viewId));
  pageTitle.textContent = {
    dashboard: "Dashboard",
    "new-complaint": "New Complaint",
    tracking: "Track Status",
    admin: "Admin Panel"
  }[viewId];
  document.body.classList.remove("menu-open");
}

function cardTemplate(complaint) {
  return `
    <article class="complaint-card">
      <div>
        <span class="ticket-id">${complaint.id}</span>
        <h3>${complaint.title}</h3>
        <p>${complaint.description}</p>
        <div class="complaint-meta">
          <span>${complaint.department}</span>
          <span>${complaint.name}</span>
          <span>${complaint.date}</span>
        </div>
      </div>
      <div>
        <span class="status ${statusClass(complaint.status)}">${complaint.status}</span>
        <span class="priority ${complaint.priority}">${complaint.priority}</span>
      </div>
    </article>
  `;
}

function filteredBySearch(items) {
  const term = state.search.trim().toLowerCase();
  if (!term) return items;
  return items.filter((item) => {
    return Object.values(item).join(" ").toLowerCase().includes(term);
  });
}

function renderStats() {
  document.getElementById("totalCount").textContent = complaints.length;
  document.getElementById("progressCount").textContent = complaints.filter((item) => item.status === "In Progress").length;
  document.getElementById("resolvedCount").textContent = complaints.filter((item) => item.status === "Resolved").length;
}

function renderLatest() {
  let items = [...complaints].reverse();
  if (state.dashboardFilter !== "all") {
    items = items.filter((item) => item.status === state.dashboardFilter);
  }
  items = filteredBySearch(items);
  latestComplaints.innerHTML = items.length ? items.map(cardTemplate).join("") : emptyMessage("No matching complaints found.");
}

function emptyMessage(text) {
  return `<article class="complaint-card"><div><h3>${text}</h3><p>Try a different search or filter.</p></div></article>`;
}

function renderTracking(term = "") {
  const query = term.trim().toLowerCase();
  const items = query
    ? complaints.filter((item) => Object.values(item).join(" ").toLowerCase().includes(query))
    : complaints;
  trackingResults.innerHTML = items.length ? items.map(cardTemplate).join("") : emptyMessage("No complaint matches your tracking details.");
}

function renderAdmin() {
  let items = filteredBySearch(complaints);
  if (state.adminFilter !== "all") {
    items = items.filter((item) => item.status === state.adminFilter);
  }

  adminRows.innerHTML = items.map((item) => `
    <tr>
      <td><strong>${item.id}</strong></td>
      <td>${item.name}<br><span class="ticket-id">${item.roll}</span></td>
      <td>${item.department}</td>
      <td><span class="priority ${item.priority}">${item.priority}</span></td>
      <td><span class="status ${statusClass(item.status)}">${item.status}</span></td>
      <td>
        <select data-status-id="${item.id}" aria-label="Change status for ${item.id}">
          <option ${item.status === "Pending" ? "selected" : ""}>Pending</option>
          <option ${item.status === "In Progress" ? "selected" : ""}>In Progress</option>
          <option ${item.status === "Resolved" ? "selected" : ""}>Resolved</option>
        </select>
      </td>
    </tr>
  `).join("");
}

function renderAll() {
  renderStats();
  renderLatest();
  renderTracking(document.getElementById("trackInput").value);
  renderAdmin();
}

document.querySelectorAll("[data-view], [data-view-jump]").forEach((element) => {
  element.addEventListener("click", (event) => {
    const viewId = element.dataset.view || element.dataset.viewJump;
    if (viewId) {
      event.preventDefault();
      switchView(viewId);
    }
  });
});

document.getElementById("menuButton").addEventListener("click", () => {
  document.body.classList.toggle("menu-open");
});

authTabs.forEach((tab) => {
  tab.addEventListener("click", () => setLoginTab(tab.dataset.loginTab));
});

document.getElementById("studentLogin").addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  applySession({
    role: "student",
    name: formData.get("roll").trim().toUpperCase()
  });
  showToast("Student login successful.");
});

document.getElementById("adminLogin").addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  applySession({
    role: "admin",
    name: formData.get("email").trim()
  });
  showToast("Admin login successful.");
});

document.getElementById("topLogout").addEventListener("click", logout);
document.getElementById("sidebarLogout").addEventListener("click", logout);

document.getElementById("dashboardFilter").addEventListener("change", (event) => {
  state.dashboardFilter = event.target.value;
  renderLatest();
});

document.getElementById("globalSearch").addEventListener("input", (event) => {
  state.search = event.target.value;
  renderLatest();
  renderAdmin();
});

document.getElementById("trackButton").addEventListener("click", () => {
  renderTracking(document.getElementById("trackInput").value);
});

document.getElementById("trackInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    renderTracking(event.target.value);
  }
});

document.getElementById("complaintForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const complaint = {
    id: `CMP-${1001 + complaints.length}`,
    name: formData.get("name").trim(),
    roll: formData.get("roll").trim(),
    department: formData.get("department"),
    priority: formData.get("priority"),
    title: formData.get("title").trim(),
    description: formData.get("description").trim(),
    status: "Pending",
    date: new Date().toISOString().slice(0, 10)
  };
  complaints.push(complaint);
  event.currentTarget.reset();
  renderAll();
  switchView("tracking");
  document.getElementById("trackInput").value = complaint.id;
  renderTracking(complaint.id);
  showToast(`Complaint submitted successfully. Ticket ID: ${complaint.id}`);
});

document.querySelector(".segmented").addEventListener("click", (event) => {
  const button = event.target.closest("[data-admin-filter]");
  if (!button) return;
  state.adminFilter = button.dataset.adminFilter;
  document.querySelectorAll(".segment").forEach((segment) => segment.classList.toggle("active", segment === button));
  renderAdmin();
});

adminRows.addEventListener("change", (event) => {
  const select = event.target.closest("[data-status-id]");
  if (!select) return;
  const complaint = complaints.find((item) => item.id === select.dataset.statusId);
  complaint.status = select.value;
  renderAll();
  showToast(`${complaint.id} updated to ${complaint.status}`);
});

renderAll();
