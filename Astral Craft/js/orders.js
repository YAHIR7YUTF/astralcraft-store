import { fetchOrdersFromBackend } from './api.js';
import { formatMoney } from './state.js';

export async function buildOrdersModalHtml(localOrders) {
    let orders = localOrders;

    try {
        const remote = await fetchOrdersFromBackend();
        if (Array.isArray(remote.orders) && remote.orders.length > 0) {
            orders = remote.orders;
        }
    } catch {
        // Usa el historial local si el backend Python está apagado
    }

    if (!orders || orders.length === 0) {
        return `
            <h3>Historial de Órdenes</h3>
            <p style="margin-top:8px;color:#94a3b8;font-size:0.88rem;">
                Aún no hay órdenes registradas en AstralCraft.
            </p>
        `;
    }

    const cards = orders.map((ord) => `
        <div class="order-history-card">
            <div><strong>Orden #${ord.order_id}</strong> — ${formatMoney(ord.total)}</div>
            <div style="color:#94a3b8;font-size:0.78rem;">
                Jugador: ${ord.nickname} (${ord.edition})
            </div>
        </div>
    `).join('');

    return `<h3>Historial de Órdenes</h3>${cards}`;
}