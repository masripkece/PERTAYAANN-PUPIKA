/* ==========================================================================
   UPGRIS Q&A PORTAL 2026 - LOGIC & INTERACTION ENGINE
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // DOM Elements
    const inputPage = document.getElementById("input-page");
    const gridPage = document.getElementById("grid-page");
    const questionForm = document.getElementById("question-form");
    const inputsGrid = document.getElementById("inputs-grid");
    const numbersGrid = document.getElementById("numbers-grid");
    const particleContainer = document.getElementById("particle-container");

    // Reveal Elements
    const revealOverlay = document.getElementById("reveal-overlay");
    const selectionSphere = document.getElementById("selection-sphere");
    const revealLoader = document.getElementById("reveal-loader");
    const cardContainer = document.getElementById("card-container");
    const cardInner = document.getElementById("card-inner");
    const revealedQuestionText = document.getElementById("revealed-question-text");
    const btnCloseCard = document.getElementById("btn-close-card");

    // Reset & Confirm Elements
    const btnResetBtn = document.getElementById("btn-reset");
    const confirmModal = document.getElementById("confirm-modal");
    const confirmCancel = document.getElementById("confirm-cancel");
    const confirmOk = document.getElementById("confirm-ok");

    // Timer Elements
    const timerOverlay = document.getElementById("timer-overlay");
    const timerSeconds = document.getElementById("timer-seconds");
    const timerProgressRing = document.getElementById("timer-progress-ring");
    const btnCancelTimer = document.getElementById("btn-cancel-timer");

    // Application State Variables
    let rawQuestions = [];
    let shuffledQuestions = [];
    let openedNumbers = []; // Store numbers 1 to 20 that are opened
    let timerInterval = null;

    // Audio SFX Generator (Web Audio API)
    const playSound = (type) => {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();

            if (type === 'swoop') {
                // Swoop: Suspenseful cinematic wind/rise whoosh
                // Clean resonant sweep + airy bandpass white noise (no farting sawtooth noises!)
                const mainGain = ctx.createGain();
                mainGain.connect(ctx.destination);
                mainGain.gain.setValueAtTime(0.001, ctx.currentTime);
                mainGain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.6);
                mainGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);

                const filter = ctx.createBiquadFilter();
                filter.type = 'bandpass';
                filter.Q.setValueAtTime(3.5, ctx.currentTime);
                filter.frequency.setValueAtTime(150, ctx.currentTime);
                filter.frequency.exponentialRampToValueAtTime(1500, ctx.currentTime + 1.8);
                filter.connect(mainGain);

                // Warm triangle oscillator to sound cinematic
                const osc = ctx.createOscillator();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(120, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(680, ctx.currentTime + 1.8);
                osc.connect(filter);

                // Second sine oscillator for subtle chorus detune depth
                const osc2 = ctx.createOscillator();
                osc2.type = 'sine';
                osc2.frequency.setValueAtTime(122, ctx.currentTime);
                osc2.frequency.exponentialRampToValueAtTime(684, ctx.currentTime + 1.8);
                osc2.connect(filter);

                // Airy noise generator for high-end wind texture
                const bufferSize = ctx.sampleRate * 1.8;
                const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
                const data = buffer.getChannelData(0);
                for (let i = 0; i < bufferSize; i++) {
                    data[i] = Math.random() * 2 - 1;
                }
                const noise = ctx.createBufferSource();
                noise.buffer = buffer;

                const noiseFilter = ctx.createBiquadFilter();
                noiseFilter.type = 'bandpass';
                noiseFilter.Q.setValueAtTime(2.0, ctx.currentTime);
                noiseFilter.frequency.setValueAtTime(400, ctx.currentTime);
                noiseFilter.frequency.exponentialRampToValueAtTime(2000, ctx.currentTime + 1.8);

                const noiseGain = ctx.createGain();
                noiseGain.gain.setValueAtTime(0.001, ctx.currentTime);
                noiseGain.gain.exponentialRampToValueAtTime(0.04, ctx.currentTime + 0.6);
                noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);

                noise.connect(noiseFilter);
                noiseFilter.connect(noiseGain);
                noiseGain.connect(ctx.destination);

                osc.start();
                osc2.start();
                noise.start();

                osc.stop(ctx.currentTime + 1.8);
                osc2.stop(ctx.currentTime + 1.8);
                noise.stop(ctx.currentTime + 1.8);
            }
            else if (type === 'chime') {
                // Triumphant Golden Pageant Arpeggio Chime
                // Staggered trigger of oscillators starting at different delays
                const notes = [
                    { freq: 523.25, type: 'sine', delay: 0.00, volume: 0.12 }, // C5
                    { freq: 659.25, type: 'sine', delay: 0.08, volume: 0.10 }, // E5
                    { freq: 783.99, type: 'sine', delay: 0.16, volume: 0.09 }, // G5
                    { freq: 987.77, type: 'sine', delay: 0.24, volume: 0.08 }, // B5 (Rich Major 7th)
                    { freq: 1174.66, type: 'triangle', delay: 0.32, volume: 0.06 }, // D6 (Warm 9th)
                    { freq: 1567.98, type: 'sine', delay: 0.40, volume: 0.04 }  // G6 Sparkle
                ];

                notes.forEach(note => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();

                    osc.type = note.type;
                    osc.frequency.setValueAtTime(note.freq, ctx.currentTime + note.delay);

                    gain.gain.setValueAtTime(0.001, ctx.currentTime);
                    gain.gain.linearRampToValueAtTime(note.volume, ctx.currentTime + note.delay + 0.04);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + note.delay + 1.5);

                    osc.connect(gain);
                    gain.connect(ctx.destination);

                    osc.start(ctx.currentTime + note.delay);
                    osc.stop(ctx.currentTime + note.delay + 1.6);
                });
            }
            else if (type === 'click') {
                // Soft elegant click
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(800, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(1500, ctx.currentTime + 0.08);

                gain.gain.setValueAtTime(0.05, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.start();
                osc.stop(ctx.currentTime + 0.1);
            }
            else if (type === 'tick') {
                // Short crisp digital clock tick
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(1000, ctx.currentTime);

                gain.gain.setValueAtTime(0.06, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.start();
                osc.stop(ctx.currentTime + 0.08);
            }
            else if (type === 'buzzer') {
                // TV Game Show Warning Buzzer ("te-tott" sound) + Gen Z Vine Boom Bass Drop

                // 1. Note: "te" (short, higher pitch alert)
                const oscTe1 = ctx.createOscillator();
                const oscTe2 = ctx.createOscillator();
                const gainTe = ctx.createGain();

                oscTe1.type = 'sawtooth';
                oscTe1.frequency.setValueAtTime(392, ctx.currentTime); // G4
                oscTe2.type = 'sine';
                oscTe2.frequency.setValueAtTime(395, ctx.currentTime); // detuned

                gainTe.gain.setValueAtTime(0.001, ctx.currentTime);
                gainTe.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.02);
                gainTe.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

                oscTe1.connect(gainTe);
                oscTe2.connect(gainTe);
                gainTe.connect(ctx.destination);

                oscTe1.start();
                oscTe2.start();
                oscTe1.stop(ctx.currentTime + 0.15);
                oscTe2.stop(ctx.currentTime + 0.15);

                // 2. Note: "tott" (descending game-show buzz)
                const oscTott1 = ctx.createOscillator();
                const oscTott2 = ctx.createOscillator();
                const gainTott = ctx.createGain();
                const filterTott = ctx.createBiquadFilter();

                oscTott1.type = 'sawtooth';
                oscTott1.frequency.setValueAtTime(220, ctx.currentTime + 0.10); // A3
                oscTott2.type = 'sawtooth';
                oscTott2.frequency.setValueAtTime(223, ctx.currentTime + 0.10); // detuned

                filterTott.type = 'lowpass';
                filterTott.frequency.setValueAtTime(600, ctx.currentTime + 0.10);
                filterTott.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.5);

                gainTott.gain.setValueAtTime(0.001, ctx.currentTime);
                gainTott.gain.setValueAtTime(0.001, ctx.currentTime + 0.10);
                gainTott.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.12);
                gainTott.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

                oscTott1.connect(filterTott);
                oscTott2.connect(filterTott);
                filterTott.connect(gainTott);
                gainTott.connect(ctx.destination);

                oscTott1.start(ctx.currentTime + 0.10);
                oscTott2.start(ctx.currentTime + 0.10);
                oscTott1.stop(ctx.currentTime + 0.55);
                oscTott2.stop(ctx.currentTime + 0.55);

                // 3. Gen Z Vine Boom: Heavy resonant sub-bass drop sliding from 160Hz down to 42Hz
                const oscBoom = ctx.createOscillator();
                const gainBoom = ctx.createGain();
                const filterBoom = ctx.createBiquadFilter();

                oscBoom.type = 'triangle';
                oscBoom.frequency.setValueAtTime(160, ctx.currentTime + 0.18);
                oscBoom.frequency.exponentialRampToValueAtTime(42, ctx.currentTime + 1.2);

                filterBoom.type = 'lowpass';
                filterBoom.Q.setValueAtTime(8, ctx.currentTime + 0.18);
                filterBoom.frequency.setValueAtTime(250, ctx.currentTime + 0.18);
                filterBoom.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 1.2);

                gainBoom.gain.setValueAtTime(0.001, ctx.currentTime);
                gainBoom.gain.setValueAtTime(0.001, ctx.currentTime + 0.18);
                gainBoom.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.22);
                gainBoom.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.6);

                // Add a sweeping white noise layer for the boom room reverb air texture
                const bufferSize = ctx.sampleRate * 1.5;
                const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
                const data = buffer.getChannelData(0);
                for (let i = 0; i < bufferSize; i++) {
                    data[i] = Math.random() * 2 - 1;
                }
                const noise = ctx.createBufferSource();
                noise.buffer = buffer;

                const noiseFilter = ctx.createBiquadFilter();
                noiseFilter.type = 'bandpass';
                noiseFilter.Q.setValueAtTime(1.5, ctx.currentTime + 0.18);
                noiseFilter.frequency.setValueAtTime(120, ctx.currentTime + 0.18);
                noiseFilter.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 1.0);

                const noiseGain = ctx.createGain();
                noiseGain.gain.setValueAtTime(0.001, ctx.currentTime);
                noiseGain.gain.setValueAtTime(0.001, ctx.currentTime + 0.18);
                noiseGain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.22);
                noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);

                noise.connect(noiseFilter);
                noiseFilter.connect(noiseGain);
                noiseGain.connect(ctx.destination);

                oscBoom.connect(filterBoom);
                filterBoom.connect(gainBoom);
                gainBoom.connect(ctx.destination);

                oscBoom.start(ctx.currentTime + 0.18);
                noise.start(ctx.currentTime + 0.18);

                oscBoom.stop(ctx.currentTime + 1.75);
                noise.stop(ctx.currentTime + 1.75);
            }
        } catch (e) {
            console.warn("Audio Context failed to play sound. Interaction required: ", e);
        }
    };

    /* ==========================================================================
       1. INITIALIZE & STATE MANAGEMENT
       ========================================================================== */
    const init = () => {
        // Generate floating gold particles
        generateBackgroundParticles();

        // Check if event is already initialized (localStorage)
        const storedRaw = localStorage.getItem("ppk_raw_contents");
        const storedShuffled = localStorage.getItem("ppk_shuffled_contents");
        const storedOpened = localStorage.getItem("ppk_opened_indices");

        if (storedRaw && storedShuffled) {
            rawQuestions = JSON.parse(storedRaw);
            shuffledQuestions = JSON.parse(storedShuffled);
            openedNumbers = storedOpened ? JSON.parse(storedOpened) : [];

            // Switch directly to Page 2
            showPage("grid-page");
            renderNumbersGrid();
        } else {
            // Generate form input fields on Page 1
            loadInputFields();
            showPage("input-page");
        }
    };

    // Show respective page container
    const showPage = (pageId) => {
        if (pageId === "input-page") {
            gridPage.classList.remove("active");
            inputPage.classList.add("active");
        } else {
            inputPage.classList.remove("active");
            gridPage.classList.add("active");
        }
    };

    /* ==========================================================================
       2. PARTICLE FLOATING DECORATIONS
       ========================================================================== */
    const generateBackgroundParticles = () => {
        const particleCount = 45;
        particleContainer.innerHTML = '';
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement("div");
            particle.classList.add("gold-particle");

            // Randomized positioning and speeds
            const left = Math.random() * 100; // in %
            const scale = Math.random() * 1.2 + 0.3; // sizes 0.3x to 1.5x
            const delay = Math.random() * 8; // delay up to 8s
            const duration = Math.random() * 8 + 8; // float speeds 8s to 16s

            particle.style.left = `${left}vw`;
            particle.style.transform = `scale(${scale})`;
            particle.style.animationDelay = `${delay}s`;
            particle.style.animationDuration = `${duration}s`;

            particleContainer.appendChild(particle);
        }
    };

    /* ==========================================================================
       3. HALAMAN 1 - INPUT FORM CREATION & VALIDATION
       ========================================================================== */
    const loadInputFields = () => {
        inputsGrid.innerHTML = '';

        // Populate 20 placeholders / storage if they exist in state or are empty
        for (let i = 1; i <= 20; i++) {
            const inputGroup = document.createElement("div");
            inputGroup.classList.add("input-group");

            inputGroup.innerHTML = `
                <label class="input-label" for="q-${i}">PERTANYAAN ${i}</label>
                <textarea 
                    id="q-${i}" 
                    class="question-textarea" 
                    placeholder="Masukkan pertanyaan nomor ${i}..."
                    required
                ></textarea>
            `;
            inputsGrid.appendChild(inputGroup);
        }
    };

    // Fisher-Yates (Knuth) Shuffle Algorithm
    const shuffleArray = (array) => {
        const arr = [...array];
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    };

    // Form submission processing
    questionForm.addEventListener("submit", (e) => {
        e.preventDefault();

        // Fetch all values
        const inputs = document.querySelectorAll(".question-textarea");
        let allFilled = true;
        const tempQuestions = [];

        inputs.forEach((textarea, index) => {
            const val = textarea.value.trim();
            if (!val) {
                allFilled = false;
                textarea.parentElement.style.borderColor = "red";
            } else {
                textarea.parentElement.style.borderColor = "";
                tempQuestions.push(val);
            }
        });

        if (!allFilled || tempQuestions.length < 20) {
            // An elegant alert fall back
            alert("Harap isi semua 20 pertanyaan untuk memulai acara!");
            return;
        }

        // Play confirmation sound
        playSound('click');

        // Save raw questions
        rawQuestions = tempQuestions;
        localStorage.setItem("ppk_raw_contents", JSON.stringify(rawQuestions));

        // No shuffle — button number matches question number directly
        shuffledQuestions = [...rawQuestions];
        localStorage.setItem("ppk_shuffled_contents", JSON.stringify(shuffledQuestions));

        // Start opened log
        openedNumbers = [];
        localStorage.setItem("ppk_opened_indices", JSON.stringify(openedNumbers));

        // Transitions to Grid Page
        showPage("grid-page");
        renderNumbersGrid();
    });

    /* ==========================================================================
       4. HALAMAN 2 - GRID RENDERING
       ========================================================================== */
    const renderNumbersGrid = () => {
        numbersGrid.innerHTML = '';

        for (let i = 1; i <= 20; i++) {
            const numBtn = document.createElement("button");
            numBtn.classList.add("num-button");
            numBtn.textContent = i;
            numBtn.setAttribute("data-number", i);

            // Check if opened
            if (openedNumbers.includes(i)) {
                numBtn.classList.add("opened");
                numBtn.disabled = true;

                // Append small checkmark svg
                const checkWrap = document.createElement("span");
                checkWrap.classList.add("num-button-check");
                checkWrap.innerHTML = `
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41Z"/>
                    </svg>
                `;
                numBtn.appendChild(checkWrap);
            } else {
                numBtn.addEventListener("click", () => {
                    handleNumberClick(i);
                });
            }

            numbersGrid.appendChild(numBtn);
        }
    };

    /* ==========================================================================
       5. CLICK SELECTION & REVEAL FLOW
       ========================================================================== */
    const handleNumberClick = (num) => {
        if (openedNumbers.includes(num)) return;

        // 1. Immediately save to localStorage so refresh won't lose state
        openedNumbers.push(num);
        localStorage.setItem("ppk_opened_indices", JSON.stringify(openedNumbers));

        // 2. Play suspense swoop audio
        playSound('swoop');

        // 3. Open overlay
        revealOverlay.classList.add("active");

        // 4. Inject selected number and trigger scale elements
        selectionSphere.textContent = num;
        selectionSphere.className = "selection-sphere-zoom zoom-active";

        // 5. Activate Loader label
        revealLoader.className = "reveal-loader loader-active";

        // Blur background page
        gridPage.style.filter = "blur(12px)";
        gridPage.style.transform = "scale(0.96)";
        gridPage.style.transition = "all 0.8s ease";

        // 6. Trigger loading sequences (2 seconds delay)
        setTimeout(() => {
            // Shrink sphere
            selectionSphere.className = "selection-sphere-zoom hide-active";

            // Fade out loader
            revealLoader.className = "reveal-loader";

            // Render question details
            const matchedQuestion = shuffledQuestions[num - 1];
            revealedQuestionText.textContent = matchedQuestion;

            // 7. Highlight Card elements
            cardContainer.className = "card-container reveal-active";

            // Play reveal sound
            playSound('chime');

            // 8. Flip the card after a short timeout so user sees 3D effect
            setTimeout(() => {
                cardInner.classList.add("flipped");
            }, 300);

        }, 2200);
    };

    // Countdown Timer Functions
    const bgMusic = new Audio('suara.mp3');
    bgMusic.loop = false;

    const startCountdown = () => {
        if (timerInterval) clearInterval(timerInterval);
        bgMusic.pause();
        bgMusic.currentTime = 0;

        let timeLeft = 30;

        timerSeconds.textContent = timeLeft;
        timerSeconds.classList.remove("pulse");
        timerProgressRing.classList.remove("danger");
        timerProgressRing.style.strokeDashoffset = "0";

        timerOverlay.classList.add("active");

        timerInterval = setInterval(() => {
            timeLeft--;
            timerSeconds.textContent = timeLeft;

            // Circumference = 327 (2 * PI * 52)
            const offset = 327 - (timeLeft / 30) * 327;
            timerProgressRing.style.strokeDashoffset = offset;

            // Play suara.mp3 exactly when timer hits 10 seconds
            if (timeLeft === 10) {
                bgMusic.currentTime = 0;
                bgMusic.play().catch(e => console.warn("Audio play blocked:", e));
            }

            if (timeLeft <= 5 && timeLeft > 0) {
                playSound('tick');
            }

            if (timeLeft <= 10) {
                timerProgressRing.classList.add("danger");
                timerSeconds.classList.add("pulse");

                timerSeconds.style.transform = "scale(1.2)";
                setTimeout(() => {
                    timerSeconds.style.transform = "";
                }, 150);
            }

            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                timerInterval = null;
                bgMusic.pause();
                bgMusic.currentTime = 0;
                playSound('buzzer');
                timerProgressRing.style.strokeDashoffset = "327";
                timerSeconds.textContent = "0";
            }
        }, 1000);
    };

    const stopCountdown = () => {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
        bgMusic.pause();
        bgMusic.currentTime = 0;
        timerOverlay.classList.remove("active");
    };

    // Close Q&A Card Modal Handler
    btnCloseCard.addEventListener("click", () => {
        // Play click sound
        playSound('click');

        // Reset overlay classes
        cardInner.classList.remove("flipped");
        cardContainer.className = "card-container";
        revealOverlay.classList.remove("active");

        // Restore Page 2 style
        gridPage.style.filter = "";
        gridPage.style.transform = "";

        // Rerender state in Grid view (which marks button as disabled-gray with checkmark)
        renderNumbersGrid();

        // Start the countdown timer immediately after closing the card
        setTimeout(() => {
            startCountdown();
        }, 500);
    });

    btnCancelTimer.addEventListener("click", () => {
        playSound('click');
        stopCountdown();
    });

    /* ==========================================================================
       6. RESET EVENT CONFIRMATION
       ========================================================================== */
    btnResetBtn.addEventListener("click", () => {
        playSound('click');
        confirmModal.classList.add("active");
    });

    confirmCancel.addEventListener("click", () => {
        playSound('click');
        confirmModal.classList.remove("active");
    });

    confirmOk.addEventListener("click", () => {
        playSound('click');

        // Process Reset
        confirmModal.classList.remove("active");

        // Wipe local storage keys
        localStorage.removeItem("ppk_raw_contents");
        localStorage.removeItem("ppk_shuffled_contents");
        localStorage.removeItem("ppk_opened_indices");

        // Reload data matrices
        rawQuestions = [];
        shuffledQuestions = [];
        openedNumbers = [];

        // Return to Page 1
        loadInputFields();
        showPage("input-page");
    });

    // Run Initialization
    init();
});
