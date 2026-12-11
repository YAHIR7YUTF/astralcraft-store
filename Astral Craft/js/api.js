export async function loadStoreBundle() {
    const [configRes, categoriesRes, packagesRes, eventsRes] = await Promise.all([
        fetch('css/data/config.json'),
        fetch('css/data/categories.json'),
        fetch('css/data/packages.json'),
        fetch('css/data/events.json'),
    ]);

    if (!configRes.ok || !categoriesRes.ok || !packagesRes.ok || !eventsRes.ok) {
        throw new Error('No se pudieron cargar los archivos JSON de AstralCraft.');
    }

    const [config, categories, packages, events] = await Promise.all([
        configRes.json(),
        categoriesRes.json(),
        packagesRes.json(),
        eventsRes.json(),
    ]);

    return { config, categories, packages, events };
}

export async function submitOrderToBackend(orderPayload) {
    const response = await fetch('http://127.0.0.1:5000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
    });
    return response.json();
}

export async function fetchOrdersFromBackend() {
    const response = await fetch('http://127.0.0.1:5000/api/orders');
    return response.json();
}