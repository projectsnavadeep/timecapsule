/* ===== Admin page logic (Supabase) =====
   Admin is the account whose email matches ADMIN_EMAIL.
   Requires scripts.js to define window.supabase and window.SUPABASE_URL / window.SUPABASE_ANON_KEY.
*/
const ADMIN_EMAIL = "noreplydigitaltimecapsule@gmail.com";

(async function () {
  // wait for supabase-js to load (scripts.js injects it)
  function sleep(ms){ return new Promise(r => setTimeout(r, ms)); }

  for (let i=0; i<50; i++){
    if (window.supabase && window.SUPABASE_URL && window.SUPABASE_ANON_KEY) break;
    await sleep(100);
  }

  if (!window.supabase || !window.SUPABASE_URL || !window.SUPABASE_ANON_KEY) {
    alert("Supabase not configured. Open scripts.js and paste your SUPABASE URL + ANON KEY.");
    return;
  }

  const client = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);

  const { data: sess } = await client.auth.getSession();
  if (!sess.session) {
    alert("Please login first.");
    window.location.href = "login.html";
    return;
  }

  const email = sess.session.user.email;
  if (email !== ADMIN_EMAIL) {
    alert("Unauthorized: admin only.");
    window.location.href = "index.html";
    return;
  }

  // Logout
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      await client.auth.signOut();
      window.location.href = "index.html";
    });
  }

  // Load capsules
  const capsulesEl = document.getElementById("capsules");
  const logsEl = document.getElementById("logs");

  const { data: capsules, error: capErr } = await client
    .from("capsules")
    .select("*")
    .order("created_at", { ascending: false });

  if (capErr) {
    if (capsulesEl) capsulesEl.textContent = capErr.message;
  } else {
    if (capsulesEl) {
      capsulesEl.innerHTML = (capsules || []).map(c => {
        const unlock = new Date(c.unlock_at).toLocaleString();
        return `
          <div class="item">
            <div style="font-weight:900;font-size:16px">${c.title || "(no title)"}</div>
            <div class="small">User: ${c.user_id}</div>
            <div class="small">Unlocks: ${unlock}</div>
            <div class="small">Notify: ${c.notify_email || "—"}</div>
          </div>
        `;
      }).join("") || `<div class="small">No capsules yet.</div>`;
    }
  }

  // Load logs (admin-only policy)
  const { data: logs, error: logErr } = await client
    .from("activity_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (logErr) {
    if (logsEl) logsEl.textContent = logErr.message;
  } else {
    if (logsEl) {
      logsEl.innerHTML = (logs || []).map(l => {
        const when = new Date(l.created_at).toLocaleString();
        const meta = l.meta ? JSON.stringify(l.meta) : "";
        return `<div class="item small"><b>${l.event}</b> — ${when}<div class="small">${meta}</div></div>`;
      }).join("") || `<div class="small">No logs yet.</div>`;
    }
  }
})();