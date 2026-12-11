import { formatMoney } from './state.js';

export function showToast(message) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 2800);
}

export function updatePlayerHeader(nickname, edition) {
    const nickEl = document.getElementById('currentNick');
    const subEl = document.getElementById('userEditionLabel');
    const avatarEl = document.getElementById('userAvatarImg');
    const cartNickEl = document.getElementById('cartPlayerNick');

    nickEl.textContent = nickname;
    cartNickEl.textContent = `${nickname} (${edition})`;

    if (nickname === 'Invitado') {
        subEl.textContent = 'HAZ CLIC PARA VINCULAR CUENTA';
        avatarEl.src = 'https://mc-heads.net/avatar/MHF_Question/40';
    } else {
        subEl.textContent = `EDICIÓN ${edition} • CAMBIAR`;
        const cleanNick = nickname.replace(/^\./, '');
        avatarEl.src = `https://mc-heads.net/avatar/${encodeURIComponent(cleanNick)}/40`;
    }
}

export function renderCategories(categories, activeId, onSelect) {
    const list = document.getElementById('categoryList');
    list.innerHTML = '';

    categories.forEach((cat) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `category-item ${activeId === cat.id ? 'active' : ''}`;
        btn.innerHTML = `
            <span class="cat-left">
                <span>${cat.icon}</span>
                <span>${cat.name}</span>
            </span>
            ${cat.hasSub ? '<span>⌄</span>' : ''}
        `;
        btn.addEventListener('click', () => onSelect(cat));
        li.appendChild(btn);
        list.appendChild(li);
    });
}

export function renderEvents(events) {
    const list = document.getElementById('eventsMiniList');
    list.innerHTML = '';

    events.forEach((ev) => {
        const li = document.createElement('li');
        li.className = 'event-mini-card';
        li.innerHTML = `<strong>${ev.title}</strong><span>${ev.schedule}</span>`;
        list.appendChild(li);
    });
}

export function renderPackages(packages, onOpenPackage) {
    const grid = document.getElementById('packagesGrid');
    grid.innerHTML = '';

    if (packages.length === 0) {
        grid.innerHTML = '<p style="color:#94a3b8;">Aún no hay paquetes publicados en esta modalidad.</p>';
        return;
    }

    packages.forEach((pkg) => {
        const card = document.createElement('article');
        card.className = 'package-card';
        card.style.setProperty('--accent', pkg.accent);
        card.innerHTML = `
            <span class="discount-tag">${pkg.discount}</span>
            <div class="pkg-icon">${pkg.badge}</div>
            <div class="pkg-details">
                <h3 class="pkg-title">${pkg.title}</h3>
                <div class="pkg-prices">
                    <span class="old-price">${formatMoney(pkg.oldPrice)}</span>
                    <span class="new-price">${formatMoney(pkg.price)}</span>
                </div>
            </div>
        `;
        card.addEventListener('click', () => onOpenPackage(pkg));
        grid.appendChild(card);
    });
}