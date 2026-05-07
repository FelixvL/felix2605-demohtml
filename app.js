const STORAGE_KEY = 'eurotrip_travels';

const defaultTrips = [
  {
    id: 'ams-1',
    city: 'Amsterdam',
    country: 'Nederland',
    price: 399,
    days: 3,
    departure: '2026-06-12',
    description: 'Verken de grachten, musea en gezellige buurten met een gids.'
  },
  {
    id: 'par-1',
    city: 'Parijs',
    country: 'Frankrijk',
    price: 699,
    days: 5,
    departure: '2026-07-03',
    description: 'Bezoek de Eiffeltoren, het Louvre en geniet van Franse gastronomie.'
  },
  {
    id: 'lis-1',
    city: 'Lissabon',
    country: 'Portugal',
    price: 549,
    days: 4,
    departure: '2026-08-18',
    description: 'Ontdek historische wijken, tramritten en uitzichtpunten over de stad.'
  }
];

function loadTrips() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultTrips));
    return [...defaultTrips];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...defaultTrips];
  } catch {
    return [...defaultTrips];
  }
}

function saveTrips(trips) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
}

function formatPrice(amount) {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR'
  }).format(amount);
}

function formatDate(isoDate) {
  return new Intl.DateTimeFormat('nl-NL', { dateStyle: 'long' }).format(new Date(isoDate));
}

function renderTripCards(container, trips, onClick) {
  if (!container) return;
  container.innerHTML = '';

  if (!trips.length) {
    container.innerHTML = '<p class="empty-state">Nog geen reizen beschikbaar.</p>';
    return;
  }

  trips.forEach((trip) => {
    const card = document.createElement('article');
    card.className = 'trip-card';
    card.innerHTML = `
      <h3>${trip.city}, ${trip.country}</h3>
      <p class="meta">${trip.days} dagen · Vertrek: ${formatDate(trip.departure)}</p>
      <p><strong>${formatPrice(Number(trip.price))}</strong> per persoon</p>
    `;

    if (onClick) {
      card.addEventListener('click', () => onClick(trip));
    }

    container.appendChild(card);
  });
}

function renderDetails(trip) {
  const details = document.getElementById('travelDetails');
  if (!details || !trip) return;

  details.innerHTML = `
    <h3>${trip.city}, ${trip.country}</h3>
    <p><strong>Prijs:</strong> ${formatPrice(Number(trip.price))} per persoon</p>
    <p><strong>Duur:</strong> ${trip.days} dagen</p>
    <p><strong>Vertrek:</strong> ${formatDate(trip.departure)}</p>
    <p>${trip.description}</p>
  `;
}

function setupHomePage() {
  const list = document.getElementById('travelList');
  if (!list) return;

  const trips = loadTrips();
  renderTripCards(list, trips, renderDetails);
}

function setupEditPage() {
  const form = document.getElementById('tripForm');
  const previewList = document.getElementById('previewList');
  const message = document.getElementById('message');
  if (!form || !previewList || !message) return;

  let trips = loadTrips();
  renderTripCards(previewList, trips);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);

    const trip = {
      id: crypto.randomUUID(),
      city: String(data.get('city')).trim(),
      country: String(data.get('country')).trim(),
      price: Number(data.get('price')),
      days: Number(data.get('days')),
      departure: String(data.get('departure')),
      description: String(data.get('description')).trim()
    };

    trips = [trip, ...trips];
    saveTrips(trips);
    renderTripCards(previewList, trips);

    form.reset();
    message.textContent = `Reis naar ${trip.city} is aangemaakt.`;
  });
}

setupHomePage();
setupEditPage();
