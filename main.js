document.addEventListener('DOMContentLoaded', () => {

    // 1. Pilih Elemen DOM
    const displayExpression = 
document.getElementById('display-expression');
    const displayResult = document.getElementById('display-result');
    const keypad = document.getElementById('keypad');
    const degRadToggle = document.getElementById('degRadToggle'); // 
Tombol baru

    // 2. Variabel Status (State)
    let currentExpression = '';
    let isResultDisplayed = false;
    let isDegrees = true; // Status baru: default ke Derajat (Degrees)

    // 3. Event Listener
    
    // Listener untuk Keypad (masih sama)
    keypad.addEventListener('click', (e) => {
        if (e.target.matches('button[data-key]')) {
            const key = e.target.dataset.key;
            handleKeyPress(key);
        }
    });

    // Listener BARU untuk Toggle DEG/RAD
    degRadToggle.addEventListener('click', () => {
        isDegrees = !isDegrees; // Balik nilainya
        degRadToggle.textContent = isDegrees ? 'DEG' : 'RAD';
    });

    // 4. Fungsi Utama untuk Menangani Input
    function handleKeyPress(key) {
        
        if (isResultDisplayed && !isOperator(key) && key !== '=') {
            currentExpression = '';
            isResultDisplayed = false;
        } else {
            isResultDisplayed = false;
        }

        // Hapus '0' di awal jika memasukkan angka baru
        if (currentExpression === '0' && !isOperator(key) && key !== '.') 
{
            currentExpression = '';
        }

        switch (key) {
            case 'C':
                currentExpression = '';
                displayResult.textContent = '';
                break;
            case 'DEL':
                currentExpression = currentExpression.slice(0, -1);
                break;
            case '=':
                evaluateExpression();
                isResultDisplayed = true;
                break;
            
            // --- KASUS BARU UNTUK FUNGSI ILMIAH ---
            case 'sin':
                currentExpression += 'sin(';
                break;
            case 'cos':
                currentExpression += 'cos(';
                break;
            case 'tan':
                currentExpression += 'tan(';
                break;
            case 'log': // log basis 10
                currentExpression += 'log(';
                break;
            case 'sqrt': // akar kuadrat
                currentExpression += 'sqrt(';
                break;
            case '^': // Pangkat (akan jadi ** di evaluator)
                currentExpression += '**';
                break;
            case 'E': // Notasi Ilmiah (akan jadi 'e' di evaluator)
                currentExpression += 'e';
                break;
            case '(':
            case ')':
                currentExpression += key;
                break;
            // ----------------------------------------

            case '+':
            case '-':
            case '*':
            case '/':
            case '%':
            case '.':
                // Mencegah operator ganda atau titik ganda
                // Logika ini mungkin perlu disempurnakan, tapi cukup 
untuk sekarang
                const lastChar = currentExpression.slice(-1);
                if (key === '.' && lastChar === '.') break; // Jangan . 
ganda
                if (isOperator(key) && isOperator(lastChar)) {
                    // Ganti operator lama dengan yang baru
                    currentExpression = currentExpression.slice(0, -1) + 
key;
                } else {
                    currentExpression += key;
                }
                break;
            default:
                // Ini adalah angka (0-9 atau 00)
                currentExpression += key;
                break;
        }

        updateDisplay();
    }

    // 5. Fungsi untuk Mengupdate Tampilan
    function updateDisplay() {
        displayExpression.textContent = currentExpression || '0';
    }

    // 6. Fungsi untuk Menghitung (Evaluasi) - Di-upgrade besar-besaran!
    function evaluateExpression() {
        
        // --- Mendefinisikan Fungsi Kita Sendiri ---
        
        // Helper untuk konversi Derajat ke Radian
        const degToRad = (deg) => deg * (Math.PI / 180);

        // Versi aman dari sin, cos, tan yang menghormati toggle DEG/RAD
        const sin = (val) => isDegrees ? Math.sin(degToRad(val)) : 
Math.sin(val);
        const cos = (val) => isDegrees ? Math.cos(degToRad(val)) : 
Math.cos(val);
        const tan = (val) => isDegrees ? Math.tan(degToRad(val)) : 
Math.tan(val);

        // User 'log' biasanya berarti log basis 10 (Math.log10)
        // JavaScript 'Math.log' adalah log natural (ln)
        const log = (val) => Math.log10(val);
        const sqrt = (val) => Math.sqrt(val);

        try {
            // Ganti simbol visual (×, ÷) dengan operator JS (*, /)
            let expressionToEvaluate = currentExpression
                .replace(/×/g, '*')
                .replace(/÷/g, '/');

            // --- PENTING: Cara Evaluasi yang Aman dan Canggih ---
            // Kita "menyuntikkan" fungsi (sin, cos, log) sebagai argumen
            // ke dalam 'new Function()'. Ini membuatnya aman dan 
berfungsi!
            
            // 1. Buat 'pabrik' fungsi evaluator
            const evaluator = new Function(
                'sin', 'cos', 'tan', 'log', 'sqrt', // Nama argumen
                'return ' + expressionToEvaluate // Isi fungsi
            );

            // 2. Jalankan fungsi, sambil "menyuntikkan" fungsi kita
            const result = evaluator(sin, cos, tan, log, sqrt);

            // Cek jika hasil adalah angka yang valid
            if (isNaN(result) || !isFinite(result)) {
                displayResult.textContent = 'Error';
            } else {
                // Format hasil agar lebih rapi
                displayResult.textContent = 
parseFloat(result.toFixed(10));
                currentExpression = result.toString();
            }

        } catch (error) {
            console.error("Evaluation Error:", error);
            displayResult.textContent = 'Error';
        }
    }
    
    // Fungsi bantuan kecil
    function isOperator(key) {
        return ['+', '-', '*', '/', '%', '**'].includes(key);
    }

    // Inisialisasi tampilan saat pertama kali dimuat
    updateDisplay();
/* ======================================= */
/* === TAMBAHAN UNTUK APLIKASI MULTI-VIEW === */
/* ======================================= */

// Pastikan ini ditambahkan DI DALAM event listener DOMContentLoaded,
// tetapi SETELAH semua kode kalkulator Anda yang sudah ada.

// --- 1. LOGIKA NAVIGASI TAMPILAN (VIEW) ---

const navButtons = document.querySelectorAll('.nav-button');
const views = document.querySelectorAll('.view');

// Fungsi untuk menampilkan view berdasarkan ID
function showView(viewId) {
    // Sembunyikan semua view
    views.forEach(view => {
        view.classList.remove('active');
    });
    // Hapus 'active' dari semua tombol nav
    navButtons.forEach(button => {
        button.classList.remove('active');
    });

    // Tampilkan view yang dipilih
    const viewToShow = document.getElementById(viewId);
    if (viewToShow) {
        viewToShow.classList.add('active');
    }
    // Tandai tombol nav yang aktif
    const activeButton = 
document.querySelector(`.nav-button[data-view="${viewId}"]`);
    if (activeButton) {
        activeButton.classList.add('active');
    }
}

// Tambahkan event listener ke setiap tombol nav
navButtons.forEach(button => {
    button.addEventListener('click', () => {
        const viewId = button.dataset.view;
        showView(viewId);
    });
});

// Tampilkan view kalkulator saat pertama kali dimuat
showView('scientific-view');


// --- 2. LOGIKA UNTUK FITUR-FITUR BARU ---

// --- A. Logika Konverter Unit ---
// (Ini adalah contoh sederhana, Anda perlu mengembangkannya)

const convertInput = document.getElementById('convert-input');
const convertFrom = document.getElementById('convert-from');
const convertTo = document.getElementById('convert-to');
const convertResult = document.getElementById('convert-result');

// Faktor konversi (contoh untuk panjang)
const lengthFactors = {
    'm': 1,
    'km': 1000,
    'ft': 0.3048 
};

function doConversion() {
    const fromUnit = convertFrom.value;
    const toUnit = convertTo.value;
    const inputValue = parseFloat(convertInput.value) || 0;

    // 1. Konversi nilai input ke unit dasar (meter)
    const valueInMeters = inputValue * lengthFactors[fromUnit];
    
    // 2. Konversi dari unit dasar (meter) ke unit tujuan
    const resultValue = valueInMeters / lengthFactors[toUnit];

    convertResult.value = parseFloat(resultValue.toFixed(6));
}

// Tambahkan listener ke input dan select
convertInput.addEventListener('input', doConversion);
convertFrom.addEventListener('change', doConversion);
convertTo.addEventListener('change', doConversion);

// Catatan: Untuk "Mata Uang", Anda perlu mengambil data dari API (seperti 
Fixer.io atau Exchangerate-API).
// Ini jauh lebih kompleks karena nilainya berubah setiap hari.


// --- B. Logika Kalkulator Finansial ---
// (Contoh: Kalkulator Angsuran Pinjaman)

const calculateLoanButton = document.getElementById('calculate-loan');

calculateLoanButton.addEventListener('click', () => {
    const P = parseFloat(document.getElementById('loan-amount').value); // 
Principal (Jumlah Pinjaman)
    const annualRate = 
parseFloat(document.getElementById('loan-rate').value);
    const years = parseFloat(document.getElementById('loan-term').value);

    // Rumus angsuran bulanan
    const r = (annualRate / 100) / 12; // Suku bunga bulanan
    const n = years * 12; // Jumlah total angsuran (bulan)

    // Formula: M = P * [r(1+r)^n] / [(1+r)^n - 1]
    const monthlyPayment = P * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, 
n) - 1);

    const resultElement = document.getElementById('loan-result');
    if (isFinite(monthlyPayment)) {
        resultElement.textContent = '$' + monthlyPayment.toFixed(2);
    } else {
        resultElement.textContent = "Input tidak valid";
    }
});
});
