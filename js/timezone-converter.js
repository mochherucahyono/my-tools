// ==========================================
// KONVERTER ZONA WAKTU (js/timezone-converter.js)
// ==========================================
(function () {
    const ZONE_LABELS = {
        'Asia/Jakarta': 'WIB (Jakarta)',
        'Asia/Makassar': 'WITA (Makassar / Bali)',
        'Asia/Jayapura': 'WIT (Jayapura)',
        'Asia/Singapore': 'Singapura / KL (SGT/MYT)',
        'Asia/Tokyo': 'Tokyo (JST)',
        'UTC': 'UTC',
        'Europe/London': 'London',
        'America/New_York': 'New York'
    };

    function getZoneOffsetMinutes(timeZone, dateObj) {
        const parts = new Intl.DateTimeFormat('en-US', {
            timeZone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        }).formatToParts(dateObj);

        const map = {};
        parts.forEach((p) => {
            if (p.type !== 'literal') map[p.type] = parseInt(p.value, 10);
        });

        const hour = map.hour === 24 ? 0 : map.hour;
        const asUtcMs = Date.UTC(map.year, map.month - 1, map.day, hour, map.minute, map.second);
        const realUtcMs = Date.UTC(
            dateObj.getUTCFullYear(),
            dateObj.getUTCMonth(),
            dateObj.getUTCDate(),
            dateObj.getUTCHours(),
            dateObj.getUTCMinutes(),
            dateObj.getUTCSeconds()
        );

        return Math.round((asUtcMs - realUtcMs) / 60000);
    }

    function parseLocalDateTimeInZone(dateStr, timeStr, timeZone) {
        const [year, month, day] = dateStr.split('-').map(Number);
        const [hour, minute] = timeStr.split(':').map(Number);

        // Tebakan awal seolah waktu tersebut adalah UTC
        const initialUtc = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
        const offsetMin = getZoneOffsetMinutes(timeZone, initialUtc);

        // Koreksi mundur sesuai offset zona waktu asal
        const correctedUtc = new Date(initialUtc.getTime() - offsetMin * 60000);
        const secondOffsetMin = getZoneOffsetMinutes(timeZone, correctedUtc);

        if (secondOffsetMin !== offsetMin) {
            return new Date(initialUtc.getTime() - secondOffsetMin * 60000);
        }
        return correctedUtc;
    }

    function formatTimeInZone(dateObj, timeZone) {
        return new Intl.DateTimeFormat('id-ID', {
            timeZone,
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).format(dateObj).replace('.', ':');
    }

    function formatDateInZone(dateObj, timeZone) {
        return new Intl.DateTimeFormat('id-ID', {
            timeZone,
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }).format(dateObj);
    }

    function formatShortZoneTime(dateObj, timeZone) {
        const time = formatTimeInZone(dateObj, timeZone);
        const dayMonth = new Intl.DateTimeFormat('id-ID', {
            timeZone,
            day: 'numeric',
            month: 'short'
        }).format(dateObj);
        return `${time} (${dayMonth})`;
    }

    function fillCurrentDateTime() {
        const now = new Date();
        const sourceZone = document.getElementById('tzSourceZone')?.value || 'Asia/Jakarta';

        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: sourceZone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).formatToParts(now);

        const map = {};
        parts.forEach((p) => {
            if (p.type !== 'literal') map[p.type] = p.value;
        });

        const hr = map.hour === '24' ? '00' : map.hour;
        const dateEl = document.getElementById('tzDateInput');
        const timeEl = document.getElementById('tzTimeInput');

        if (dateEl) dateEl.value = `${map.year}-${map.month}-${map.day}`;
        if (timeEl) timeEl.value = `${hr}:${map.minute}`;
    }

    function convertTimeZone(e) {
        if (e) e.preventDefault();

        const sourceZone = document.getElementById('tzSourceZone')?.value || 'Asia/Jakarta';
        const targetZone = document.getElementById('tzTargetZone')?.value || 'Asia/Makassar';
        const dateStr = document.getElementById('tzDateInput')?.value || '';
        const timeStr = document.getElementById('tzTimeInput')?.value || '';

        if (!dateStr || !timeStr) {
            if (typeof showAlertModal === 'function') {
                showAlertModal('Data Belum Lengkap', 'Pilih tanggal dan jam terlebih dahulu sebelum melakukan konversi.', 'warning');
            }
            return;
        }

        const utcDate = parseLocalDateTimeInZone(dateStr, timeStr, sourceZone);
        if (Number.isNaN(utcDate.getTime())) {
            if (typeof showAlertModal === 'function') {
                showAlertModal('Format Tidak Valid', 'Periksa kembali tanggal dan jam yang dimasukkan.', 'warning');
            }
            return;
        }

        const sourceOffset = getZoneOffsetMinutes(sourceZone, utcDate);
        const targetOffset = getZoneOffsetMinutes(targetZone, utcDate);
        const diffHours = (targetOffset - sourceOffset) / 60;

        let diffText = 'Selisih waktu: 0 jam (sama persis)';
        if (diffHours > 0) {
            diffText = `Lebih cepat ${diffHours} jam dibanding ${ZONE_LABELS[sourceZone] || sourceZone}`;
        } else if (diffHours < 0) {
            diffText = `Lebih lambat ${Math.abs(diffHours)} jam dibanding ${ZONE_LABELS[sourceZone] || sourceZone}`;
        }

        document.getElementById('tzTargetLabel').textContent = `Waktu di ${ZONE_LABELS[targetZone] || targetZone}`;
        document.getElementById('tzConvertedTime').textContent = formatTimeInZone(utcDate, targetZone);
        document.getElementById('tzConvertedDate').textContent = formatDateInZone(utcDate, targetZone);
        document.getElementById('tzDiffNote').textContent = diffText;

        document.getElementById('tzCompareWib').textContent = formatShortZoneTime(utcDate, 'Asia/Jakarta');
        document.getElementById('tzCompareWita').textContent = formatShortZoneTime(utcDate, 'Asia/Makassar');
        document.getElementById('tzCompareWit').textContent = formatShortZoneTime(utcDate, 'Asia/Jayapura');
        document.getElementById('tzCompareUtc').textContent = formatShortZoneTime(utcDate, 'UTC');

        const emptyState = document.getElementById('tzEmptyState');
        const panel = document.getElementById('tzResultPanel');
        if (emptyState) emptyState.style.display = 'none';
        if (panel) panel.style.display = 'block';
    }

    function swapZones() {
        const sourceEl = document.getElementById('tzSourceZone');
        const targetEl = document.getElementById('tzTargetZone');
        if (!sourceEl || !targetEl) return;

        const temp = sourceEl.value;
        sourceEl.value = targetEl.value;
        targetEl.value = temp;
    }

    function resetTzForm() {
        const sourceEl = document.getElementById('tzSourceZone');
        const targetEl = document.getElementById('tzTargetZone');
        const emptyState = document.getElementById('tzEmptyState');
        const panel = document.getElementById('tzResultPanel');

        if (sourceEl) sourceEl.value = 'Asia/Jakarta';
        if (targetEl) targetEl.value = 'Asia/Makassar';
        fillCurrentDateTime();

        if (panel) panel.style.display = 'none';
        if (emptyState) emptyState.style.display = 'block';
    }

    document.addEventListener('DOMContentLoaded', function () {
        fillCurrentDateTime();
        document.getElementById('tzForm')?.addEventListener('submit', convertTimeZone);
        document.getElementById('swapTzBtn')?.addEventListener('click', swapZones);
        document.getElementById('nowTzBtn')?.addEventListener('click', fillCurrentDateTime);
        document.getElementById('resetTzBtn')?.addEventListener('click', resetTzForm);
    });
})();