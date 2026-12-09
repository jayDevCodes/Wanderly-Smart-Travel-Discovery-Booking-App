'use strict';

const state = {
  destinations: [],
  schedule: [],
  selected: null,
  filter: 'Popular',
  query: '',
  saved: JSON.parse(localStorage.getItem('wanderly-saved') || '[]'),
  showAll: false
};

const $ = (selector) => document.querySelector(selector);
const destinationTrack = $('#destinationTrack');
const scheduleList = $('#scheduleList');
const toast = $('#toast');

function money(value) {
  return '₹' + Number(value).toLocaleString('en-IN');
}

function safeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function notify(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(notify.timer);
  notify.timer = window.setTimeout(() => toast.classList.remove('visible'), 2700);
}

async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Unable to load travel information.');
  return response.json();
}

async function initializeApp() {
  try {
    const [destinationData, scheduleData] = await Promise.all([
      getJSON('/api/destinations'),
      getJSON('/api/schedule')
    ]);
    state.destinations = destinationData.destinations;
    state.schedule = scheduleData.schedule;
    state.selected = state.destinations.find((item) => item.id === 'london') || state.destinations[0];
    renderDestinations();
    renderSchedule();
    renderDetails();
  } catch (error) {
    destinationTrack.innerHTML = '<div class="loading-card">Could not load places. Please refresh the page.</div>';
    notify(error.message);
  }
}

function getFilteredDestinations() {
  const term = state.query.trim().toLowerCase();
  let list = state.destinations.filter((item) => {
    const matchesTab = state.filter === 'All' || item.category === state.filter;
    const matchesQuery = !term || [item.name, item.city, item.country].some((value) => value.toLowerCase().includes(term));
    return matchesTab && matchesQuery;
  });
  if (!state.showAll) list = list.slice(0, 4);
  return list;
}

function renderDestinations() {
  const items = getFilteredDestinations();
  if (!items.length) {
    destinationTrack.innerHTML = '<div class="loading-card">No places found. Try another search.</div>';
    return;
  }

  destinationTrack.innerHTML = items.map((item) => {
    const isSaved = state.saved.includes(item.id);
    const isSelected = state.selected?.id === item.id;
    return `
      <article class="destination-card ${isSelected ? 'selected' : ''}" data-destination="${safeText(item.id)}" tabindex="0" role="button" aria-label="View ${safeText(item.name)} details">
        <div class="destination-card-top">
          <img class="destination-image" src="${safeText(item.image)}" alt="${safeText(item.name)}" loading="lazy">
          <button class="destination-save ${isSaved ? 'saved' : ''}" data-save="${safeText(item.id)}" aria-label="${isSaved ? 'Remove saved place' : 'Save place'}">${isSaved ? '♥' : '♡'}</button>
        </div>
        <h4>${safeText(item.name)}</h4>
        <div class="destination-card-footer">
          <span><b class="pin">●</b>${safeText(item.city)}</span>
          <span class="destination-price">${money(item.price)}</span>
        </div>
      </article>`;
  }).join('');
}

function renderSchedule() {
  if (!state.schedule.length) {
    scheduleList.innerHTML = '<div class="schedule-item"><div class="schedule-info"><strong>No trips added yet</strong><span>Choose a destination and book your next adventure.</span></div></div>';
    return;
  }

  scheduleList.innerHTML = state.schedule.map((trip) => `
    <article class="schedule-item">
      <img src="${safeText(trip.image)}" alt="${safeText(trip.title)}" loading="lazy">
      <div class="schedule-info"><strong>${safeText(trip.title)}</strong><span>● ${safeText(trip.country)} · ${safeText(trip.date)}</span></div>
      <button class="join-button ${trip.joined ? 'joined' : ''}" data-join="${safeText(trip.id)}">${trip.joined ? 'Joined ✓' : 'Join trip'}</button>
    </article>`
  ).join('');
}

