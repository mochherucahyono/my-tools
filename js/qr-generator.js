// ==========================================
// QR CODE GENERATOR MULTI-TIPE (js/qr-generator.js)
// ==========================================
(function () {
    function escapeWifiValue(str) {
        return str.replace(/([\\;,:"])/g, '\\$1');
    }

    function normalizePhoneID(raw) {
        let digits = raw.replace(/[^\d+]/g, '');
        if (digits.startsWith('+')) digits = digits.slice(1);
        if (digits.startsWith('0')) digits = '62' + digits.slice(1);
        return digits;
    }

    function toggleQrFields(selectedType) {
        document.querySelectorAll('.qr-field-group').forEach((group) => {
            group.style.display = group.dataset.type === selectedType ? 'block' : 'none';
        });
        const panel = document.getElementById('qrResultPanel');
        if (panel) panel.style.display = 'none';
    }

    function buildQrPayload() {
        const type = document.getElementById('qrTypeSelect')?.value || 'text';

        switch (type) {
            case 'text': {
                const text = document.getElementById('qrTextInput')?.value.trim() || '';
                if (!text) return { error: 'Masukkan teks atau catatan terlebih dahulu.' };
                return { payload: text };
            }

            case 'url': {
                let url = document.getElementById('qrUrlInput')?.value.trim() || '';
                if (!url) return { error: 'Masukkan alamat URL terlebih dahulu.' };
                if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
                return { payload: url };
            }

            case 'vcard': {
                const name = document.getElementById('vcardName')?.value.trim() || '';
                const phone = document.getElementById('vcardPhone')?.value.trim() || '';
                const email = document.getElementById('vcardEmail')?.value.trim() || '';
                const org = document.getElementById('vcardOrg')?.value.trim() || '';

                if (!name || !phone) {
                    return { error: 'Nama lengkap dan nomor telepon wajib diisi untuk vCard.' };
                }

                const parts = name.split(/\s+/);
                const firstName = parts[0] || '';
                const lastName = parts.slice(1).join(' ');

                const lines = [
                    'BEGIN:VCARD',
                    'VERSION:3.0',
                    `N:${lastName};${firstName};;;`,
                    `FN:${name}`,
                    `TEL;TYPE=CELL:${phone}`
                ];
                if (email) lines.push(`EMAIL:${email}`);
                if (org) lines.push(`ORG:${org}`);
                lines.push('END:VCARD');

                return { payload: lines.join('\n') };
            }

            case 'wifi': {
                const ssid = document.getElementById('wifiSsid')?.value.trim() || '';
                const pass = document.getElementById('wifiPass')?.value || '';
                const auth = document.getElementById('wifiAuth')?.value || 'WPA';
                const hidden = document.getElementById('wifiHidden')?.checked ? 'true' : 'false';

                if (!ssid) return { error: 'Nama jaringan WiFi (SSID) wajib diisi.' };
                if (auth !== 'nopass' && !pass) {
                    return { error: 'Masukkan kata sandi WiFi atau pilih keamanan "Tanpa Sandi".' };
                }

                const safeSsid = escapeWifiValue(ssid);
                const safePass = auth === 'nopass' ? '' : escapeWifiValue(pass);
                return { payload: `WIFI:T:${auth};S:${safeSsid};P:${safePass};H:${hidden};;` };
            }

            case 'email': {
                const to = document.getElementById('emailTo')?.value.trim() || '';
                const subject = document.getElementById('emailSubject')?.value.trim() || '';
                const body = document.getElementById('emailBody')?.value.trim() || '';

                if (!to) return { error: 'Alamat email tujuan wajib diisi.' };

                const params = [];
                if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
                if (body) params.push(`body=${encodeURIComponent(body)}`);
                const query = params.length ? `?${params.join('&')}` : '';

                return { payload: `mailto:${to}${query}` };
            }

            case 'sms': {
                const phone = document.getElementById('smsPhone')?.value.trim() || '';
                const msg = document.getElementById('smsMessage')?.value.trim() || '';

                if (!phone) return { error: 'Nomor tujuan SMS wajib diisi.' };
                return { payload: `SMSTO:${phone}:${msg}` };
            }

            case 'whatsapp': {
                const rawPhone = document.getElementById('waPhone')?.value.trim() || '';
                const msg = document.getElementById('waMessage')?.value.trim() || '';
                const phone = normalizePhoneID(rawPhone);

                if (!phone || phone.length < 9) {
                    return { error: 'Masukkan nomor WhatsApp yang valid.' };
                }

                const query = msg ? `?text=${encodeURIComponent(msg)}` : '';
                return { payload: `https://wa.me/${phone}${query}` };
            }

            default:
                return { error: 'Jenis QR Code tidak dikenali.' };
        }
    }

    function generateQRCode() {
        const result = buildQrPayload();
        if (result.error) {
            if (typeof showAlertModal === 'function') {
                showAlertModal('Data Belum Lengkap', result.error, 'warning');
            }
            return;
        }

        const size = parseInt(document.getElementById('qrSizeSelect')?.value, 10) || 240;
        const colorDark = document.getElementById('qrColorInput')?.value || '#0f172a';
        const container = document.getElementById('qrCanvasContainer');
        const panel = document.getElementById('qrResultPanel');

        if (typeof QRCode === 'undefined') {
            if (typeof showAlertModal === 'function') {
                showAlertModal(
                    'Pustaka Belum Siap',
                    'Gagal memuat generator QR Code. Periksa koneksi internet lalu coba lagi.',
                    'danger'
                );
            }
            return;
        }

        if (!container || !panel) return;

        container.innerHTML = '';
        new QRCode(container, {
            text: result.payload,
            width: size,
            height: size,
            colorDark: colorDark,
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.M
        });

        panel.style.display = 'block';
    }

    function downloadQRCode() {
        const container = document.getElementById('qrCanvasContainer');
        if (!container) return;

        const canvas = container.querySelector('canvas');
        const img = container.querySelector('img');
        const type = document.getElementById('qrTypeSelect')?.value || 'qrcode';
        const dataUrl = canvas ? canvas.toDataURL('image/png') : (img?.src || '');

        if (!dataUrl) {
            if (typeof showAlertModal === 'function') {
                showAlertModal('QR Code Belum Dibuat', 'Buat QR Code terlebih dahulu sebelum mengunduh.', 'warning');
            }
            return;
        }

        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `mytools-qr-${type}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    function resetQRForm() {
        document.querySelectorAll('.qr-field-group input, .qr-field-group textarea').forEach((el) => {
            if (el.type === 'checkbox') el.checked = false;
            else el.value = '';
        });

        const typeSelect = document.getElementById('qrTypeSelect');
        const wifiAuth = document.getElementById('wifiAuth');
        const sizeEl = document.getElementById('qrSizeSelect');
        const colorEl = document.getElementById('qrColorInput');
        const container = document.getElementById('qrCanvasContainer');
        const panel = document.getElementById('qrResultPanel');

        if (typeSelect) typeSelect.value = 'text';
        if (wifiAuth) wifiAuth.value = 'WPA';
        if (sizeEl) sizeEl.value = '240';
        if (colorEl) colorEl.value = '#0f172a';
        if (container) container.innerHTML = '';
        if (panel) panel.style.display = 'none';

        toggleQrFields('text');
    }

    document.addEventListener('DOMContentLoaded', function () {
        const typeSelect = document.getElementById('qrTypeSelect');
        if (typeSelect) {
            toggleQrFields(typeSelect.value);
            typeSelect.addEventListener('change', function () {
                toggleQrFields(this.value);
            });
        }

        document.getElementById('generateQrBtn')?.addEventListener('click', generateQRCode);
        document.getElementById('downloadQrBtn')?.addEventListener('click', downloadQRCode);
        document.getElementById('resetQrBtn')?.addEventListener('click', resetQRForm);
    });
})();