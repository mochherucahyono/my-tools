// ==========================================
// GENERATOR TAUTAN WHATSAPP (js/whatsapp-link.js)
// ==========================================
(function () {
    function normalizeWhatsAppNumber(rawInput) {
        let cleaned = (rawInput || '').replace(/[^\d+]/g, '');
        if (cleaned.startsWith('+')) {
            cleaned = cleaned.slice(1);
        }
        if (cleaned.startsWith('0')) {
            cleaned = '62' + cleaned.slice(1);
        }
        return cleaned;
    }

    function updateCharCount() {
        const msgEl = document.getElementById('waMessageInput');
        const countEl = document.getElementById('waCharCount');
        if (!msgEl || !countEl) return;
        const len = msgEl.value.length;
        countEl.textContent = `${len} karakter`;
    }

    function generateWhatsAppLink(e) {
        if (e) e.preventDefault();

        const rawNumber = document.getElementById('waNumberInput')?.value.trim() || '';
        const message = document.getElementById('waMessageInput')?.value.trim() || '';
        const normalizedNumber = normalizeWhatsAppNumber(rawNumber);

        if (!normalizedNumber || normalizedNumber.length < 9 || normalizedNumber.length > 15) {
            if (typeof showAlertModal === 'function') {
                showAlertModal(
                    'Nomor Tidak Valid',
                    'Masukkan nomor WhatsApp yang valid (minimal 9 digit, contoh: 081234567890 atau 6281234567890).',
                    'warning'
                );
            }
            return;
        }

        const encodedMessage = message ? `?text=${encodeURIComponent(message)}` : '';
        const finalUrl = `https://wa.me/${normalizedNumber}${encodedMessage}`;

        const urlInput = document.getElementById('waGeneratedUrl');
        const numPreview = document.getElementById('waFormattedNumber');
        const msgPreview = document.getElementById('waMessagePreview');
        const openBtn = document.getElementById('openWaLinkBtn');
        const emptyState = document.getElementById('waEmptyState');
        const resultPanel = document.getElementById('waResultPanel');

        if (urlInput) urlInput.value = finalUrl;
        if (numPreview) numPreview.textContent = `+${normalizedNumber}`;
        if (msgPreview) msgPreview.textContent = message || '(Tanpa pesan pembuka)';
        if (openBtn) openBtn.href = finalUrl;

        if (emptyState) emptyState.style.display = 'none';
        if (resultPanel) resultPanel.style.display = 'block';
    }

    async function copyWhatsAppLink() {
        const urlInput = document.getElementById('waGeneratedUrl');
        const copyBtn = document.getElementById('copyWaUrlBtn');
        const value = urlInput?.value || '';

        if (!value) {
            if (typeof showAlertModal === 'function') {
                showAlertModal('Belum Ada Tautan', 'Buat tautan WhatsApp terlebih dahulu sebelum menyalin.', 'warning');
            }
            return;
        }

        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(value);
            } else {
                urlInput.select();
                document.execCommand('copy');
            }

            if (copyBtn) {
                const originalHtml = copyBtn.innerHTML;
                copyBtn.innerHTML = '<i class="fas fa-check me-1"></i> Tersalin';
                setTimeout(() => {
                    copyBtn.innerHTML = originalHtml;
                }, 1800);
            }
        } catch (err) {
            if (typeof showAlertModal === 'function') {
                showAlertModal('Gagal Menyalin', 'Tidak dapat menyalin tautan secara otomatis. Silakan salin manual.', 'danger');
            }
        }
    }

    function resetWhatsAppForm() {
        const form = document.getElementById('waLinkForm');
        const emptyState = document.getElementById('waEmptyState');
        const resultPanel = document.getElementById('waResultPanel');
        const openBtn = document.getElementById('openWaLinkBtn');

        if (form) form.reset();
        if (openBtn) openBtn.href = '#';
        if (resultPanel) resultPanel.style.display = 'none';
        if (emptyState) emptyState.style.display = 'block';
        updateCharCount();
    }

    document.addEventListener('DOMContentLoaded', function () {
        document.getElementById('waLinkForm')?.addEventListener('submit', generateWhatsAppLink);
        document.getElementById('waMessageInput')?.addEventListener('input', updateCharCount);
        document.getElementById('copyWaUrlBtn')?.addEventListener('click', copyWhatsAppLink);
        document.getElementById('resetWaBtn')?.addEventListener('click', resetWhatsAppForm);
        updateCharCount();
    });
})();