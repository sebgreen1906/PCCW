const SERVICES_CALENDLY_MAP = {};

async function initBooking() {
  const res = await fetch('data/services.json');
  const services = await res.json();

  const select = document.getElementById('serviceSelect');
  select.innerHTML = services.map((s) => `<option value="${s.calendlySlug}">${s.name}</option>`).join('');

  services.forEach((s) => {
    SERVICES_CALENDLY_MAP[s.calendlySlug] = s.calendlyUrl;
  });

  loadCalendlyScript(() => {
    renderCalendlyWidget(select.value);
  });

  select.addEventListener('change', () => {
    renderCalendlyWidget(select.value);
  });
}

function loadCalendlyScript(callback) {
  if (window.Calendly) return callback();
  const script = document.createElement('script');
  script.src = 'https://assets.calendly.com/assets/external/widget.js';
  script.async = true;
  script.onload = callback;
  document.body.appendChild(script);
}

function renderCalendlyWidget(slug) {
  const container = document.getElementById('calendly-embed');
  const url = SERVICES_CALENDLY_MAP[slug];
  container.innerHTML = '';

  // Falls back to a placeholder until real Calendly event URLs replace the
  // "YOUR-CALENDLY-USERNAME" placeholders in data/services.json.
  if (!url || url.includes('YOUR-CALENDLY-USERNAME')) {
    container.innerHTML = '<p class="placeholder-text">Booking calendar coming soon — Calendly link not yet connected.</p>';
    return;
  }

  window.Calendly.initInlineWidget({ url, parentElement: container });
}

window.initBooking = initBooking;
