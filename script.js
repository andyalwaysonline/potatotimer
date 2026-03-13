document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const timeDisplay = document.getElementById('time-display');
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const resetBtn = document.getElementById('reset-btn');
    const setTimeBtn = document.getElementById('set-time-btn');
    const workTimeInput = document.getElementById('work-time');
    const tomatoContainer = document.getElementById('tomato-container');
    const tomatoCountDisplay = document.getElementById('tomato-count');
    const alarmSound = document.getElementById('alarm-sound');
    
    // SVG Progress Bar Elements
    const circle = document.querySelector('.progress-ring__circle');
    const radius = circle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    
    // Setup SVG
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    circle.style.strokeDashoffset = 0;

    // State Variables
    let timerInterval;
    let isRunning = false;
    let defaultTime = 25 * 60; // 25 minutes in seconds
    let timeLeft = defaultTime;
    let totalTime = defaultTime;
    let tomatoCount = 0;
    
    // Web Audio API context for more reliable playback (fallback if needed)
    // Though standard HTML5 audio usually works fine after user interaction
    
    // Initialize Display
    updateDisplay();
    
    // Event Listeners
    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);
    setTimeBtn.addEventListener('click', setCustomTime);

    function startTimer() {
        if (isRunning) return;
        
        // Need to unlock audio on first interaction in some browsers
        if (alarmSound.paused && alarmSound.currentTime === 0) {
            alarmSound.load();
        }

        isRunning = true;
        startBtn.textContent = 'RUNNING';
        startBtn.classList.remove('primary-btn');
        pauseBtn.classList.add('primary-btn');
        timeDisplay.classList.remove('pulse-end');
        
        timerInterval = setInterval(() => {
            timeLeft--;
            updateDisplay();
            
            if (timeLeft <= 0) {
                timerFinished();
            }
        }, 1000);
    }

    function pauseTimer() {
        if (!isRunning) return;
        
        clearInterval(timerInterval);
        isRunning = false;
        
        startBtn.textContent = 'RESUME';
        startBtn.classList.add('primary-btn');
        pauseBtn.classList.remove('primary-btn');
    }

    function resetTimer() {
        clearInterval(timerInterval);
        isRunning = false;
        timeLeft = totalTime;
        
        startBtn.textContent = 'START';
        startBtn.classList.add('primary-btn');
        pauseBtn.classList.remove('primary-btn');
        timeDisplay.classList.remove('pulse-end');
        
        // Stop audio if playing
        alarmSound.pause();
        alarmSound.currentTime = 0;
        
        updateDisplay();
        setProgress(100);
    }

    function setCustomTime() {
        let newTime = parseInt(workTimeInput.value);
        
        if (isNaN(newTime) || newTime < 1) {
            newTime = 1;
            workTimeInput.value = 1;
        } else if (newTime > 120) {
            newTime = 120;
            workTimeInput.value = 120;
        }

        clearInterval(timerInterval);
        isRunning = false;
        totalTime = newTime * 60;
        timeLeft = totalTime;
        
        startBtn.textContent = 'START';
        startBtn.classList.add('primary-btn');
        pauseBtn.classList.remove('primary-btn');
        timeDisplay.classList.remove('pulse-end');
        
        updateDisplay();
        setProgress(100);
    }

    function timerFinished() {
        clearInterval(timerInterval);
        isRunning = false;
        
        // Update UI
        timeDisplay.textContent = "00:00";
        timeDisplay.classList.add('pulse-end');
        startBtn.textContent = 'START';
        startBtn.classList.add('primary-btn');
        pauseBtn.classList.remove('primary-btn');
        
        // Handle Pomodoro completion
        addTomato();
        playEndingSound();
        
        // Automatically set up for next round
        timeLeft = totalTime;
    }

    function addTomato() {
        tomatoCount++;
        tomatoCountDisplay.textContent = tomatoCount;
        
        const tomato = document.createElement('div');
        tomato.classList.add('tomato-icon');
        tomato.textContent = '🍅'; 
        // Note: Can use a more "techy" icon if desired, but classical pomodoro is tomato
        tomatoContainer.appendChild(tomato);
    }

    function playEndingSound() {
        alarmSound.currentTime = 0;
        
        // Play the sound
        const playPromise = alarmSound.play();
        
        if (playPromise !== undefined) {
            playPromise.then(_ => {
                // Autoplay started
                // Stop after 5 seconds exactly
                setTimeout(() => {
                    alarmSound.pause();
                    alarmSound.currentTime = 0;
                }, 5000);
            }).catch(error => {
                // Auto-play was prevented by browser policy
                console.log("Audio play failed, likely blocked by browser:", error);
            });
        }
    }

    function updateDisplay() {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        
        const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        timeDisplay.textContent = formattedTime;
        
        // Update document title for background tracking
        document.title = `${formattedTime} - Pomodoro`;
        
        // Update progress ring
        const percent = (timeLeft / totalTime) * 100;
        setProgress(percent);
    }

    function setProgress(percent) {
        // SVG circle dashoffset calculation
        const offset = circumference - (percent / 100) * circumference;
        circle.style.strokeDashoffset = offset;
    }
});
