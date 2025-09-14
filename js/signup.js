document.getElementById('signupForm').addEventListener('submit', async function(e) {
  e.preventDefault();

  const email = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value.trim();
  const confirmPassword = document.getElementById('confirmPassword').value.trim();
  const signupError = document.getElementById('signupError');

  if (!email || !password || !confirmPassword) {
    signupError.textContent = 'Please fill all fields.';
    return;
  }

  if (password !== confirmPassword) {
    signupError.textContent = 'Passwords do not match.';
    return;
  }

  try {
    const res = await fetch('http://localhost:3000/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (res.ok) {
      alert('Signup successful! Please login.');
      window.location.href = 'index.html';
    } else {
      signupError.textContent = data.error;
    }
  } catch (err) {
    signupError.textContent = 'Server error. Try again later.';
    console.error(err);
  }
});
