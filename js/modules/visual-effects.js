/* --- BACKGROUND STARS --- */
export const initBackgroundStars = () => {
    const container = document.getElementById('particles-container') || document.querySelector('.particles');
    if (!container) return;

    const particleCount = 60;
    const colors = ['#ff1744', '#d500f9', '#2979ff', '#00e676', '#ffea00', '#ff9100'];

    for (let i = 0; i < particleCount; i++) {
        const p = document.createElement('div');
        p.classList.add('particle');
        p.classList.add('bg-confetti');

        p.style.background = colors[Math.floor(Math.random() * colors.length)];

        const size = Math.random() * 6 + 4;
        p.style.width = `${size}px`;
        p.style.height = `${size}px`;

        p.style.borderRadius = Math.random() > 0.5 ? '50%' : '0%';

        p.style.left = `${Math.random() * 100}%`;
        p.style.top = `${Math.random() * 100}%`;

        p.style.transform = `rotate(${Math.random() * 360}deg)`;

        p.style.animationDelay = `${Math.random() * 5}s`;
        p.style.animationDuration = `${Math.random() * 4 + 3}s`;

        container.appendChild(p);
    }
};

/* --- CURSOR TRAIL --- */
export const initCursorTrail = () => {
    const createTrail = (x, y) => {
        const particleCount = 4;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.classList.add('trail-particle');

            const rand = Math.random();
            if (rand > 0.8) {
                particle.classList.add('heart');
            } else if (rand > 0.6) {
                particle.classList.add('sparkle');
            }

            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;

            const tx = (Math.random() - 0.5) * 50;
            const ty = -Math.random() * 50 - 20;

            particle.style.setProperty('--tx', `${tx}px`);
            particle.style.setProperty('--ty', `${ty}px`);

            document.body.appendChild(particle);

            setTimeout(() => {
                particle.remove();
            }, 1200);
        }
    };

    let throttleTimer;
    window.addEventListener('mousemove', (e) => {
        if (!throttleTimer) {
            throttleTimer = setTimeout(() => {
                createTrail(e.clientX, e.clientY);
                throttleTimer = null;
            }, 30);
        }
    });

    window.addEventListener('touchmove', (e) => {
        if (!throttleTimer) {
            throttleTimer = setTimeout(() => {
                createTrail(e.touches[0].clientX, e.touches[0].clientY);
                throttleTimer = null;
            }, 30);
        }
    });
};
