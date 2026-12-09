import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = process.env.PORT || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const destinations = [
  {
    id: 'rome',
    name: 'City Rome',
    city: 'Rome',
    country: 'Italy',
    category: 'Popular',
    price: 750,
    duration: '5 Days',
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1000&q=85',
    hero: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1400&q=90',
    temperature: '22°',
    weather: 'Sunny',
    description: 'Walk through centuries of history, discover the Colosseum and enjoy the warm Italian evenings. Rome is a city where every street has a story.',
    amenities: ['Guided tours', 'Free Wi-Fi', 'Airport pickup', 'Breakfast']
  },
  {
    id: 'london',
    name: 'London Eye',
    city: 'London',
    country: 'United Kingdom',
    category: 'Popular',
    price: 1000,
    duration: '5 Days',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1000&q=85',
    hero: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1400&q=90',
    temperature: '25°',
    weather: 'Sunny',
    description: 'Discover the iconic sights of London, from the London Eye to Big Ben. Enjoy riverside walks, historic landmarks and a vibrant city atmosphere.',
    amenities: ['City pass', 'Free Wi-Fi', 'Breakfast', 'Local guide']
  },
  {
    id: 'niagara',
    name: 'Niagara Falls',
    city: 'Ontario',
    country: 'Canada',
    category: 'Latest',
    price: 890,
    duration: '4 Days',
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1489447068241-b3490214e879?auto=format&fit=crop&w=1000&q=85',
    hero: 'https://images.unsplash.com/photo-1489447068241-b3490214e879?auto=format&fit=crop&w=1400&q=90',
    temperature: '18°',
    weather: 'Cloudy',
    description: 'Feel the mist and hear the roar of one of the world’s most famous waterfalls. Explore scenic viewpoints and enjoy a refreshing nature escape.',
    amenities: ['Boat tour', 'Hotel stay', 'Breakfast', 'Transfers']
  },
  {
    id: 'burj',
    name: 'Burj Khalifa',
    city: 'Dubai',
    country: 'United Arab Emirates',
    category: 'Popular',
    price: 1200,
    duration: '6 Days',
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1000&q=85',
    hero: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1400&q=90',
    temperature: '31°',
    weather: 'Clear',
    description: 'See Dubai from a new perspective with unforgettable skyline views, modern architecture, desert experiences and waterfront evenings.',
    amenities: ['Desert safari', 'Hotel stay', 'Transfers', 'Breakfast']
  },
  {
    id: 'paris',
    name: 'Paris Escape',
    city: 'Paris',
    country: 'France',
    category: 'Latest',
    price: 980,
    duration: '4 Days',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=85',
    hero: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=90',
    temperature: '20°',
    weather: 'Partly sunny',
    description: 'Spend a few days among beautiful boulevards, art, cafés and timeless architecture in the city of lights.',
    amenities: ['Museum pass', 'Hotel stay', 'Breakfast', 'Local guide']
  }
];

const sampleSchedule = [
  { id: 'schedule-1', destinationId: 'niagara', title: 'Niagara Falls', country: 'Canada', date: 'Aug 18 – Aug 22', image: destinations[2].image, joined: true },
  { id: 'schedule-2', destinationId: 'burj', title: 'Burj Khalifa', country: 'Dubai', date: 'Sep 04 – Sep 10', image: destinations[3].image, joined: false }
];

const bookings = [];

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'Wanderly API' });
});

app.get('/api/destinations', (_req, res) => {
  res.json({ destinations });
});

app.get('/api/destinations/:id', (req, res) => {
  const destination = destinations.find((item) => item.id === req.params.id);
  if (!destination) return res.status(404).json({ message: 'Destination not found.' });
  res.json({ destination });
});

app.get('/api/schedule', (_req, res) => {
  res.json({ schedule: sampleSchedule });
});

app.post('/api/bookings', (req, res) => {
  const { destinationId, fullName, email, travelDate, travelers } = req.body || {};
  const destination = destinations.find((item) => item.id === destinationId);

  if (!destination) return res.status(400).json({ message: 'Please choose a valid destination.' });
  if (!fullName || !String(fullName).trim()) return res.status(400).json({ message: 'Full name is required.' });
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
    return res.status(400).json({ message: 'Please enter a valid email address.' });
  }
  if (!travelDate || Number.isNaN(Date.parse(travelDate))) {
    return res.status(400).json({ message: 'Please choose a valid travel date.' });
  }
  const guestCount = Number(travelers);
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 12) {
    return res.status(400).json({ message: 'Travelers must be between 1 and 12.' });
  }

  const booking = {
    id: `WDR-${Date.now().toString(36).toUpperCase()}`,
    destinationId,
    destination: destination.name,
    fullName: String(fullName).trim(),
    email: String(email).trim(),
    travelDate,
    travelers: guestCount,
    estimatedTotal: destination.price * guestCount,
    status: 'Request received'
  };

  bookings.push(booking);
  res.status(201).json({
    message: 'Your booking request has been received.',
    booking
  });
});

app.get('/api/bookings', (_req, res) => {
  res.json({ bookings });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Wanderly is running at http://localhost:${PORT}`);
});
