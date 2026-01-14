/* --- AUDIO CONTROLLER --- */

let audioContext = null;
let audioUnlocked = false;

const initAudioContext = () => {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
};

export const initAudio = () => {
    const audio = document.getElementById('bg-music');
    const cardsAudio = document.getElementById('cards-music');

    const unlockAudio = () => {
        if (audioUnlocked) return;
        initAudioContext();
        audioUnlocked = true;
    };

    return {
        play: () => {
            initAudioContext();
            if (!audioUnlocked) unlockAudio();

            if (audio) {
                audio.volume = 0.5;
                audio.currentTime = 0;

                const playPromise = audio.play();
                if (playPromise !== undefined) {
                    playPromise.catch(e => {
                        console.error("Audio play failed:", e);
                        setTimeout(() => {
                            audio.play().catch(err => console.error("Retry failed:", err));
                        }, 50);
                    });
                }
            }
        },

        playCards: () => {
            initAudioContext();

            if (audio && !audio.paused) {
                let vol = 0.5;
                const fadeOut = setInterval(() => {
                    if (vol > 0.05) {
                        vol -= 0.05;
                        audio.volume = vol;
                    } else {
                        clearInterval(fadeOut);
                        audio.pause();
                        audio.currentTime = 0;
                    }
                }, 100);
            }

            if (cardsAudio) {
                cardsAudio.volume = 0.5;
                cardsAudio.play().catch(e => console.error("Cards music failed:", e));
            }
        }
    };
};
