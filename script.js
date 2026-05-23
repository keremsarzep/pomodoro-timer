// --- UYGULAMA DURUM DEĞİŞKENLERİ (STATE) ---
let timer;
let timeLeft = 25 * 60; // Saniye cinsinden varsayılan süre (25 Dakika)
let isRunning = false;
let currentMode = "pomodoro"; // "pomodoro", "short" veya "long"
let completedSessions = 0; // Tamamlanan seans sayısı (Maksimum 4)

// --- DOM ELEMENTLERİ ---
const display = document.getElementById("time-left");
const startBtn = document.getElementById("start-btn");
const alarmSound = document.getElementById("alarm-sound");
const customMinutesInput = document.getElementById("custom-minutes");
const trackerText = document.getElementById("tracker-text");

// Başarı Modalı Elementleri
const modal = document.getElementById("success-modal");
const modalTitle = document.getElementById("modal-title");
const modalMessage = document.getElementById("modal-message");

// --- ANA FONKSİYONLAR ---

// Süreyi ekrana ve tarayıcı sekmesine yazdıran fonksiyon
function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Uygulama içi saati güncelle
    display.innerText = timeString;
    
    // 1. GELİŞTİRME: Tarayıcı sekme başlığını anlık senkronize et
    if (isRunning) {
        document.title = `(${timeString}) Focus Time!`;
    } else {
        document.title = "Premium Pomodoro Timer";
    }
}

// Kullanıcı kutuya yeni süre girdiğinde tetiklenen fonksiyon
function applyCustomTime() {
    // Eğer sayaç çalışıyorsa kullanıcının süreyi bozmaması için durduruyoruz
    if (isRunning) {
        clearInterval(timer);
        isRunning = false;
        startBtn.innerText = "START";
        startBtn.classList.remove("paused");
        document.title = "Premium Pomodoro Timer";
    }

    let userMinutes = parseInt(customMinutesInput.value);
    
    // Boş bırakılırsa veya geçersiz sayı girilirse çökmemesi için koruma
    if (isNaN(userMinutes) || userMinutes <= 0) {
        userMinutes = 1;
    }

    timeLeft = userMinutes * 60;
    updateDisplay();
}

// Zamanlayıcıyı başlatan veya duraklatan ana fonksiyon
function toggleTimer() {
    if (isRunning) {
        // Duraklatma (Pause) mantığı
        clearInterval(timer);
        isRunning = false;
        startBtn.innerText = "START";
        startBtn.classList.remove("paused");
        document.title = "Premium Pomodoro Timer";
    } else {
        // Başlatma mantığı
        isRunning = true;
        startBtn.innerText = "PAUSE";
        startBtn.classList.add("paused");
        
        timer = setInterval(() => {
            if (timeLeft > 0) {
                timeLeft--;
                updateDisplay();
            } else {
                // SÜRE BİTTİĞİNDE ÇALIŞACAK MANTIK
                clearInterval(timer);
                isRunning = false;
                startBtn.innerText = "START";
                startBtn.classList.remove("paused");
                
                alarmSound.play(); // Alarm sesini çal
                document.title = "Time is Up! 🔔"; // Sekme uyarısı
                
                handleSessionCompletion(); // Seans ve modal yönetimini başlat
            }
        }, 1000);
    }
}

// 2. GELİŞTİRME: Seans durumunu ve turları yöneten fonksiyon
function handleSessionCompletion() {
    if (currentMode === "pomodoro") {
        completedSessions++;
        if (completedSessions > 4) completedSessions = 4;
        
        // Alttaki yuvarlak göstergeyi yeşile boya
        document.getElementById(`dot-${completedSessions}`).classList.add("completed");
        
        if (completedSessions === 4) {
            trackerText.innerText = "Congratulations! Time for a Long Break 🎉";
            showModal(
                "Magnificent Work! 🏆", 
                "You've completed 4 full sessions! You earned a well-deserved 15-minute long break."
            );
            switchMode("long");
        } else {
            trackerText.innerText = `Session ${completedSessions + 1} of 4`;
            showModal(
                "Session Completed! ⚡", 
                "Great job staying focused. Take a 5-minute short break to refresh your mind."
            );
            switchMode("short");
        }
    } else {
        // Eğer mola bittiyse otomatik olarak tekrar çalışma moduna yönlendir
        showModal(
            "Break is Over! 🏁", 
            "Ready to get back to work? Let's start a new focus session."
        );
        switchMode("pomodoro");
    }
}

// 3. GELİŞTİRME: Modalı ekranda gösteren fonksiyon
function showModal(title, message) {
    modalTitle.innerText = title;
    modalMessage.innerText = message;
    modal.classList.add("show");
}

// Modalı kapatan fonksiyon (Butona basınca tetiklenir)
function closeModal() {
    modal.classList.remove("show");
    alarmSound.pause(); // Sesi durdur
    alarmSound.currentTime = 0; // Sesi başa sar
}

// Sayacı sıfırlama (Reset) fonksiyonu
function resetTimer() {
    clearInterval(timer);
    isRunning = false;
    startBtn.innerText = "START";
    startBtn.classList.remove("paused");
    document.title = "Premium Pomodoro Timer";
    setMinutesByMode();
    updateDisplay();
}

// Modlar arası (Çalışma / Mola) geçiş mekanizması
function switchMode(mode) {
    currentMode = mode;
    
    // Aktif butonun görsel sınıfını güncelleme
    document.querySelectorAll(".mode-btn").forEach(btn => btn.classList.remove("active"));
    document.getElementById(`${mode}-mode`).classList.add("active");
    
    // Mod değiştiğinde input kutusunun içindeki varsayılan dakikayı da güncelle
    if (mode === "pomodoro") customMinutesInput.value = 25;
    if (mode === "short") customMinutesInput.value = 5;
    if (mode === "long") customMinutesInput.value = 15;

    // Eğer 4 tur dolup büyük mola bittiyse sayaçları ve noktaları sıfırla
    if (mode === "pomodoro" && completedSessions === 4) {
        completedSessions = 0;
        document.querySelectorAll(".dot").forEach(dot => dot.classList.remove("completed"));
        trackerText.innerText = "Session 1 of 4";
    }

    resetTimer();
}

// Hangi modda sayacın kaç dakikadan başlayacağını belirleyen yardımcı fonksiyon
function setMinutesByMode() {
    let userMinutes = parseInt(customMinutesInput.value);
    if (isNaN(userMinutes) || userMinutes <= 0) userMinutes = 25;
    timeLeft = userMinutes * 60;
}

// Uygulama ilk açıldığında göstergeyi ilk kez çalıştır
updateDisplay();