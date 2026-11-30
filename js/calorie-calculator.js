// ==========================================
// KALKULATOR KALORI HARIAN - BMR & TDEE (js/calorie-calculator.js)
// ==========================================
(function () {
    let selectedGender = 'male';

    function formatNumber(num) {
        return Math.round(num).toLocaleString('id-ID');
    }

    function setGender(gender) {
        selectedGender = gender;
        const maleBtn = document.getElementById('genderMaleBtn');
        const femaleBtn = document.getElementById('genderFemaleBtn');

        if (!maleBtn || !femaleBtn) return;

        if (gender === 'female') {
            maleBtn.className = 'btn btn-soft-secondary flex-fill';
            femaleBtn.className = 'btn btn-accent flex-fill active';
        } else {
            maleBtn.className = 'btn btn-accent flex-fill active';
            femaleBtn.className = 'btn btn-soft-secondary flex-fill';
        }
    }

    function calculateCalories(e) {
        if (e) e.preventDefault();

        const age = parseFloat(document.getElementById('calAge')?.value);
        const weight = parseFloat(document.getElementById('calWeight')?.value);
        const height = parseFloat(document.getElementById('calHeight')?.value);
        const activity = parseFloat(document.getElementById('calActivity')?.value) || 1.375;

        if (isNaN(age) || age < 10 || age > 100) {
            if (typeof showAlertModal === 'function') {
                showAlertModal('Input Tidak Valid', 'Masukkan usia yang valid antara 10 hingga 100 tahun.', 'warning');
            }
            return;
        }

        if (isNaN(weight) || weight < 20 || weight > 300) {
            if (typeof showAlertModal === 'function') {
                showAlertModal('Input Tidak Valid', 'Masukkan berat badan yang valid antara 20 hingga 300 kg.', 'warning');
            }
            return;
        }

        if (isNaN(height) || height < 100 || height > 250) {
            if (typeof showAlertModal === 'function') {
                showAlertModal('Input Tidak Valid', 'Masukkan tinggi badan yang valid antara 100 hingga 250 cm.', 'warning');
            }
            return;
        }

        // Rumus Mifflin-St Jeor
        const base = (10 * weight) + (6.25 * height) - (5 * age);
        const bmr = selectedGender === 'male' ? base + 5 : base - 161;
        const tdee = bmr * activity;

        // Target kalori (batas aman minimal 1200 kkal)
        const cutCalories = Math.max(1200, tdee - 500);
        const bulkCalories = tdee + 300;

        // Estimasi makronutrien (Karbohidrat 4 kkal/g, Protein 4 kkal/g, Lemak 9 kkal/g)
        const carbGrams = (tdee * 0.50) / 4;
        const proteinGrams = (tdee * 0.20) / 4;
        const fatGrams = (tdee * 0.30) / 9;

        document.getElementById('tdeeValue').textContent = `${formatNumber(tdee)} kkal / hari`;
        document.getElementById('bmrValue').textContent = `${formatNumber(bmr)} kkal / hari`;
        document.getElementById('cutCalValue').textContent = `${formatNumber(cutCalories)} kkal`;
        document.getElementById('maintainCalValue').textContent = `${formatNumber(tdee)} kkal`;
        document.getElementById('bulkCalValue').textContent = `${formatNumber(bulkCalories)} kkal`;

        document.getElementById('macroCarb').textContent = `${formatNumber(carbGrams)} gram`;
        document.getElementById('macroProtein').textContent = `${formatNumber(proteinGrams)} gram`;
        document.getElementById('macroFat').textContent = `${formatNumber(fatGrams)} gram`;

        const panel = document.getElementById('calResultPanel');
        if (panel) panel.style.display = 'block';
    }

    function resetCalorieForm() {
        const form = document.getElementById('calorieForm');
        const panel = document.getElementById('calResultPanel');
        if (form) form.reset();
        setGender('male');
        if (panel) panel.style.display = 'none';
    }

    document.addEventListener('DOMContentLoaded', function () {
        document.getElementById('genderMaleBtn')?.addEventListener('click', () => setGender('male'));
        document.getElementById('genderFemaleBtn')?.addEventListener('click', () => setGender('female'));
        document.getElementById('calorieForm')?.addEventListener('submit', calculateCalories);
        document.getElementById('resetCalBtn')?.addEventListener('click', resetCalorieForm);
    });
})();