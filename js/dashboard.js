const token = localStorage.getItem('token');
const userId = localStorage.getItem('userId');

if (!token) {
  window.location.href = 'index.html'; // redirect if not logged in
}

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('userId');
  window.location.href = 'index.html';
});

// --- Update Profile ---
document.getElementById('profileForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  const formData = new FormData(this);

  try {
    const res = await fetch('http://localhost:3000/profile', {
      method: 'POST',
      headers: { 'Authorization': token },
      body: formData
    });
    const data = await res.json();

    if (res.ok) {
      alert(data.message);

      // Display profile photo
      if (data.profile_photo) {
        document.getElementById('profilePhotoPreview').src = data.profile_photo;
      } else if (formData.get('userPhoto')) {
        const file = formData.get('userPhoto');
        const reader = new FileReader();
        reader.onload = () => {
          document.getElementById('profilePhotoPreview').src = reader.result;
        };
        reader.readAsDataURL(file);
      }
    } else {
      alert(data.error);
    }
  } catch (err) {
    alert('Server error. Try again later.');
    console.error(err);
  }
});

// --- Add Trip ---
document.getElementById('tripForm').addEventListener('submit', async function(e) {
  e.preventDefault();

  const tripForm = document.getElementById('tripForm');
  const formData = new FormData();

  formData.append('fromPlace', tripForm.querySelector('#fromPlace').value.trim());
  formData.append('toPlace', tripForm.querySelector('#toPlace').value.trim());
  formData.append('travelMode', tripForm.querySelector('#travelMode').value);
  formData.append('tripDetails', tripForm.querySelector('#tripDetails').value.trim());

  const files = tripForm.querySelector('#tripPhoto').files;
  for (let i = 0; i < files.length; i++) {
    formData.append('tripPhoto', files[i]);
  }

  try {
    const res = await fetch('http://localhost:3000/trips', {
      method: 'POST',
      headers: { 'Authorization': token },
      body: formData
    });
    const data = await res.json();
    if (res.ok) {
      alert(data.message);
      tripForm.reset();
      loadTrips();
    } else {
      alert(data.error);
    }
  } catch (err) {
    alert('Server error. Try again later.');
    console.error(err);
  }
});

// --- Fetch Trips ---
async function loadTrips() {
  try {
    const res = await fetch('http://localhost:3000/trips', {
      headers: { 'Authorization': token }
    });
    const trips = await res.json();
    const tbody = document.querySelector('#tripTable tbody');
    tbody.innerHTML = '';

    trips.forEach(trip => {
      const photos = JSON.parse(trip.trip_photos || '[]')
        .map(p => `<img src="${p}" width="50" style="margin:2px;border-radius:5px;">`)
        .join('');

      tbody.innerHTML += `
        <tr>
          <td>${trip.from_place || ''}</td>
          <td>${trip.to_place || ''}</td>
          <td>${trip.travel_mode || ''}</td>
          <td>${trip.trip_details || ''}</td>
          <td>${photos || 'No Photo'}</td>
          <td>Actions</td>
        </tr>
      `;
    });
  } catch (err) {
    console.error('Failed to load trips:', err);
  }
}

loadTrips(); // load trips on page load
