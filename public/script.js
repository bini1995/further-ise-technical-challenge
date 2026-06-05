const form = document.getElementById('leadForm');
const message = document.getElementById('message');

function showMessage(text, type) {
  message.textContent = text;
  message.className = `message ${type}`;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  showMessage('Submitting lead...', 'success');

  const formData = new FormData(form);

  try {
    const response = await fetch('/submit-lead', {
      method: 'POST',
      body: formData
    });

    const result = await response.json();

    if (!response.ok) {
      showMessage(result.message || 'Lead submission failed.', 'error');
      return;
    }

    showMessage(result.message, 'success');
    form.reset();
  } catch (error) {
    showMessage('Unable to submit the lead. Please try again.', 'error');
  }
});
