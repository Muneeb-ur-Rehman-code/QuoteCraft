/* ═══════════════════════════════════════════════
   QUOTECRAFT — PDF.JS
   PDF generation via html2canvas + jsPDF
═══════════════════════════════════════════════ */

document.getElementById('downloadBtn').addEventListener('click', generatePDF);

async function generatePDF() {
  const btn          = document.getElementById('downloadBtn');
  const originalHTML = btn.innerHTML;

  try {
    btn.innerHTML = '<span class="btn-icon">⏳</span> Generating…';
    btn.disabled  = true;

    const paper = document.getElementById('previewPaper');

    // Temporarily lift scroll constraints for full capture
    const prevOverflow  = paper.style.overflow;
    const prevMaxHeight = paper.style.maxHeight;
    paper.style.overflow  = 'visible';
    paper.style.maxHeight = 'none';

    await document.fonts.ready; // ensure fonts rendered

    const canvas = await html2canvas(paper, {
      scale:           2.5,
      useCORS:         true,
      allowTaint:      false,
      backgroundColor: '#FEFCF9',
      logging:         false,
      scrollX:         0,
      scrollY:         0,
      windowWidth:     paper.scrollWidth,
      windowHeight:    paper.scrollHeight
    });

    // Restore
    paper.style.overflow  = prevOverflow;
    paper.style.maxHeight = prevMaxHeight;

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit:        'mm',
      format:      'a4'
    });

    const PAGE_W = pdf.internal.pageSize.getWidth();  // 210mm
    const PAGE_H = pdf.internal.pageSize.getHeight(); // 297mm

    const imgW = PAGE_W;
    const imgH = (canvas.height * PAGE_W) / canvas.width;
    const imgData = canvas.toDataURL('image/png', 1.0);

    if (imgH <= PAGE_H) {
      // Single page — center vertically if short
      pdf.addImage(imgData, 'PNG', 0, 0, imgW, imgH);
    } else {
      // Multi-page split
      let offsetMm  = 0;
      let remaining = imgH;

      while (remaining > 0.5) {
        const sliceMm = Math.min(PAGE_H, remaining);
        const slicePx = Math.round((sliceMm / imgH) * canvas.height);
        const startPx = Math.round((offsetMm / imgH) * canvas.height);

        const sliceCanvas        = document.createElement('canvas');
        sliceCanvas.width        = canvas.width;
        sliceCanvas.height       = slicePx;
        const ctx = sliceCanvas.getContext('2d');
        ctx.drawImage(canvas, 0, startPx, canvas.width, slicePx, 0, 0, canvas.width, slicePx);

        if (offsetMm > 0) pdf.addPage();
        pdf.addImage(sliceCanvas.toDataURL('image/png'), 'PNG', 0, 0, imgW, sliceMm);

        offsetMm  += sliceMm;
        remaining -= sliceMm;
      }
    }

    // Build filename from form values
    const clientRaw  = document.getElementById('clientName').value.trim()  || 'Client';
    const quoteRaw   = document.getElementById('quoteNumber').value.trim() || 'Quote';
    const clientSlug = clientRaw.replace(/[^a-zA-Z0-9]/g, '-').replace(/-+/g, '-');
    const filename   = `${quoteRaw}-${clientSlug}.pdf`;

    pdf.save(filename);
    showToast('PDF downloaded successfully!');

  } catch (err) {
    console.error('[QuoteCraft] PDF generation error:', err);
    showToast('Something went wrong. Please try again.');
  } finally {
    btn.innerHTML = originalHTML;
    btn.disabled  = false;
  }
}
