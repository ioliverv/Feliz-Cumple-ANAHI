/* --- CAKE SPLATTER --- */
export function triggerCakeSplatter() {
    const splatter = document.getElementById('cake-splatter');
    if (!splatter) {
        console.warn('Splatter container not found');
        return;
    }

    splatter.innerHTML = '';
    splatter.style.transition = 'none';
    splatter.classList.add('visible');
    splatter.style.opacity = '0';

    requestAnimationFrame(() => {
        splatter.style.transition = 'opacity 0.3s ease-out';
        splatter.style.opacity = '1';
    });

    const centerX = 50;
    const centerY = 50;

    for (let i = 0; i < 25; i++) {
        const splat = document.createElement('div');
        splat.classList.add('cream-drip');

        const r = Math.random();
        if (r > 0.7) splat.classList.add('choco');
        else if (r > 0.9) splat.classList.add('pink');

        const size = 100 + Math.random() * 200;
        splat.style.width = `${size}px`;
        splat.style.height = `${size}px`;

        const angle = (i / 25) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        const distance = 5 + Math.random() * 40;

        const offsetX = Math.cos(angle) * distance;
        const offsetY = Math.sin(angle) * distance;

        splat.style.left = `${centerX + offsetX}vw`;
        splat.style.top = `${centerY + offsetY}vh`;
        splat.style.transform = 'translate(-50%, -50%)';

        splat.style.opacity = '0';
        splat.style.transition = `opacity ${0.2 + Math.random() * 0.3}s ease-out`;

        splatter.appendChild(splat);

        setTimeout(() => {
            splat.style.opacity = '1';
        }, i * 20);
    }

    for (let i = 0; i < 30; i++) {
        const blob = document.createElement('div');
        blob.classList.add('cream-drip');

        const r = Math.random();
        if (r > 0.8) blob.classList.add('choco');
        else if (r > 0.9) blob.classList.add('pink');

        const size = 60 + Math.random() * 150;
        blob.style.width = `${size}px`;
        blob.style.height = `${size}px`;

        blob.style.left = `${Math.random() * 100}vw`;
        blob.style.top = `${-50 + Math.random() * 50}px`;

        const duration = 2 + Math.random() * 3;
        blob.style.transition = `transform ${duration}s cubic-bezier(0.5, 0, 0.5, 1)`;

        splatter.appendChild(blob);

        requestAnimationFrame(() => {
            blob.style.transform = `translateY(${50 + Math.random() * 100}vh) scaleY(${1 + Math.random()})`;
        });
    }

    setTimeout(() => {
        splatter.style.transition = 'opacity 2.5s ease-out';
        splatter.style.opacity = '0';

        setTimeout(() => {
            splatter.classList.remove('visible');
            splatter.innerHTML = '';
        }, 2500);
    }, 2000);

    console.log('Cake Splatter Effect triggered! 🎂💥');
}
