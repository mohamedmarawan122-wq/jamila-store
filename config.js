// Store settings. Swap values here, nothing else needs editing.
window.JAMILA = {
  whatsapp: '201224015589',          // international format, no +
  announcement: 'قطع مصنوعة بحب',
  currency: 'ج.م',
  pricesAreTest: true,                // shows the "test prices" note; set false when real prices are in
  // Google Form that collects orders into a Google Sheet (see README).
  form: {
    action: '',                       // https://docs.google.com/forms/d/e/<FORM_ID>/formResponse
    entries: { orderId: '', name: '', phone: '', address: '', notes: '', items: '', total: '' }
  }
};
