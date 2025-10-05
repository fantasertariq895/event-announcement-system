const subscribeForm = document.getElementById('subscribeForm');
const eventForm = document.getElementById('eventForm');
const subMsg = document.getElementById('subMsg');
const eventMsg = document.getElementById('eventMsg');
const eventsList = document.getElementById('eventsList');

const API = () => (window.API_BASE || "").replace(/\/$/, "");

subscribeForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  subMsg.textContent = "Submitting...";
  try {
    const email = document.getElementById('subEmail').value.trim();
    const res = await fetch(`${API()}/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const data = await res.json();
    subMsg.textContent = data.message || `Status: ${res.status}`;
  } catch (err) {
    subMsg.textContent = 'Error subscribing. See console.'; console.error(err);
  }
});

eventForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  eventMsg.textContent = "Creating event...";
  try {
    const payload = {
      title: document.getElementById('title').value.trim(),
      datetime: document.getElementById('datetime').value,
      location: document.getElementById('location').value.trim(),
      description: document.getElementById('description').value.trim()
    };
    const res = await fetch(`${API()}/new-event`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    eventMsg.textContent = data.message || `Status: ${res.status}`;
    await fetchEvents();
    eventForm.reset();
  } catch (err) {
    eventMsg.textContent = 'Error creating event.'; console.error(err);
  }
});

async function fetchEvents() {
  try {
    const res = await fetch(`${API()}/events`);
    const events = await res.json();
    eventsList.innerHTML = "";
    (events || []).forEach(ev => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${ev.title}</strong><br/>
        ${new Date(ev.datetime).toLocaleString()} • ${ev.location}<br/>
        <span style="color:#9ca3af">${ev.description || ""}</span>`;
      eventsList.appendChild(li);
    });
  } catch (e) {
    console.error('Failed to load events', e);
  }
}

fetchEvents();
