// ==========================================
// KALKULATOR KEBUTUHAN AIR MINUM (js/water-intake.js)
// ==========================================
(function () {
    function calculateWaterIntake(e) {
        if (e) e.preventDefault();

        const weight = parseFloat(document.getElementById('waterWeight')?.value);
        const exerciseMinutes = parseFloat(document.getElementById('waterExercise')?.value) || 0;
        const climateAddLiters = parseFloat(document.getElementById('waterClimate')?.value) || 0;

        if (isNaN(weight) || weight < 15 || weight > 300) {
            if (typeof showAlertModal === 'function') {
                showAlertModal('Input Tidak Valid', 'Masukkan berat badan yang valid antara 15 hingga 300 kg.', 'warning');
            }
            return;
        }

        if (exerciseMinutes < 0 || exerciseMinutes > 600) {
            if (typeof showAlertModal === 'function') {
                showAlertModal('Input Tidak Valid', 'Durasi olahraga harus antara 0 hingga 600 menit per hari.', 'warning');
            }
            return;
        }

        // Kebutuhan dasar: 33 ml per kg berat badan
        const baseLiters = weight * 0.033;
        // Tambahan aktivitas: ~350 ml (0.35 L) per 30 menit olahraga
        const exerciseLiters = (exerciseMinutes / 30) * 0.35;
        const totalLiters = baseLiters + exerciseLiters + climateAddLiters;
        const totalMl = Math.round(totalLiters * 1000);

        const glasses = Math.ceil(totalMl / 250);
        const bottles = (totalMl / 600).toFixed(1).replace('.', ',');

        document.getElementById('waterLiterValue').textContent = `${totalLiters.toFixed(2).replace('.', ',')} Liter / hari`;
        document.getElementById('waterMlValue').textContent = `${totalMl.toLocaleString('id-ID')} ml`;
        document.getElementById('waterGlassValue').textContent = `${glasses} Gelas`;
        document.getElementById('waterBottleValue').textContent = `${bottles} Botol`;

        document.getElementById('waterBaseValue').textContent = `${Math.round(baseLiters * 1000).toLocaleString('id-ID')} ml`;
        document.getElementById('waterExerciseAddValue').textContent = `+${Math.round(exerciseLiters * 1000).toLocaleString('id-ID')} ml`;
        document.getElementById('waterClimateAddValue').textContent = `+${Math.round(climateAddLiters * 1000).toLocaleString('id-ID')} ml`;

        const emptyState = document.getElementById('waterEmptyState');
        const panel = document.getElementById('waterResultPanel');
        if (emptyState) emptyState.style.display = 'none';
        if (panel) panel.style.display = 'block';
    }

    function resetWaterForm() {
        const form = document.getElementById('waterForm');
        const emptyState = document.getElementById('waterEmptyState');
        const panel = document.getElementById('waterResultPanel');

        if (form) form.reset();
        if (panel) panel.style.display = 'none';
        if (emptyState) emptyState.style.display = 'block';
    }

    document.addEventListener('DOMContentLoaded', function () {
        document.getElementById('waterForm')?.addEventListener('submit', calculateWaterIntake);
        document.getElementById('resetWaterBtn')?.addEventListener('click', resetWaterForm);
    });
})();