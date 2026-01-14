/* --- CONFIGURATION --- */
const messages = [
    "✨ Es tu día ✨",
    "🎂 Feliz cumpleaños 🎂",
    "💛 Que este año te trate bonito 💛",
    "🌸 Disfruta cada momento 🌸",
    "😄 Sonríe mucho hoy 😄",
    "✨ Pide un deseo ✨",
    "🎉 Que no falten razones para celebrar 🎉",
    "🌟 Lo mejor para ti 🌟",
    "🌈 Que vengan cosas lindas 🌈",
    "💛 Disfruta tu día 💛"
];

/* --- CONFETTI LOGIC --- */
export const celebrate = () => {
    const colors = ['#ff1744', '#d500f9', '#2979ff', '#00e676', '#ffea00', '#ff9100'];

    const spawnConfetti = () => {
        const c = document.createElement('div');
        c.classList.add('confetti-rain');
        c.style.left = `${Math.random() * 100}%`;
        c.style.background = colors[Math.floor(Math.random() * colors.length)];
        c.style.animationDuration = `${Math.random() * 2 + 3}s`;
        document.body.appendChild(c);
        setTimeout(() => c.remove(), 5000);
    };

    const spawnBalloon = () => {
        const b = document.createElement('div');
        b.classList.add('balloon-anim');
        b.style.left = `${Math.random() * 100}%`;
        b.style.background = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 20 + 30;
        b.style.width = `${size}px`;
        b.style.height = `${size * 1.2}px`;
        b.style.animationDuration = `${Math.random() * 3 + 5}s`;
        document.body.appendChild(b);
        setTimeout(() => b.remove(), 8000);
    };

    const burstInterval = setInterval(() => {
        spawnConfetti(); spawnConfetti(); spawnConfetti(); spawnConfetti(); spawnConfetti();
        if (Math.random() > 0.3) spawnBalloon();
    }, 50);

    setTimeout(() => {
        clearInterval(burstInterval);

        setInterval(() => {
            spawnConfetti();
            if (Math.random() > 0.8) spawnBalloon();
        }, 800);
    }, 3000);
};

export const explodeConfetti = (x, y) => {
    const burstCount = 15;
    const colors = ['#ff007f', '#ff1744', '#00e676', '#2979ff', '#ffd740'];

    for (let i = 0; i < burstCount; i++) {
        const c = document.createElement('div');
        c.classList.add('confetti-piece');
        c.style.left = `${x}px`;
        c.style.top = `${y}px`;
        c.style.position = 'fixed';

        const scatterX = (Math.random() - 0.5) * 200;
        const scatterY = (Math.random() - 0.5) * 200;

        c.style.background = colors[Math.floor(Math.random() * colors.length)];

        c.style.transition = 'transform 1s ease-out, opacity 1s ease-out';
        c.style.transform = 'translate(0,0) scale(1)';
        c.style.opacity = '1';

        document.body.appendChild(c);

        requestAnimationFrame(() => {
            c.style.transform = `translate(${scatterX}px, ${scatterY}px) scale(0.5) rotate(${Math.random() * 360}deg)`;
            c.style.opacity = '0';
        });

        setTimeout(() => c.remove(), 1000);
    }
};

export const initGlobalConfetti = () => {
    document.addEventListener('click', (e) => {
        explodeConfetti(e.clientX, e.clientY);
    });
};

/* --- INTERACTIVE DECORATIONS --- */
export function initInteractiveDecorations() {
    console.log("Initializing Interactive Decorations...");

    const balloons = document.querySelectorAll('.deco-balloon');
    const gifts = document.querySelectorAll('.deco-gift');

    balloons.forEach(balloon => {
        balloon.style.pointerEvents = 'auto';
        balloon.style.cursor = 'pointer';

        balloon.addEventListener('click', (e) => {
            e.stopPropagation();
            handleBalloonClick(balloon, e);
        });

        balloon.addEventListener('touchstart', (e) => {
            e.stopPropagation();
            handleBalloonClick(balloon, e);
        }, { passive: false });
    });

    gifts.forEach(gift => {
        gift.style.pointerEvents = 'auto';
        gift.style.cursor = 'pointer';

        gift.addEventListener('click', (e) => {
            e.stopPropagation();
            handleGiftClick(gift, e);
        });

        gift.addEventListener('touchstart', (e) => {
            e.stopPropagation();
            handleGiftClick(gift, e);
        }, { passive: false });
    });
}

/* --- EXPLOSION SEQUENCE --- */
let explosionTimeout;

export function startExplosionSequence() {
    console.log("Starting Explosion Sequence...");
    const items = [
        ...document.querySelectorAll('.deco-balloon'),
        ...document.querySelectorAll('.deco-gift')
    ];

    items.sort(() => Math.random() - 0.5);

    let index = 0;

    function popNext() {
        if (index >= items.length) return;

        const item = items[index];
        index++;

        if (item.classList.contains('popped') || item.classList.contains('opened')) {
            popNext();
            return;
        }

        if (item.classList.contains('deco-balloon')) {
            handleBalloonClick(item, null);
        } else {
            handleGiftClick(item, null);
        }

        const delay = 800 + Math.random() * 700;
        explosionTimeout = setTimeout(popNext, delay);
    }

    setTimeout(popNext, 1000);
}

/* --- CLICK HANDLERS --- */
function handleBalloonClick(element, event) {
    if (element.classList.contains('popped')) return;
    element.classList.add('popped');

    element.style.transition = "transform 0.1s ease-out, opacity 0.1s ease-out";
    element.style.transform = "scale(1.4)";
    element.style.opacity = "0";

    const rect = element.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top;

    showFloatingMessage(x, y);
    explodeConfetti(x, y);

    setTimeout(() => {
        element.style.display = 'none';
    }, 200);
}

function handleGiftClick(element, event) {
    if (element.classList.contains('opened')) return;
    element.classList.add('opened');

    element.style.transition = "transform 0.5s ease-in, opacity 0.5s ease-in";
    element.style.transform = "scale(1.2) rotate(360deg)";
    element.style.opacity = "0";

    const rect = element.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top;

    showFloatingMessage(x, y);
    explodeConfetti(x, y);

    setTimeout(() => {
        element.style.display = 'none';
    }, 500);
}

function showFloatingMessage(x, y) {
    const msg = messages[Math.floor(Math.random() * messages.length)];

    const floatEl = document.createElement('div');
    floatEl.textContent = msg;
    floatEl.className = 'floating-message';

    floatEl.style.left = `${x}px`;
    floatEl.style.top = `${y}px`;

    document.body.appendChild(floatEl);

    setTimeout(() => {
        floatEl.remove();
    }, 2000);
}
