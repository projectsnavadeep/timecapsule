// ===== Supabase config (PASTE YOUR KEYS HERE) =====
const SUPABASE_URL = "PASTE_YOUR_SUPABASE_URL_HERE";
const SUPABASE_ANON_KEY = "PASTE_YOUR_SUPABASE_ANON_KEY_HERE";

// Expose for other files (admin.js)
window.SUPABASE_URL = SUPABASE_URL;
window.SUPABASE_ANON_KEY = SUPABASE_ANON_KEY;

// Load Supabase JS SDK if not already loaded
(function(){
  if (window.supabase) return;
  const s = document.createElement("script");
  s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
  document.head.appendChild(s);
})();

// ================================================
/* ===== Digital Time Capsule: Static Local "Backend" (GitHub Pages) =====
   - Users stored in localStorage under dtc_users
   - Current user stored under dtc_currentUser
   - Capsules stored under dtc_capsules_<userId>
*/

function dtcLoad(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function dtcSave(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
function dtcUid() {
  return "u_" + Math.random().toString(16).slice(2) + Date.now().toString(16);
}
function dtcCurrentUser() {
  return dtcLoad("dtc_currentUser", null);
}
function dtcRequireAuth(redirectTo = "login.html") {
  const u = dtcCurrentUser();
  if (!u) {
    alert("Please login first!");
    window.location.href = redirectTo;
    return null;
  }
  return u;
}
function dtcLogout() {
  localStorage.removeItem("dtc_currentUser");
  // for compatibility with your existing checks
  localStorage.removeItem("userID");
  localStorage.removeItem("username");
  window.location.href = "index.html";
}

/* --- Signup handler --- */
function dtcInitSignup() {
  const form = document.getElementById("signupForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const fullname = (fd.get("fullname") || "").toString().trim();
    const username = (fd.get("username") || "").toString().trim();
    const email = (fd.get("email") || "").toString().trim().toLowerCase();
    const password = (fd.get("password") || "").toString();
    const confirm = (fd.get("confirm_password") || "").toString();

    if (!fullname || !username || !email || !password) {
      alert("Please fill in all fields.");
      return;
    }
    if (password !== confirm) {
      alert("Passwords do not match.");
      return;
    }

    const users = dtcLoad("dtc_users", []);
    const exists = users.find(u => u.email === email || u.username.toLowerCase() === username.toLowerCase());
    if (exists) {
      alert("User already exists. Please login.");
      window.location.href = "login.html";
      return;
    }

    const user = { id: dtcUid(), fullname, username, email, password };
    users.push(user);
    dtcSave("dtc_users", users);

    // set current user
    dtcSave("dtc_currentUser", { id: user.id, username: user.username });

    // compatibility keys your pages already use
    localStorage.setItem("userID", user.id);
    localStorage.setItem("username", user.username);

    alert("Signup successful!");
    window.location.href = "dashboard.html";
  });
}

/* --- Login handler --- */
function dtcInitLogin() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const usernameOrEmail = (fd.get("username") || "").toString().trim();
    const password = (fd.get("password") || "").toString();

    const users = dtcLoad("dtc_users", []);
    const user = users.find(u =>
      (u.email === usernameOrEmail.toLowerCase() || u.username.toLowerCase() === usernameOrEmail.toLowerCase())
      && u.password === password
    );

    if (!user) {
      alert("Invalid credentials.");
      return;
    }

    dtcSave("dtc_currentUser", { id: user.id, username: user.username });

    // compatibility keys
    localStorage.setItem("userID", user.id);
    localStorage.setItem("username", user.username);

    alert("Login successful!");
    window.location.href = "dashboard.html";
  });
}

/* --- Capsules --- */
function dtcCapsuleKey(userId) {
  return `dtc_capsules_${userId}`;
}
function dtcGetCapsules(userId) {
  return dtcLoad(dtcCapsuleKey(userId), []);
}
function dtcSetCapsules(userId, caps) {
  dtcSave(dtcCapsuleKey(userId), caps);
}

function dtcInitNewCapsule() {
  const form = document.getElementById("capsuleForm");
  if (!form) return;

  const u = dtcRequireAuth();
  if (!u) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const title = (fd.get("title") || "").toString().trim();
    const description = (fd.get("description") || "").toString().trim();
    const unlockDate = (fd.get("unlockDate") || "").toString();

    if (!title || !description || !unlockDate) {
      alert("Please fill in all fields.");
      return;
    }

    const capsules = dtcGetCapsules(u.id);
    capsules.push({
      id: "c_" + Math.random().toString(16).slice(2),
      title,
      description,
      unlockDate,
      createdAt: new Date().toISOString()
    });

    dtcSetCapsules(u.id, capsules);
    alert("Capsule created!");
    window.location.href = "dashboard.html";
  });
}

function dtcInitDashboard() {
  const capsulesSection = document.querySelector(".capsules-section");
  if (!capsulesSection) return;

  const u = dtcRequireAuth();
  if (!u) return;

  const capsules = dtcGetCapsules(u.id);

  // If none, show sample (but don't save)
  const list = (capsules.length > 0) ? capsules : [
    { id:"demo1", title:"My Graduation Memories", unlockDate:"2030-05-15", description:"", status:"Locked" },
    { id:"demo2", title:"Family Vacation 2023", unlockDate:"2040-08-20", description:"", status:"Locked" }
  ];

  capsulesSection.innerHTML = "";
  list.forEach(c => {
    const status = c.status || (new Date(c.unlockDate) <= new Date() ? "Unlocked" : "Locked");
    const card = document.createElement("div");
    card.className = "capsule-card";
    card.innerHTML = `
      <h3 class="capsule-title">${c.title}</h3>
      <div class="capsule-meta">
        <p><strong>Unlock Date:</strong> ${c.unlockDate}</p>
        <p><strong>Status:</strong> ${status}</p>
      </div>
      <div class="capsule-actions">
        <button class="action-btn view-btn" data-id="${c.id}">View Details</button>
        <button class="action-btn delete-btn" data-id="${c.id}">Delete</button>
      </div>
    `;
    capsulesSection.appendChild(card);
  });

  capsulesSection.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const id = btn.getAttribute("data-id");
    if (!id) return;

    if (btn.classList.contains("delete-btn")) {
      const current = dtcGetCapsules(u.id);
      const next = current.filter(x => x.id !== id);
      dtcSetCapsules(u.id, next);
      alert("Deleted!");
      window.location.reload();
    }

    if (btn.classList.contains("view-btn")) {
      const current = dtcGetCapsules(u.id);
      const cap = current.find(x => x.id === id);
      if (!cap) { alert("Demo item (no details)."); return; }
      alert(`Title: ${cap.title}\nUnlock: ${cap.unlockDate}\n\n${cap.description}`);
    }
  });

  // Hook logout buttons if present
  window.logout = dtcLogout;
}

// Auto-init by page content
document.addEventListener("DOMContentLoaded", () => {
  dtcInitSignup();
  dtcInitLogin();
  dtcInitNewCapsule();
  dtcInitDashboard();
});