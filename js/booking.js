const WHATSAPP_NUMBER = '447547450442';

let bookingServices = [];
let availability = {};

async function initBooking() {
  const form = document.getElementById('booking-form');
  try {
    [bookingServices, availability] = await Promise.all(
      ['data/services.json', 'data/availability.json'].map((url) => fetch(url).then((res) => res.json()))
    );
  } catch (err) {
    form.innerHTML = `<p>Booking form could not load. Please <a href="https://wa.me/${WHATSAPP_NUMBER}">message us on WhatsApp</a>.</p>`;
    return;
  }

  document.getElementById('booking-services').innerHTML = bookingServices.map(renderServiceRow).join('');

  [['date', 'time'], ['backup-date', 'backup-time']].forEach(([dateId, timeId]) => {
    const dateInput = document.getElementById(dateId);
    dateInput.min = toDateValue(new Date());
    dateInput.max = toDateValue(new Date(Date.now() + availability.bookAheadDays * 86400000));
    dateInput.addEventListener('change', () => fillTimes(dateId, timeId));
    fillTimes(dateId, timeId);
  });

  form.addEventListener('input', updateSummary);
  form.addEventListener('submit', sendBooking);
  updateSummary();
}

function renderServiceRow(service) {
  const price = `£${service.price}${service.unit ? ' ' + service.unit : ''}${service.unitSuffix || ''}`;
  // The asterisk points to the large vehicle surcharge note under the price cards.
  const field = service.checkbox
    ? `<label class="booking-check">Add <input type="checkbox" id="qty-${service.id}"></label>`
    : `<label>${service.quantityLabel}${service.largeVehicleSurcharge ? '*' : ''}
         <input type="number" id="qty-${service.id}" min="0" max="20" value="0" inputmode="numeric">
       </label>`;
  return `
    <div class="booking-service">
      <p><strong>${service.name}</strong> <span>${price}</span></p>
      ${field}
    </div>
  `;
}

function readCount(id) {
  const input = document.getElementById(id);
  if (input.type === 'checkbox') return input.checked ? 1 : 0;
  const value = Math.floor(Number(input.value));
  return Math.min(Math.max(value || 0, 0), 20);
}

function selectedServices() {
  return bookingServices
    .map((service) => ({ ...service, quantity: readCount(`qty-${service.id}`) }))
    .filter((service) => service.quantity > 0);
}

// Checkbox services are charged by time, so their rate is shown instead of being added up.
function formatTotal(selected) {
  const counted = selected.filter((s) => !s.checkbox);
  const total = counted.reduce((sum, s) => sum + s.quantity * s.price, 0);
  const rates = selected.filter((s) => s.checkbox).map((s) => `${s.name} at £${s.price} ${s.unit}`);
  if (!rates.length) return `£${total}`;
  return [...(counted.length ? [`£${total}`] : []), ...rates].join(' + ');
}

function updateSummary() {
  const selected = selectedServices();
  document.getElementById('booking-total').textContent = formatTotal(selected);
  document.getElementById('address-field').hidden = !selected.some((s) => s.atCustomerAddress);
  document.getElementById('booking-sent').hidden = true;
}

// Formats in the visitor's local time; toISOString() would shift the date during British Summer Time.
function toDateValue(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function availableTimes(dateValue) {
  const day = new Date(`${dateValue}T00:00`);
  const latestDate = document.getElementById('date').max;
  if (!availability.openDays.includes(day.getDay())) return [];
  if (availability.blockedDates.includes(dateValue) || dateValue > latestDate) return [];

  const toMinutes = (time) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };
  const earliest = Date.now() + availability.minimumNoticeHours * 3600000;

  const times = [];
  for (let m = toMinutes(availability.openTime); m <= toMinutes(availability.lastStartTime); m += availability.slotMinutes) {
    const time = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    if (new Date(`${dateValue}T${time}`).getTime() >= earliest) times.push(time);
  }
  return times;
}

function fillTimes(dateId, timeId) {
  const dateValue = document.getElementById(dateId).value;
  const select = document.getElementById(timeId);
  const times = dateValue ? availableTimes(dateValue) : [];
  let placeholder = 'Choose a time';
  if (!dateValue) placeholder = 'Pick a date first';
  else if (!times.length) placeholder = 'No times on this date';

  select.innerHTML = `<option value="">${placeholder}</option>`
    + times.map((t) => `<option value="${t}">${t}</option>`).join('');
}

function formatSlot(dateValue, time) {
  const date = new Date(`${dateValue}T00:00`).toLocaleDateString('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  });
  return `${date}, ${time}`;
}

function sendBooking(event) {
  event.preventDefault();
  const value = (id) => document.getElementById(id).value.trim();
  const selected = selectedServices();
  const needsAddress = selected.some((s) => s.atCustomerAddress);

  let error = '';
  if (!selected.length) error = 'Choose at least one service.';
  else if (!value('date') || !value('time')) error = 'Choose a preferred date and an available time.';
  else if (value('backup-date') && !value('backup-time')) error = 'Choose a backup time, or clear the backup date.';
  else if (!value('name')) error = 'Enter your name.';
  else if (needsAddress && !value('address')) error = 'Enter the address for the job.';

  document.getElementById('booking-error').textContent = error;
  if (error) return;

  const lines = [
    'New booking request',
    `Name: ${value('name')}`,
    'Services:',
    ...selected.map((s) => s.checkbox
      ? `- ${s.name}`
      : `- ${s.name}: ${s.quantity} ${s.quantityLabel.toLowerCase().slice(0, s.quantity === 1 ? -1 : undefined)} = £${s.quantity * s.price}`),
    `Estimate: ${formatTotal(selected)}`,
    `Preferred: ${formatSlot(value('date'), value('time'))}`,
  ];
  if (value('backup-date')) lines.push(`Backup: ${formatSlot(value('backup-date'), value('backup-time'))}`);
  if (needsAddress) lines.push(`Address: ${value('address')}`);
  if (value('promo')) lines.push(`Discount code: ${value('promo')}`);
  if (value('notes')) lines.push(`Notes: ${value('notes')}`);

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  document.getElementById('booking-link').href = url;
  document.getElementById('booking-sent').hidden = false;
  window.open(url, '_blank', 'noopener');
}

window.initBooking = initBooking;
