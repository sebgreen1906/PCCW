async function initPricing() {
  const grid = document.getElementById('pricing-grid');
  try {
    const res = await fetch('data/services.json');
    const services = await res.json();
    grid.innerHTML = services.map(renderServiceCard).join('');
  } catch (err) {
    grid.innerHTML = '<p class="error-text">Could not load services. Please refresh.</p>';
  }
}

function renderServiceCard(service) {
  return `
    <article class="pricing-card">
      <h3>${service.name}</h3>
      <p class="price">£${service.price}${service.priceSuffix || ''}${service.unit ? ' ' + service.unit : ''}${service.unitSuffix || ''}</p>
      <p class="description">${service.description}${service.descriptionSuffix || ''}</p>
    </article>
  `;
}

window.initPricing = initPricing;
