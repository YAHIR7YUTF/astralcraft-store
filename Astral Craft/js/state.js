const STORAGE_KEY = 'astralcraft_store_state_v2';

export function loadSavedState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            return { nickname: 'Invitado', edition: 'JAVA', cart: [], coupon: null, localOrders: [] };
        }
        const parsed = JSON.parse(raw);
        return {
            nickname: parsed.nickname || 'Invitado',
            edition: parsed.edition || 'JAVA',
            cart: Array.isArray(parsed.cart) ? parsed.cart : [],
            coupon: parsed.coupon || null,
            localOrders: Array.isArray(parsed.localOrders) ? parsed.localOrders : [],
        };
    } catch {
        return { nickname: 'Invitado', edition: 'JAVA', cart: [], coupon: null, localOrders: [] };
    }
}

export function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function formatMoney(amount) {
    return `$${Number(amount).toFixed(2)} USD`;
}