function renderDetails() {
  const item = state.selected;
  if (!item) return;
  $('#detailImage').src = item.hero || item.image;
  $('#detailImage').alt = item.name + ' destination';
  $('#detailTemp').textContent = item.temperature;
  $('#detailWeather').textContent = item.weather;
  $('#detailCity').textContent = item.city;
  $('#detailCountry').textContent = item.country;
  $('#detailName').textContent = item.name;
  $('#detailPrice').textContent = money(item.price);
  $('#detailDuration').textContent = item.duration;
  $('#detailRating').textContent = item.rating.toFixed(1) + ' out of 5';
  $('#detailDescription').textContent = item.description;
  $('#saveButton').classList.toggle('saved', state.saved.includes(item.id));
  $('#saveButton').setAttribute('aria-label', state.saved.includes(item.id) ? 'Remove saved destination' : 'Save destination');
  $('#modalImage').src = item.image;
  $('#modalDestination').textContent = item.name;
  $('#modalMeta').textContent = item.city + ' · ' + item.duration;
  $('#modalPrice').textContent = money(item.price);
  $('#bookingTitle').textContent = 'Book your trip';
  renderDestinations();
}

function selectDestination(id) {
  const destination = state.destinations.find((item) => item.id === id);
  if (!destination) return;
  state.selected = destination;
  renderDetails();
  if (window.matchMedia('(max-width: 700px)').matches) {
    $('#destinationDetail').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function toggleSaved(id) {
  const exists = state.saved.includes(id);
  state.saved = exists ? state.saved.filter((savedId) => savedId !== id) : [...state.saved, id];
  localStorage.setItem('wanderly-saved', JSON.stringify(state.saved));
  renderDestinations();
  if (state.selected?.id === id) {
    $('#saveButton').classList.toggle('saved', !exists);
    $('#saveButton').setAttribute('aria-label', exists ? 'Save destination' : 'Remove saved destination');
  }
  notify(exists ? 'Removed from your saved places' : 'Added to your saved places');
}

function updateFilter(filter) {
  state.filter = filter;
  document.querySelectorAll('.place-tab').forEach((button) => {
    const active = button.dataset.filter === filter;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });
  renderDestinations();
}

function openBooking() {
  if (!state.selected) return;
  $('#bookingModal').hidden = false;
  $('#formMessage').textContent = '';
  const dateInput = $('#bookingForm').elements.travelDate;
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateInput.min = localDate;
  dateInput.value = '';
  $('#bookingForm').elements.fullName.focus();
}

function closeBooking() {
  $('#bookingModal').hidden = true;
}

async function submitBooking(event) {
  event.preventDefault();
  if (!state.selected) return;
  const form = event.currentTarget;
  const submitButton = form.querySelector('button[type="submit"]');
  const formData = new FormData(form);
  const payload = {
    destinationId: state.selected.id,
    fullName: formData.get('fullName'),
    email: formData.get('email'),
    travelDate: formData.get('travelDate'),
    travelers: Number(formData.get('travelers'))
  };

  submitButton.disabled = true;
  submitButton.textContent = 'Sending request...';
  $('#formMessage').textContent = '';

  try {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Booking could not be submitted.');
    $('#formMessage').textContent = result.message + ' Reference: ' + result.booking.id;
    form.reset();
    notify('Your trip request has been received!');
    window.setTimeout(closeBooking, 2400);
  } catch (error) {
    $('#formMessage').textContent = error.message;
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Send booking request <span>→</span>';
  }
}

function bindEvents() {
  document.querySelectorAll('.place-tab').forEach((button) => {
    button.addEventListener('click', () => updateFilter(button.dataset.filter));
  });

  $('#searchForm').addEventListener('submit', (event) => event.preventDefault());
  $('#searchInput').addEventListener('input', (event) => {
    state.query = event.target.value;
    renderDestinations();
  });

  $('#destinationTrack').addEventListener('click', (event) => {
    const saveButton = event.target.closest('[data-save]');
    if (saveButton) {
      event.stopPropagation();
      toggleSaved(saveButton.dataset.save);
      return;
    }
    const card = event.target.closest('[data-destination]');
    if (card) selectDestination(card.dataset.destination);
  });

  $('#destinationTrack').addEventListener('keydown', (event) => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-destination]')) {
      event.preventDefault();
      selectDestination(event.target.dataset.destination);
    }
  });

  $('#saveButton').addEventListener('click', () => {
    if (state.selected) toggleSaved(state.selected.id);
  });

  $('#bookButton').addEventListener('click', openBooking);
  $('#closeModal').addEventListener('click', closeBooking);
  $('#bookingModal').addEventListener('click', (event) => {
    if (event.target === $('#bookingModal')) closeBooking();
  });
  $('#bookingForm').addEventListener('submit', submitBooking);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeBooking();
  });

  $('#showAllButton').addEventListener('click', () => {
    state.showAll = !state.showAll;
    $('#showAllButton').innerHTML = state.showAll ? 'Show less <span>⌃</span>' : 'Show more <span>›</span>';
    renderDestinations();
  });

  $('#filterButton').addEventListener('click', () => {
    const next = state.filter === 'Popular' ? 'Latest' : state.filter === 'Latest' ? 'All' : 'Popular';
    updateFilter(next);
    notify('Showing ' + next.toLowerCase() + ' destinations');
  });

  $('#scheduleMoreButton').addEventListener('click', () => {
    $('#scheduleList').scrollIntoView({ behavior: 'smooth', block: 'center' });
    notify('Here are your upcoming trip plans');
  });

  $('#scheduleList').addEventListener('click', (event) => {
    const button = event.target.closest('[data-join]');
    if (!button) return;
    const trip = state.schedule.find((item) => item.id === button.dataset.join);
    if (!trip) return;
    trip.joined = !trip.joined;
    renderSchedule();
    notify(trip.joined ? 'Trip added to your schedule' : 'Trip removed from your schedule');
  });

  document.querySelectorAll('.bottom-nav-item').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.bottom-nav-item').forEach((item) => item.classList.toggle('active', item === button));
      const view = button.dataset.view;
      if (view === 'explore') {
        $('#searchInput').value = '';
        state.query = '';
        updateFilter('Popular');
        $('#explore').scrollIntoView({ behavior: 'smooth' });
      } else if (view === 'schedule') {
        $('#schedule').scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (view === 'saved') {
        const saved = state.destinations.filter((item) => state.saved.includes(item.id));
        if (!saved.length) notify('Save a destination to see it here');
        else {
          state.filter = 'All';
          state.query = '';
          $('#searchInput').value = '';
          document.querySelectorAll('.place-tab').forEach((tab) => {
            const active = tab.dataset.filter === 'All';
            tab.classList.toggle('active', active);
            tab.setAttribute('aria-selected', String(active));
          });
          state.showAll = true;
          renderDestinations();
          destinationTrack.innerHTML = saved.map((item) => {
            const isSelected = state.selected?.id === item.id;
            return `<article class="destination-card ${isSelected ? 'selected' : ''}" data-destination="${safeText(item.id)}" tabindex="0" role="button"><div class="destination-card-top"><img class="destination-image" src="${safeText(item.image)}" alt="${safeText(item.name)}"><button class="destination-save saved" data-save="${safeText(item.id)}">♥</button></div><h4>${safeText(item.name)}</h4><div class="destination-card-footer"><span><b class="pin">●</b>${safeText(item.city)}</span><span class="destination-price">${money(item.price)}</span></div></article>`;
          }).join('');
          notify('Showing your saved places');
        }
      } else {
        notify('Profile preview — welcome, Vani!');
      }
    });
  });

  $('#profileButton').addEventListener('click', () => notify('Profile preview — welcome, Vani!'));
  $('#notificationButton').addEventListener('click', () => notify('You are all caught up! Happy travels.'));
  $('#menuButton').addEventListener('click', () => {
    document.querySelector('.desktop-nav').classList.toggle('mobile-open');
    $('#menuButton').setAttribute('aria-expanded', String(document.querySelector('.desktop-nav').classList.contains('mobile-open')));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  bindEvents();
  initializeApp();
});
