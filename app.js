/* ═══════════════════════════════════════════════
   QUOTECRAFT — APP.JS
   Form ↔ Preview sync, line items, logo upload
═══════════════════════════════════════════════ */

// ── STATE ─────────────────────────────────────
let services = [
  { id: uid(), desc: '', qty: 1, rate: 0 },
  { id: uid(), desc: '', qty: 1, rate: 0 }
];
let logoDataUrl = null;
let currency    = '$';

// ── BOOT ──────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  setDefaultDates();
  renderServices();
  bindFormListeners();
  bindLogoUpload();
  bindThemePicker();
  updatePreview();
});

// ── HELPERS ───────────────────────────────────
function uid() {
  return '_' + Math.random().toString(36).slice(2, 9);
}

function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function fmtDateInput(d) {
  return d.toISOString().split('T')[0];
}

function fmtDateDisplay(str) {
  if (!str) return '—';
  const d = new Date(str + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function hexToRgba(hex, a) {
  const r = parseInt(hex.slice(1,3), 16);
  const g = parseInt(hex.slice(3,5), 16);
  const b = parseInt(hex.slice(5,7), 16);
  return `rgba(${r},${g},${b},${a})`;
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2600);
}

// ── DEFAULT VALUES ────────────────────────────
function setDefaultDates() {
  const today  = new Date();
  const expiry = new Date(today);
  expiry.setDate(today.getDate() + 30);

  document.getElementById('quoteDate').value   = fmtDateInput(today);
  document.getElementById('quoteExpiry').value = fmtDateInput(expiry);

  const num = 'QT-' + (100 + Math.floor(Math.random() * 900));
  document.getElementById('quoteNumber').value = num;
}

// ── FORM LISTENERS ────────────────────────────
function bindFormListeners() {
  const ids = [
    'freelancerName','freelancerTitle','freelancerEmail','freelancerPhone',
    'freelancerWebsite','clientName','clientCompany','clientEmail',
    'quoteNumber','quoteDate','quoteExpiry','taxRate','discountRate','notes'
  ];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', updatePreview);
  });

  const currencyEl = document.getElementById('currency');
  if (currencyEl) {
    currencyEl.addEventListener('change', () => {
      currency = currencyEl.value;
      renderServices(); // refresh amount displays
      updatePreview();
    });
  }
}

// ── LOGO UPLOAD ───────────────────────────────
function bindLogoUpload() {
  const area        = document.getElementById('logoUploadArea');
  const input       = document.getElementById('logoInput');
  const placeholder = document.getElementById('logoPlaceholder');
  const thumb       = document.getElementById('logoPreviewThumb');
  const removeBtn   = document.getElementById('removeLogo');

  area.addEventListener('click', (e) => {
    if (e.target !== removeBtn) input.click();
  });

  input.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      logoDataUrl      = ev.target.result;
      thumb.src        = logoDataUrl;
      thumb.hidden     = false;
      placeholder.hidden = true;
      removeBtn.hidden = false;
      updatePreview();
    };
    reader.readAsDataURL(file);
  });

  removeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    logoDataUrl        = null;
    thumb.src          = '';
    thumb.hidden       = true;
    placeholder.hidden = false;
    removeBtn.hidden   = true;
    input.value        = '';
    updatePreview();
  });
}

// ── THEME PICKER ──────────────────────────────
function bindThemePicker() {
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const color = btn.dataset.color;
      const root  = document.documentElement;
      root.style.setProperty('--accent',       color);
      root.style.setProperty('--accent-light', hexToRgba(color, 0.08));
      root.style.setProperty('--accent-mid',   hexToRgba(color, 0.15));
    });
  });
}

// ── SERVICES RENDER ───────────────────────────
function renderServices() {
  const container = document.getElementById('servicesList');
  container.innerHTML = '';

  services.forEach(svc => {
    const row = document.createElement('div');
    row.className  = 'service-row';
    row.dataset.id = svc.id;

    const amt = (parseFloat(svc.qty) || 0) * (parseFloat(svc.rate) || 0);

    row.innerHTML = `
      <input type="text"   class="svc-desc" placeholder="Service description"   value="${escHtml(svc.desc)}">
      <input type="number" class="svc-qty"  placeholder="1"    value="${svc.qty}"  min="0" step="1">
      <input type="number" class="svc-rate" placeholder="0.00" value="${svc.rate}" min="0" step="0.01">
      <div class="amount-display">${currency}${amt.toFixed(2)}</div>
      <button class="del-service" title="Remove row">×</button>
    `;

    // Bind inputs
    row.querySelector('.svc-desc').addEventListener('input', e => {
      svc.desc = e.target.value;
      updatePreview();
    });
    row.querySelector('.svc-qty').addEventListener('input', e => {
      svc.qty = e.target.value;
      refreshAmount(row, svc);
      updatePreview();
    });
    row.querySelector('.svc-rate').addEventListener('input', e => {
      svc.rate = e.target.value;
      refreshAmount(row, svc);
      updatePreview();
    });
    row.querySelector('.del-service').addEventListener('click', () => {
      if (services.length === 1) {
        showToast('Need at least one service line');
        return;
      }
      services = services.filter(s => s.id !== svc.id);
      renderServices();
      updatePreview();
    });

    container.appendChild(row);
  });
}

