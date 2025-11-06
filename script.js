// 🌍 Change this when deployed
const API_URL = "https://travel-feedback-and-analyzer-backend.onrender.com";

// 📝 Handle Feedback Form
const feedbackForm = document.getElementById("feedbackForm");
if (feedbackForm) {
  feedbackForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(feedbackForm).entries());
    data.rating = parseInt(data.rating);

    const res = await fetch(`${API_URL}/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const msg = document.getElementById("msg");
    if (res.ok) {
      msg.textContent = "✅ Feedback submitted successfully!";
      feedbackForm.reset();
    } else {
      msg.textContent = "❌ Failed to submit feedback.";
    }
  });
}

// 🔐 Handle Login
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(loginForm).entries());
    const res = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await res.json();

    const msg = document.getElementById("loginMsg");
    if (result.success) {
      msg.textContent = "✅ Login successful!";
      setTimeout(() => (window.location.href = "feedback.html"), 1000);
    } else {
      msg.textContent = "❌ Invalid credentials.";
    }
  });
}

// 📊 Load Analytics + Feedbacks for Admin
async function loadDashboard() {
  const statsRes = await fetch(`${API_URL}/analytics`);
  const stats = await statsRes.json();

  document.getElementById("total").textContent = stats.totalFeedbacks;
  document.getElementById("avg").textContent = stats.averageRating.toFixed(1);
  document.getElementById("popular").textContent = stats.mostPopularDestination;

  const feedbackRes = await fetch(`${API_URL}/feedback`);
  const feedbacks = await feedbackRes.json();
  const tbody = document.querySelector("#feedbackTable tbody");
  tbody.innerHTML = "";
  feedbacks.forEach(f => {
    const row = `<tr>
      <td>${f.name}</td>
      <td>${f.from}</td>
      <td>${f.to}</td>
      <td>${f.dateOfTravel}</td>
      <td>${f.feedback}</td>
      <td>${f.rating}</td>
    </tr>`;
    tbody.innerHTML += row;
  });

  // Draw rating distribution chart
  const ctx = document.getElementById("ratingChart");
  new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["⭐1", "⭐2", "⭐3", "⭐4", "⭐5"],
      datasets: [{
        label: "Number of Ratings",
        data: stats.ratingDistribution,
      }]
    }
  });
}

if (window.location.pathname.endsWith("feedback.html")) {
  loadDashboard();
  setInterval(loadDashboard, 5000); // auto-refresh
}
