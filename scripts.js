// ===== Supabase config (PASTE YOUR KEYS HERE) =====
const SUPABASE_URL = "https://oqjdqfmzfgbjnwyljjxj.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9xamRxZm16Zmdiam53eWxqanhqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA0NTU0MDEsImV4cCI6MjA4NjAzMTQwMX0.AydQFJHs-BkVAl7UDYTidZpU6KFmhZQPB55H7DFoyRA";

window.SUPABASE_URL = SUPABASE_URL;
window.SUPABASE_ANON_KEY = SUPABASE_ANON_KEY;

// Load Supabase SDK
(function () {
  if (window.supabase) return;
  const s = document.createElement("script");
  s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
  s.onload = () => console.log("Supabase loaded");
  document.head.appendChild(s);
})();

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
async function getClient() {
  for (let i = 0; i < 60; i++) {
    if (window.supabase) break;
    await sleep(100);
  }
  if (!window.supabase) throw new Error("Supabase SDK failed to load");
  return window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

function $(id) { return document.getElementById(id); }
function msg(text) { const el = document.getElementById("msg"); if (el) el.textContent = text; }

async function requireAuth(redirect = "login.html") {
  const client = await getClient();
  const { data } = await client.auth.getSession();
  if (!data.session) {
    alert("Please login first!");
    window.location.href = redirect;
    return null;
  }
  return { client, session: data.session };
}

async function logout() {
  const client = await getClient();
  await client.auth.signOut();
  localStorage.removeItem("userID");
  localStorage.removeItem("username");
  window.location.href = "index.html";
}
window.logout = logout;

// --- Signup page (expects form#signupForm with fields email/password OR your existing ones) ---
async function initSignup() {
  const form = document.getElementById("signupForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg("");

    const fd = new FormData(form);
    const email = (fd.get("email") || "").toString().trim().toLowerCase();
    const password = (fd.get("password") || "").toString();

    if (!email || !password) { alert("Email & password required"); return; }

    const client = await getClient();
    const { data, error } = await client.auth.signUp({ email, password });
    if (error) { alert(error.message); return; }

    alert("Signup success! Now login.");
    window.location.href = "login.html";
  });
}

// --- Login page (expects form#loginForm with username/password; we treat username field as email) ---
async function initLogin() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg("");

    const fd = new FormData(form);
    const emailOrUser = (fd.get("username") || "").toString().trim().toLowerCase();
    const password = (fd.get("password") || "").toString();

    const client = await getClient();
    const { data, error } = await client.auth.signInWithPassword({
      email: emailOrUser,
      password
    });

    if (error) { alert(error.message); return; }

    // compatibility keys for your UI checks
    localStorage.setItem("userID", data.user.id);
    localStorage.setItem("username", data.user.email);

    alert("Login successful!");
    window.location.href = "dashboard.html";
  });
}

// --- New Capsule page (expects form#capsuleForm with title/description/unlockDate) ---
async function initNewCapsule() {
  const form = document.getElementById("capsuleForm");
  if (!form) return;

  const auth = await requireAuth();
  if (!auth) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg("");

    const fd = new FormData(form);
    const title = (fd.get("title") || "").toString().trim();
    const description = (fd.get("description") || "").toString().trim();
    const unlockDate = (fd.get("unlockDate") || "").toString();

    if (!title || !unlockDate) { alert("Title + unlock date required"); return; }

    const { client, session } = auth;
    const { error } = await client.from("capsules").insert([{
      user_id: session.user.id,
      title,
      description,
      unlock_at: new Date(unlockDate).toISOString(),
      notify_email: session.user.email
    }]);

    if (error) { alert(error.message); return; }
    alert("Capsule created (locked)!");
    window.location.href = "dashboard.html";
  });
}

// --- Dashboard page (expects .capsules-section container) ---
async function initDashboard() {
  const section = document.querySelector(".capsules-section");
  if (!section) return;

  const auth = await requireAuth();
  if (!auth) return;
  const { client, session } = auth;

  const { data, error } = await client
    .from("capsules")
    .select("id,title,unlock_at,created_at")
    .order("created_at", { ascending: false });

  if (error) { section.innerHTML = `<div class="small">${error.message}</div>`; return; }

  section.innerHTML = "";
  (data || []).forEach(c => {
    const unlock = new Date(c.unlock_at);
    const locked = new Date() < unlock;
    const status = locked ? "Locked" : "Unlocked";
    const card = document.createElement("div");
    card.className = "capsule-card";
    card.innerHTML = `
      <h3 class="capsule-title">${c.title}</h3>
      <div class="capsule-meta">
        <p><strong>Unlock Date:</strong> ${unlock.toLocaleString()}</p>
        <p><strong>Status:</strong> ${status}</p>
      </div>
      <div class="capsule-actions">
        <button class="action-btn view-btn" data-id="${c.id}" ${locked ? "disabled" : ""}>View Details</button>
      </div>
    `;
    section.appendChild(card);
  });

  // Hook logout if page uses onclick="logout()"
  window.logout = logout;
}

document.addEventListener("DOMContentLoaded", () => {
  initSignup();
  initLogin();
  initNewCapsule();
  initDashboard();
});