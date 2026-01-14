/* --- TEXT ANIMATION --- */
export function initTextAnimation() {
    console.log("Initializing Text Animation Module...");
    const title = document.querySelector('.birthday-title');

    if (!title) {
        console.warn("Birthday title not found!");
        return;
    }

    const wrapLetters = (element, className) => {
        if (element.children.length === 0 && element.textContent.trim().length > 0) {
            const text = element.textContent;
            element.innerHTML = '';

            const chars = text.split('');

            chars.forEach((char, index) => {
                const span = document.createElement('span');

                if (char.trim() !== '') {
                    span.textContent = char;
                    span.classList.add(className);
                } else {
                    span.style.display = 'inline-block';
                    span.innerHTML = '&nbsp;';
                }

                element.appendChild(span);
            });
        }
    };


    const nodes = Array.from(title.childNodes);
    let titleIndex = 0;

    nodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0) {
            const text = node.textContent;
            const fragment = document.createDocumentFragment();
            text.split('').forEach(char => {
                const span = document.createElement('span');
                if (char.trim() !== '') {
                    span.textContent = char;
                    span.classList.add('bouncing-letter');
                    span.style.animationDelay = `${titleIndex * 0.1}s`;
                    titleIndex++;
                } else {
                    span.innerHTML = '&nbsp;';
                    span.style.display = 'inline-block';
                }
                fragment.appendChild(span);
            });
            title.replaceChild(fragment, node);
        }
    });

    const nameSpan = title.querySelector('.name');
    if (nameSpan) {
        wrapLetters(nameSpan, 'bouncing-letter');
        const children = nameSpan.querySelectorAll('.bouncing-letter');
        children.forEach((child, i) => {
            child.style.animationDelay = `${titleIndex * 0.1}s`;
            titleIndex++;
        });
    }
}
