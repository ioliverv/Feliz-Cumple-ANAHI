/* --- CARDS LOGIC --- */
export const startCards = () => {
    const container = document.getElementById('card-section');
    if (!container) return;

    container.classList.remove('hidden');
    void container.offsetWidth;
    container.classList.add('visible');

    const messages = [
        "Helloow<br>Feliz cumpleaños<br>ANAHI🎉💛",
        "Hoy es tu dia, disfrútalo mucho y pasalo hermoso como tu mereces 🎂✨",
        "Que este día te trate bonito,<br>que te regale sonrisas 😄,y momentos lindos como uno de muchos ✨",
        "Esto es solo un pequeño detalle, de muchos que mereces para celebrarte 🎁",
        "Ojalá te haya gustado.<br>Con cariño,<br>Oliver 🤗"
    ];

    let currentIndex = 0;

    const createCard = (index) => {
        if (index >= messages.length) {
            console.log("All cards shown");
            return;
        }

        const card = document.createElement('div');
        card.classList.add('message-card');
        card.classList.add('card-enter');
        if (index === messages.length - 1) card.classList.add('final-card');

        const text = document.createElement('p');
        text.innerHTML = messages[index];
        card.appendChild(text);

        if (index < messages.length - 1) {
            const hint = document.createElement('span');
            hint.classList.add('hint');
            hint.textContent = "(Toca para continuar)";
            card.appendChild(hint);
        }

        card.addEventListener('click', () => {
            if (index < messages.length - 1) {
                card.classList.remove('card-enter');
                card.classList.add('card-exit');

                setTimeout(() => {
                    card.remove();
                    createCard(index + 1);
                }, 500);
            } else {
                card.classList.remove('card-enter');
                card.classList.add('fly-away');

                setTimeout(() => {
                    const event = new CustomEvent('cardsFinished');
                    document.dispatchEvent(event);
                }, 1000);

                setTimeout(() => {
                    card.remove();
                }, 1500);
            }
        });

        container.appendChild(card);
    };

    setTimeout(() => {
        createCard(0);
    }, 1000);
};
