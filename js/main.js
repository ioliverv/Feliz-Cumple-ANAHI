/* --- IMPORTS --- */
import { initInteractiveDecorations, startExplosionSequence, celebrate, initGlobalConfetti } from './modules/celebration.js';
import { initCursorTrail, initBackgroundStars } from './modules/visual-effects.js';
import { initAudio } from './modules/audio.js';
import { initTextAnimation } from './modules/text-animation.js';
import { initParticlePuzzle, startPuzzle } from './modules/particle-puzzle.js';
import { startCards } from './modules/cards.js';
import { initCake3D, showCake3D, hideCake3D } from './modules/cake-3d.js';
import { triggerCakeSplatter } from './modules/cake-splatter.js';

/* --- INITIALIZATION --- */
console.log("Initializing Main Module...");

initCursorTrail();
initGlobalConfetti();
initBackgroundStars();
initTextAnimation();
initParticlePuzzle();
initCake3D();

const audioPlayer = initAudio();

/* --- EVENT LISTENERS --- */
document.addEventListener('cakeExploded', () => {
    console.log("Cake exploded! Transitioning...");

    hideCake3D();

    const title = document.querySelector('.birthday-title');
    if (title) {
        title.style.transition = 'none';
        title.style.opacity = '0';
        title.style.display = 'none';
    }

    setTimeout(() => {
        audioPlayer.playCards();
        startCards();
    }, 1000);
});

document.addEventListener('puzzleSolved', () => {
    const cakeSection = document.getElementById('cake-intro');
    if (cakeSection) {
        cakeSection.style.display = 'flex';
        cakeSection.style.opacity = '1';
        cakeSection.style.pointerEvents = 'auto';
        cakeSection.classList.remove('hidden');

        const decorations = cakeSection.querySelector('.extra-decorations');
        if (decorations) {
            setTimeout(() => {
                decorations.classList.add('visible');
                initInteractiveDecorations();
                startExplosionSequence();
            }, 100);
        }

        const cakeWrapper = cakeSection.querySelector('.cake-responsive-wrapper');
        if (cakeWrapper) cakeWrapper.classList.remove('visible');

        setTimeout(() => {
            showCake3D();
        }, 2000);

        document.addEventListener('threeCakeClicked', () => {
            console.log("3D Cake Clicked! Exploding...");

            celebrate();

            const event = new Event('cakeExploded');
            document.dispatchEvent(event);

        }, { once: true });

        const title = document.querySelector('.birthday-title');
        if (title) {
            title.classList.remove('show-title');
            setTimeout(() => {
                title.classList.add('show-title');
            }, 4500);
        }

        const instruction = document.querySelector('.instruction-text');
        if (instruction) {
            setTimeout(() => {
                instruction.classList.add('visible');
            }, 8000);
        }
    }
});

/* --- CANDLE INTERACTION --- */
const candleSection = document.getElementById('candle-section');
const candleElement = document.querySelector('.candle');

function handleCandleInteraction(e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }

    audioPlayer.play();

    const flame = candleSection.querySelector('.flame');
    const smoke = candleSection.querySelector('.smoke');

    if (flame) {
        flame.style.transition = 'opacity 0.2s';
        flame.style.opacity = '0';
    }
    if (smoke) {
        smoke.style.opacity = '1';
        smoke.classList.add('animate');
    }

    celebrate();


    const candleContainer = document.querySelector('.candle-container');
    const candleText = document.querySelector('.candle-text');

    if (candleContainer) candleContainer.classList.add('smoke-effect');
    if (candleText) candleText.classList.add('smoke-effect');

    if (candleElement) {
        candleElement.removeEventListener('click', handleCandleInteraction);
        candleElement.removeEventListener('touchstart', handleCandleInteraction);
    }
    if (candleSection) {
        candleSection.removeEventListener('click', handleCandleInteraction);
    }

    setTimeout(() => {
        if (candleSection) {
            candleSection.style.transition = "opacity 2s ease";
            candleSection.style.opacity = '0';
        }

        setTimeout(() => {
            if (candleSection) candleSection.style.display = 'none';

            const cakeSection = document.getElementById('cake-intro');
            if (cakeSection) {
                cakeSection.style.display = 'flex';
                cakeSection.style.opacity = '0';
                cakeSection.style.pointerEvents = 'none';
                cakeSection.classList.remove('hidden');
            }

            const msg = document.getElementById('puzzle-message');
            if (msg) {
                msg.classList.remove('hidden');
                setTimeout(() => {
                    msg.style.opacity = '1';
                }, 100);
            }

            startPuzzle();

        }, 2000);
    }, 1500);
}

if (candleSection) {
    candleSection.addEventListener('click', handleCandleInteraction);
    candleSection.addEventListener('touchstart', handleCandleInteraction, { passive: false });
} else {
    console.log("Candle Section not found!");
}

document.addEventListener('cardsFinished', () => {
    console.log("Cards finished. Restarting experience...");

    document.body.style.transition = 'opacity 1s ease';
    document.body.style.opacity = '0';

    setTimeout(() => {
        window.location.reload();
    }, 1000);
});