function refreshAmount(row, svc) {
  const amt = (parseFloat(svc.qty) || 0) * (parseFloat(svc.rate) || 0);
  const display = row.querySelector('.amount-display');
  if (display) display.textContent = currency + amt.toFixed(2);
}

// Add service button
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('addServiceBtn').addEventListener('click', () => {
    services.push({ id: uid(), desc: '', qty: 1, rate: 0 });
    renderServices();
    updatePreview();
  });
});

// ── CALCULATIONS ──────────────────────────────
function calcTotals() {
  const subtotal    = services.reduce((sum, s) =>
    sum + (parseFloat(s.qty)||0) * (parseFloat(s.rate)||0), 0);
  const discPct     = parseFloat(document.getElementById('discountRate').value) || 0;
  const taxPct      = parseFloat(document.getElementById('taxRate').value)      || 0;
  const discAmt     = subtotal * (discPct / 100);
  const taxable     = subtotal - discAmt;
  const taxAmt      = taxable  * (taxPct  / 100);
  const total       = taxable  + taxAmt;
  return { subtotal, discPct, discAmt, taxPct, taxAmt, total };
}

// ── UPDATE PREVIEW ────────────────────────────
function updatePreview() {
  const v = getFormValues();
  const t = calcTotals();

  // Logo
  const pdfLogo = document.getElementById('pdfLogo');
  if (logoDataUrl) {
    pdfLogo.src    = logoDataUrl;
    pdfLogo.hidden = false;
  } else {
    pdfLogo.hidden = true;
  }

  // Freelancer info
  setText('pdfFreelancerName',    v.freelancerName    || 'Your Name');
  setText('pdfFreelancerTitle',   v.freelancerTitle   || 'Your Title');

  const contactParts = [v.freelancerEmail, v.freelancerPhone].filter(Boolean);
  setText('pdfFreelancerContact', contactParts.join('  ·  ') || 'email@example.com');
  setText('pdfWebsite',           v.freelancerWebsite || '');

  // Quote meta
  setText('pdfQuoteNumber', v.quoteNumber || 'QT-001');
  setText('pdfDate',         fmtDateDisplay(v.quoteDate));
  setText('pdfExpiry',       fmtDateDisplay(v.quoteExpiry));

  // Client
  setText('pdfClientName', v.clientName || 'Client Name');
  const subParts = [v.clientCompany, v.clientEmail].filter(Boolean);
  setText('pdfClientSub',  subParts.join('  ·  ') || '—');

  // Services rows in preview
  const rowContainer = document.getElementById('pdfServiceRows');
  rowContainer.innerHTML = '';
  services.forEach(svc => {
    const amt = (parseFloat(svc.qty)||0) * (parseFloat(svc.rate)||0);
    const row = document.createElement('div');
    row.className = 'pdf-service-row';
    row.innerHTML = `
      <span class="pdf-sr-desc">${escHtml(svc.desc) || '—'}</span>
      <span class="pdf-sr-qty">${parseFloat(svc.qty)||0}</span>
      <span class="pdf-sr-rate">${currency}${parseFloat(svc.rate||0).toFixed(2)}</span>
      <span class="pdf-sr-amount">${currency}${amt.toFixed(2)}</span>
    `;
    rowContainer.appendChild(row);
  });

  // Totals
  setText('pdfSubtotal', currency + t.subtotal.toFixed(2));

  const discRow = document.getElementById('pdfDiscountRow');
  if (t.discPct > 0) {
    discRow.style.display = 'flex';
    setText('pdfDiscountLabel', `Discount (${t.discPct}%)`);
    setText('pdfDiscount', `−${currency}${t.discAmt.toFixed(2)}`);
  } else {
    discRow.style.display = 'none';
  }

  const taxRow = document.getElementById('pdfTaxRow');
  if (t.taxPct > 0) {
    taxRow.style.display = 'flex';
    setText('pdfTaxLabel', `Tax (${t.taxPct}%)`);
    setText('pdfTax', `${currency}${t.taxAmt.toFixed(2)}`);
  } else {
    taxRow.style.display = 'none';
  }

  setText('pdfTotal', currency + t.total.toFixed(2));

  // Notes
  const notes = v.notes.trim();
  const notesSection = document.getElementById('pdfNotesSection');
  if (notes) {
    notesSection.style.display = 'block';
    setText('pdfNotes', notes);
  } else {
    notesSection.style.display = 'none';
  }
}

// ── GET FORM VALUES ───────────────────────────
function getFormValues() {
  const ids = [
    'freelancerName','freelancerTitle','freelancerEmail','freelancerPhone',
    'freelancerWebsite','clientName','clientCompany','clientEmail',
    'quoteNumber','quoteDate','quoteExpiry','taxRate','discountRate','notes'
  ];
  const v = {};
  ids.forEach(id => {
    v[id] = (document.getElementById(id)?.value || '').trim();
  });
  return v;
}
