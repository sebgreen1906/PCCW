// Set this once the Facebook Page is live, e.g. 'https://www.facebook.com/PoetsCornerCarWash'
const FACEBOOK_PAGE_URL = '';

function initReviews() {
  const container = document.getElementById('reviews-widget');

  if (!FACEBOOK_PAGE_URL) {
    container.innerHTML = '<p class="placeholder-text">Reviews coming soon — check back once our Facebook Page is live.</p>';
    return;
  }

  const fbRoot = document.createElement('div');
  fbRoot.id = 'fb-root';
  document.body.prepend(fbRoot);

  const sdk = document.createElement('script');
  sdk.async = true;
  sdk.defer = true;
  sdk.crossOrigin = 'anonymous';
  sdk.src = 'https://connect.facebook.net/en_GB/sdk.js#xfbml=1&version=v19.0';
  document.body.appendChild(sdk);

  container.innerHTML = `
    <div class="fb-page"
      data-href="${FACEBOOK_PAGE_URL}"
      data-tabs="reviews"
      data-width="500"
      data-height="700"
      data-small-header="false"
      data-adapt-container-width="true">
    </div>
  `;
}

window.initReviews = initReviews;
