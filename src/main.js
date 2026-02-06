import "./style.css";
import { supabase } from "./supabase";

// ---------- UI ----------
document.querySelector("#app").innerHTML = `
  <div class="container">
    <h1>IDK Student Management</h1>

    <div class="card">
      <h2>Add Student</h2>
      <form id="studentForm" class="row">
        <input id="name" placeholder="Student Name" required />
        <input id="phone" placeholder="Phone" />
        <input id="class_batch" placeholder="Class / Batch" />
        <button type="submit">Save</button>
      </form>
      <p id="msg"></p>
    </div>

    <div class="card">
      <h2>Students</h2>
      <button id="refreshBtn">Refresh</button>
      <div id="list"></div>
    </div>
  </div>
`;

// ---------- Functions ----------
const msg = document.getElementById("msg");
const list = document.getElementById("list");

async function loadStudents() {
  msg.textContent = "";
  list.innerHTML = "Loading...";

  const { data, error } = await supabase
    .from("students")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    list.innerHTML = "";
    msg.textContent = "Error loading students: " + error.message;
    return;
  }

  if (!data || data.length === 0) {
    list.innerHTML = "<p>No students yet.</p>";
    return;
  }

  list.innerHTML = data
    .map(
      (s) => `
      <div class="item">
        <div>
          <b>${s.name}</b><br/>
          <small>${s.phone || ""} ${s.class_batch ? " | " + s.class_batch : ""}</small>
        </div>
      </div>
    `
    )
    .join("");
}

document.getElementById("studentForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  msg.textContent = "Saving...";

  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const class_batch = document.getElementById("class_batch").value.trim();

  const { error } = await supabase.from("students").insert([
    {
      name,
      phone: phone || null,
      class_batch: class_batch || null,
    },
  ]);

  if (error) {
    msg.textContent = "Error: " + error.message;
    return;
  }

  msg.textContent = "Saved ✅";
  e.target.reset();
  loadStudents();
});

document.getElementById("refreshBtn").addEventListener("click", loadStudents);

// first load
loadStudents();
