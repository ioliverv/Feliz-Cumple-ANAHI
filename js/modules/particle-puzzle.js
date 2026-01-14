/* --- PUZZLE INITIALIZATION --- */
export const initParticlePuzzle = () => {
};

let startPuzzleRef = null;

export const startPuzzle = () => {
    if (startPuzzleRef) startPuzzleRef();
};

export const initParticlePuzzleInternal = () => {
    const canvas = document.getElementById('puzzle-canvas');
    if (!canvas) {
        console.error("Puzzle canvas not found!");
        document.dispatchEvent(new CustomEvent('puzzleSolved'));
        return;
    }

    const ctx = canvas.getContext('2d');
    let width, height;
    let solved = false;

    const cakePath = [
        { x: 0.3, y: 0.8 },
        { x: 0.7, y: 0.8 },
        { x: 0.7, y: 0.5 },
        { x: 0.3, y: 0.5 },
        { x: 0.3, y: 0.8 },

        { x: 0.35, y: 0.5 },
        { x: 0.35, y: 0.3 },
        { x: 0.65, y: 0.3 },
        { x: 0.65, y: 0.5 },

        { x: 0.5, y: 0.3 },
        { x: 0.5, y: 0.15 },
        { x: 0.5, y: 0.1 }
    ];

    let points = [];
    let currentPointIndex = 0;

    const resize = () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;

        const isLandscape = (width / height) > 1.2;
        const stretchX = isLandscape ? 2.5 : 1.0;

        const logicalWidth = 0.5 * stretchX;
        const logicalHeight = 0.8;

        const availWidth = width * 0.9;
        const availHeight = isLandscape ? height * 0.6 : height * 0.8;

        const scaleX = availWidth / logicalWidth;
        const scaleY = availHeight / logicalHeight;
        const scale = Math.min(scaleX, scaleY);

        const offsetX = (width / 2);

        let offsetY;
        if (isLandscape) {
            offsetY = (height * 0.85) - (0.5 * scale);
        } else {
            offsetY = (height / 2) - (0.10 * scale);
        }

        points = cakePath.map(p => {
            const stretchedLocalX = 0.5 + (p.x - 0.5) * stretchX;

            return {
                x: offsetX + ((stretchedLocalX - 0.5) * scale),
                y: offsetY + ((p.y - 0.45) * scale),
                connected: false
            };
        });

    };
    window.addEventListener('resize', resize);

    const mouse = { x: -100, y: -100 };

    const handleMove = (e) => {
        if (solved) return;

        if (e.changedTouches) {
            e.preventDefault();
            mouse.x = e.changedTouches[0].clientX;
            mouse.y = e.changedTouches[0].clientY;
        } else {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        }
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleMove);

    const checkConnections = () => {
        if (solved) return;

        const nextPoint = points[currentPointIndex];
        const dx = mouse.x - nextPoint.x;
        const dy = mouse.y - nextPoint.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 30) {

            if (currentPointIndex > 0) {
                const msg = document.getElementById('puzzle-message');
                if (msg) msg.style.opacity = '0';
            }

            currentPointIndex++;

            if (currentPointIndex >= points.length) {
                solvePuzzle();
            }
        }
    };

    let fadeOpacity = 0;

/* --- DRAW LOOP --- */
    const draw = () => {
        ctx.clearRect(0, 0, width, height);

        ctx.save();
        ctx.globalAlpha = fadeOpacity;

        if (currentPointIndex > 0) {
            ctx.beginPath();
            ctx.strokeStyle = '#ff1744';
            ctx.lineWidth = 4;
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#ff1744';

            ctx.moveTo(points[0].x, points[0].y);

            for (let i = 1; i < currentPointIndex; i++) {
                ctx.lineTo(points[i].x, points[i].y);
            }

            if (!solved && currentPointIndex > 0 && currentPointIndex < points.length) {
                const lastP = points[currentPointIndex - 1];
                ctx.lineTo(mouse.x, mouse.y);
            }

            ctx.stroke();
        }

        points.forEach((p, i) => {
            const isNext = i === currentPointIndex;
            const isConnected = i < currentPointIndex;

            ctx.beginPath();

            const size = isNext ? 8 : (isConnected ? 5 : 4);

            if (isNext) {
                ctx.fillStyle = '#ff4081';
                ctx.shadowBlur = 15;
                ctx.shadowColor = '#ff4081';
            } else if (isConnected) {
                ctx.fillStyle = '#ffeb3b';
                ctx.shadowBlur = 10;
                ctx.shadowColor = '#ffeb3b';
            } else {
                ctx.fillStyle = 'rgba(245, 0, 87, 0.6)';
                ctx.shadowBlur = 0;
            }

            ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;

            if (isNext) {
                ctx.beginPath();
                ctx.strokeStyle = `rgba(255, 64, 129, ${0.5 + Math.sin(Date.now() * 0.01) * 0.3})`;
                ctx.lineWidth = 2;
                ctx.arc(p.x, p.y, size + 5, 0, Math.PI * 2);
                ctx.stroke();
            }
        });

        ctx.restore();

        if (currentPointIndex === 0) {
        }
    };

    const solvePuzzle = () => {
        solved = true;

        setTimeout(() => {
            canvas.style.transition = 'opacity 1s ease';
            canvas.style.opacity = '0';

            document.dispatchEvent(new CustomEvent('puzzleSolved'));

            setTimeout(() => {
                canvas.style.display = 'none';
            }, 1000);
        }, 500);
    };

    const animate = () => {
        if (canvas.style.display === 'none') return;

        if (fadeOpacity < 1) {
            fadeOpacity += 0.015;
            if (fadeOpacity > 1) fadeOpacity = 1;
        }

        checkConnections();
        draw();

        requestAnimationFrame(animate);
    };

    startPuzzleRef = () => {
        canvas.style.display = 'block';
        document.body.style.overflow = 'hidden';
        fadeOpacity = 0;
        resize();
        animate();
    };
};

initParticlePuzzleInternal();
