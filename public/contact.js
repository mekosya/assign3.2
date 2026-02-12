const form = document.getElementById('contactForm');
const error = document.getElementById('error');

form.addEventListener('submit', (e) => {
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const message = document.getElementById('message').value.trim();

  if (!name || !email || !message) {
    e.preventDefault();
    error.textContent = 'Please fill in all fields.';
  } else {
    error.textContent = '';
  }
});
