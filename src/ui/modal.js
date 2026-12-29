// Booking modal & dimensioned floor plan lightbox
export function createModals() {
  // Floor plan lightbox
  const planModal = document.getElementById('plan-modal');
  const btnPlan = document.getElementById('btn-blueprint');
  const planClose = document.getElementById('plan-close');
  const planBackdrop = document.getElementById('plan-backdrop');

  const openPlan = () => planModal.classList.remove('hidden');
  const closePlan = () => planModal.classList.add('hidden');
  btnPlan.addEventListener('click', openPlan);
  planClose.addEventListener('click', closePlan);
  planBackdrop.addEventListener('click', closePlan);

  // Booking modal
  const bkModal = document.getElementById('booking-modal');
  const btnBook = document.getElementById('btn-book');
  const bkClose = document.getElementById('bk-close');
  const bkBackdrop = document.getElementById('bk-backdrop');
  const form = document.getElementById('booking-form');
  const errorEl = document.getElementById('bk-error');
  const successEl = document.getElementById('bk-success');
  const successMsg = document.getElementById('bk-success-msg');
  const doneBtn = document.getElementById('bk-done');

  // Default preferred date to tomorrow
  const dateInput = document.getElementById('bk-date');
  const tomorrow = new Date(Date.now() + 86400000);
  dateInput.value = tomorrow.toISOString().split('T')[0];

  const openBooking = () => {
    bkModal.classList.remove('hidden');
    form.classList.remove('hidden');
    successEl.classList.add('hidden');
    errorEl.classList.add('hidden');
  };
  const closeBooking = () => bkModal.classList.add('hidden');

  btnBook.addEventListener('click', openBooking);
  bkClose.addEventListener('click', closeBooking);
  bkBackdrop.addEventListener('click', closeBooking);
  doneBtn.addEventListener('click', closeBooking);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('bk-name').value.trim();
    const phone = document.getElementById('bk-phone').value.trim();
    const email = document.getElementById('bk-email').value.trim();
    const date = dateInput.value;
    const slot = document.getElementById('bk-slot').value;

    if (!name || !phone || !email || !date) {
      errorEl.classList.remove('hidden');
      return;
    }
    errorEl.classList.add('hidden');
    successMsg.textContent = `Thank you, ${name}. Your private site visit request for ${date} (${slot}) has been logged.`;
    form.classList.add('hidden');
    successEl.classList.remove('hidden');
  });

  // Escape key closes any open modal
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePlan();
      closeBooking();
      document.getElementById('room-modal').classList.add('hidden');
    }
  });

  return { openPlan, closePlan, openBooking, closeBooking };
}
