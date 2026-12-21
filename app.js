// GeoExplorer AI - Initial Map

const map = L.map('map').setView([36.19, 5.41], 7);

// Load OpenStreetMap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors',
  maxZoom: 19
}).addTo(map);

// Add a marker for the starting view
L.marker([36.19, 5.41])
  .addTo(map)
  .bindPopup('Welcome to GeoExplorer AI!');

// Get page elements
const startInput = document.getElementById('start');
const destinationInput = document.getElementById('destination');
const modeSelect = document.getElementById('mode');
const searchButton = document.getElementById('searchBtn');
const message = document.getElementById('message');

let markers = [];

// Search for a place using OpenStreetMap
async function findPlace(place) {
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(place)}&limit=1`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Location search failed');
  }

  const data = await response.json();

  if (data.length === 0) {
    throw new Error('Location not found');
  }

  return {
    lat: Number(data[0].lat),
    lon: Number(data[0].lon),
    name: data[0].display_name
  };
}

// Search button
searchButton.addEventListener('click', async () => {
  const start = startInput.value.trim();
  const destination = destinationInput.value.trim();

  if (!start || !destination) {
    message.textContent = 'Please enter both locations.';
    return;
  }

  searchButton.disabled = true;
  message.textContent = 'Searching for locations...';

  try {
    const startPlace = await findPlace(start);

    // Wait before the next geocoding request
    await new Promise(resolve => setTimeout(resolve, 1100));

    const endPlace = await findPlace(destination);

    markers.forEach(marker => map.removeLayer(marker));
    markers = [];

    const startMarker = L.marker([startPlace.lat, startPlace.lon])
      .addTo(map)
      .bindPopup('Start: ' + start);

    const endMarker = L.marker([endPlace.lat, endPlace.lon])
      .addTo(map)
      .bindPopup('Destination: ' + destination);

    markers.push(startMarker, endMarker);

    const bounds = L.latLngBounds(
      [startPlace.lat, startPlace.lon],
      [endPlace.lat, endPlace.lon]
    );

    map.fitBounds(bounds, { padding: [40, 40] });

    message.textContent =
      'Both locations found! Route calculation is the next development step.';

  } catch (error) {
    message.textContent = error.message;
  } finally {
    searchButton.disabled = false;
  }
});
