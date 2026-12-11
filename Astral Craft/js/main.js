import { loadStoreBundle, submitOrderToBackend } from './api.js';
import { loadSavedState, saveState, formatMoney } from './state.js';
import { showToast, updatePlayerHeader, renderCategories, renderEvents, renderPackages } from './ui.js';
import { buildOrdersModalHtml } from './orders.js';

document.addEventListener('DOMContentLoaded', async () => {
    const state = loadSavedState();
    let storeData = null;
    let activeCategory = null;

    const modalBackdrop = document.getElementById('modalBackdrop');
    const modalBody = document.getElementById('modalBody');
    const cartDrawer = document.getElementById('cartDrawer');

    function openModal(html) {
        modalBody.innerHTML = html;
        modalBackdrop.hidden = false;
    }

    function closeModal() {
        modalBackdrop.hidden = true;
        modalBody.innerHTML = '';
    }

    document.getElementById('closeModal').addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closeModal();
    });

    document.getElementById('openCartBtn').addEventListener('click', () => {
        cartDrawer.classList.add('open');
    });
    document.getElementById('closeCartBtn').addEventListener('click', () => {
        cartDrawer.classList.remove('open');
    });

    document.getElementById('openOrdersHistoryBtn').addEventListener('click', async () => {
        openModal('<h3>Cargando órdenes...</h3>');
        const html = await buildOrdersModalHtml(state.localOrders);
        openModal(html);
    });

    function refreshCartUI() {
        const list = document.getElementById('cartItemsList');
        const badge = document.getElementById('cartCountBadge');
        list.innerHTML = '';

        let totalCount = 0;
        let subtotal = 0;

        state.cart.forEach((item, index) => {
            totalCount += item.quantity;
            subtotal += item.price * item.quantity;

            const row = document.createElement('div');
            row.className = 'cart-item-row';
            row.innerHTML = `
                <div>
                    <strong>${item.title}</strong>
                    <div style="font-size:0.78rem;color:#94a3b8;">
                        ${item.quantity} x ${formatMoney(item.price)}
                    </div>
                </div>
                <button type="button" data-idx="${index}">Eliminar</button>
            `;
            row.querySelector('button').addEventListener('click', () => {
                state.cart.splice(index, 1);
                saveState(state);
                refreshCartUI();
            });
            list.appendChild(row);
        });

        if (state.cart.length === 0) {
            list.innerHTML = '<p style="color:#94a3b8;font-size:0.86rem;">Tu carrito está vacío.</p>';
        }

        const rate = state.coupon && storeData?.config?.coupons?.[state.coupon]
            ? storeData.config.coupons[state.coupon]
            : 0;
        const discount = subtotal * rate;
        const total = Math.max(0, subtotal - discount);

        badge.textContent = String(totalCount);
        document.getElementById('cartSubtotal').textContent = formatMoney(subtotal);
        document.getElementById('cartDiscount').textContent = `-${formatMoney(discount)}`;
        document.getElementById('cartTotal').textContent = formatMoney(total);
    }

    function openPackageModal(pkg) {
        const perksHtml = pkg.perks.map((p) => `<li>${p}</li>`).join('');
        openModal(`
            <h3>${pkg.badge} ${pkg.title}</h3>
            <p style="margin-top:6px;">
                Precio: <strong>${formatMoney(pkg.price)}</strong>
                <span style="text-decoration:line-through;color:#94a3b8;margin-left:6px;">${formatMoney(pkg.oldPrice)}</span>
            </p>
            <ul class="modal-list">${perksHtml}</ul>
            <button type="button" class="btn-discord" id="modalAddCartBtn">Añadir al Carrito</button>
        `);

        document.getElementById('modalAddCartBtn').addEventListener('click', () => {
            const existing = state.cart.find((item) => item.id === pkg.id);
            if (existing) {
                existing.quantity += 1;
            } else {
                state.cart.push({ id: pkg.id, title: pkg.title, price: pkg.price, quantity: 1 });
            }
            saveState(state);
            refreshCartUI();
            closeModal();
            showToast(`Añadido: ${pkg.title}`);
        });
    }

    storeData = await loadStoreBundle();
    const { config, categories, packages, events } = storeData;

    document.getElementById('serverVersionTag').textContent = config.versionTag;
    document.getElementById('serverIp').textContent = config.ip;
    document.getElementById('playersCount').textContent = config.playersOnline.toLocaleString();
    document.getElementById('discordCount').textContent = config.discordMembers.toLocaleString();
    document.getElementById('discordLink').href = config.discordUrl;
    document.getElementById('supportDiscordBtn').href = config.discordUrl;
    document.getElementById('goalTitle').textContent = config.goalTitle;
    document.getElementById('goalPercent').textContent = `${config.goalPercent}%`;
    document.getElementById('goalBar').style.width = `${config.goalPercent}%`;
    document.getElementById('topDonorName').textContent = config.topDonor.name;
    document.getElementById('topDonorAmount').textContent = config.topDonor.amount;
    document.getElementById('topDonorAvatar').src = `https://mc-heads.net/avatar/${config.topDonor.name}/36`;

    document.getElementById('welcomeText').innerHTML = `
        Bienvenido a la tienda oficial de <strong>${config.serverName}</strong>.
        Selecciona una modalidad en el menú izquierdo para explorar rangos, llaves y monedas.
        ¿Necesitas ayuda? Únete a nuestro <a href="${config.discordUrl}" target="_blank" rel="noopener">Discord oficial</a>.
    `;

    renderEvents(events);
    updatePlayerHeader(state.nickname, state.edition);
    refreshCartUI();

    const showFeatured = () => {
        activeCategory = null;
        document.getElementById('catalogHeading').textContent = 'PAQUETES DESTACADOS';
        document.getElementById('resetFilterBtn').hidden = true;
        renderCategories(categories, null, handleCategorySelect);
        renderPackages(packages.filter((p) => p.featured), openPackageModal);
    };

    const handleCategorySelect = (cat) => {
        activeCategory = cat.id;
        document.getElementById('catalogHeading').textContent = `MODALIDAD: ${cat.name}`;
        document.getElementById('resetFilterBtn').hidden = false;
        renderCategories(categories, activeCategory, handleCategorySelect);
        renderPackages(packages.filter((p) => p.category === cat.id), openPackageModal);
    };

    document.getElementById('resetFilterBtn').addEventListener('click', showFeatured);
    showFeatured();

    document.getElementById('copyIpBtn').addEventListener('click', async () => {
        await navigator.clipboard.writeText(config.ip);
        document.getElementById('copyStatus').textContent = '¡IP COPIADA AL PORTAPAPELES!';
        showToast(`IP copiada: ${config.ip}`);
        setTimeout(() => {
            document.getElementById('copyStatus').textContent = 'HAZ CLIC PARA COPIAR IP';
        }, 2200);
    });

    document.getElementById('openLoginModal').addEventListener('click', () => {
        openModal(`
            <h3>Vincular Cuenta de AstralCraft</h3>
            <p style="font-size:0.84rem;color:#94a3b8;">Ingresa tu nombre exacto dentro del servidor.</p>
            <input type="text" id="nickField" class="modal-input" maxlength="20"
                   value="${state.nickname === 'Invitado' ? '' : state.nickname}" placeholder="Ej. Yahir8K">
            <select id="editionField" class="modal-select">
                <option value="JAVA" ${state.edition === 'JAVA' ? 'selected' : ''}>Minecraft Java Edition</option>
                <option value="BEDROCK" ${state.edition === 'BEDROCK' ? 'selected' : ''}>Minecraft Bedrock (Geyser)</option>
            </select>
            <button type="button" class="btn-discord" id="saveAccountBtn">Guardar Cuenta</button>
        `);

        document.getElementById('saveAccountBtn').addEventListener('click', () => {
            const rawNick = document.getElementById('nickField').value.trim();
            const edition = document.getElementById('editionField').value;
            state.nickname = rawNick || 'Invitado';
            state.edition = edition;
            saveState(state);
            updatePlayerHeader(state.nickname, state.edition);
            closeModal();
            showToast(`Cuenta vinculada: ${state.nickname} (${state.edition})`);
        });
    });

    document.getElementById('applyCouponBtn').addEventListener('click', () => {
        const code = document.getElementById('couponInput').value.trim().toUpperCase();
        if (config.coupons[code]) {
            state.coupon = code;
            saveState(state);
            refreshCartUI();
            showToast(`Cupón ${code} aplicado (${config.coupons[code] * 100}% OFF)`);
        } else {
            showToast('Cupón inválido o expirado');
        }
    });

    document.getElementById('checkoutBtn').addEventListener('click', async () => {
        if (state.nickname === 'Invitado') {
            showToast('Primero vincula tu nick de Minecraft arriba a la derecha.');
            return;
        }
        if (state.cart.length === 0) {
            showToast('Agrega al menos un paquete al carrito.');
            return;
        }

        const payload = {
            nickname: state.nickname,
            edition: state.edition,
            coupon: state.coupon,
            items: state.cart,
        };

        try {
            const result = await submitOrderToBackend(payload);
            state.localOrders.unshift({
                order_id: result.order_id,
                nickname: state.nickname,
                edition: state.edition,
                total: result.total,
            });
            saveState(state);
            showToast(`Orden #${result.order_id} creada. Total: ${formatMoney(result.total)}`);
        } catch {
            const fallbackId = `LOC-${Math.floor(1000 + Math.random() * 9000)}`;
            const subtotal = state.cart.reduce((s, i) => s + i.price * i.quantity, 0);
            const rate = state.coupon && config.coupons[state.coupon] ? config.coupons[state.coupon] : 0;
            const total = Number((subtotal * (1 - rate)).toFixed(2));
            state.localOrders.unshift({
                order_id: fallbackId,
                nickname: state.nickname,
                edition: state.edition,
                total,
            });
            saveState(state);
            showToast(`Orden ${fallbackId} guardada localmente (${formatMoney(total)}).`);
        }
    });

    document.querySelectorAll('.btn-legal').forEach((btn) => {
        btn.addEventListener('click', () => {
            openModal(`
                <h3>${btn.dataset.legal}</h3>
                <p style="margin-top:10px;font-size:0.88rem;color:#cbd5e1;">
                    Documento oficial de <strong>AstralCraft Network</strong>. Todas las compras financian el mantenimiento
                    del host, desarrollo de modalidades y eventos comunitarios.
                </p>
            `);
        });
    });
});