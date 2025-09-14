document.getElementById('loginForm').addEventListener('submit', async function(e) {
  e.preventDefault();

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const loginError = document.getElementById('loginError');

  if (!email || !password) {
    loginError.textContent = 'Please fill all fields.';
    return;
  }

  try {
    const res = await fetch('http://localhost:3000/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (res.ok) {
      // Save token and userId in localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('userId', data.userId);
      window.location.href = 'dashboard.html';
    } else {
      loginError.textContent = data.error;
    }
  } catch (err) {
    loginError.textContent = 'Server error. Try again later.';
    console.error(err);
  }
});
