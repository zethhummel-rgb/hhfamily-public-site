// Keep the existing request format and reuse its id if a response is interrupted.
const form = document.querySelector('.formcontent form');
const fallback = document.querySelector('[data-fallback]');
const fields = form.querySelector('fieldset');
const sendLabel = form.querySelector('button span');
const error = form.querySelector('.error');
const status = form.querySelector('.status');
let previous;
let pending = false;

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (pending) return;
  const answers = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
  if (!answers.name) {
    error.textContent = 'Please enter your name.';
    form.elements.namedItem('name').focus();
    return;
  }

  // This form is specifically a request to join. A referral is optional.
  answers.interest = 'yes';
  if (!answers.source) answers.source = 'Not provided (HH website)';
  const payload = JSON.stringify(answers);
  if (previous?.payload !== payload) previous = {payload, id: crypto.randomUUID()};

  pending = true;
  fields.disabled = true;
  form.setAttribute('aria-busy', 'true');
  sendLabel.textContent = 'Sending…';
  status.textContent = 'Sending your request…';
  error.textContent = '';
  fallback.hidden = true;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch(form.dataset.endpoint, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({...answers, requestId: previous.id}),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal
    });
    const result = await response.json();
    if (!response.ok || result.sent !== true) {
      error.textContent = result.error || 'Your request was not confirmed. Please try again.';
      if (response.status === 403 || response.status === 503) fallback.hidden = false;
      return;
    }

    form.reset();
    previous = undefined;
    document.querySelector('.formcontent').hidden = true;
    const success = document.querySelector('.success');
    success.hidden = false;
    success.querySelector('h2').focus({preventScroll: true});
    window.scrollTo({top: 0, behavior: 'instant'});
  } catch {
    error.textContent = 'We couldn’t confirm delivery. Your answers are still here. Try again or contact HH Family below.';
    fallback.hidden = false;
  } finally {
    clearTimeout(timeout);
    fields.disabled = false;
    form.removeAttribute('aria-busy');
    sendLabel.textContent = 'Send my request';
    status.textContent = '';
    pending = false;
  }
});

if (window.crypto?.randomUUID && window.fetch && window.AbortController) {
  fallback.hidden = true;
  form.hidden = false;
}
