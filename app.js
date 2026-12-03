// ==========================================
// PROVIMARKET - FUNCIONES GENERALES
// ==========================================

function getCart() {
    try {
        const cart = JSON.parse(
            localStorage.getItem("provimarket_cart") || "[]"
        );

        return Array.isArray(cart) ? cart : [];

    } catch {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(
        "provimarket_cart",
        JSON.stringify(cart)
    );

    updateCartCount();
}

function updateCartCount() {
    const cart = getCart();

    const total = cart.reduce(
        (sum, product) =>
            sum + (Number(product.quantity) || 0),
        0
    );

    const counter = document.getElementById("cartCount");

    if (counter) {
        counter.textContent = total;
    }
}

// ==========================================
// PRECIOS EN PESOS CHILENOS
// ==========================================

function formatPrice(price) {
    return new Intl.NumberFormat("es-CL", {
        style: "currency",
        currency: "CLP",
        maximumFractionDigits: 0
    }).format(price);
}

// ==========================================
// NOTIFICACIONES
// ==========================================

let notificationTimer;

function showNotification(message) {
    const notification =
        document.getElementById("notification");

    if (!notification) return;

    notification.textContent = message;
    notification.classList.add("show");

    clearTimeout(notificationTimer);

    notificationTimer = setTimeout(() => {
        notification.classList.remove("show");
    }, 3000);
}

// ==========================================
// BUSCADOR GENERAL
// ==========================================

function initializeSearch() {
    const form = document.getElementById("searchForm");
    const input = document.getElementById("searchInput");

    if (!form || !input) return;

    form.addEventListener("submit", event => {
        event.preventDefault();

        const query = input.value.trim();

        if (document.getElementById("productGrid")) {
            return;
        }

        window.location.href =
            "catalogo.html?buscar=" +
            encodeURIComponent(query);
    });
}

// ==========================================
// REDES SOCIALES
// ==========================================

function initializeSocialLinks() {
    const facebook =
        document.getElementById("shareFacebook");

    const whatsapp =
        document.getElementById("shareWhatsApp");

    const copyLink =
        document.getElementById("copyLink");

    const url = new URL(
        "index.html",
        window.location.href
    ).href;

    if (facebook) {
        facebook.addEventListener("click", () => {
            window.open(
                "https://www.facebook.com/sharer/sharer.php?u=" +
                encodeURIComponent(url),
                "_blank",
                "noopener,noreferrer"
            );
        });
    }

    if (whatsapp) {
        whatsapp.addEventListener("click", () => {
            const message =
                "Conoce el prototipo de ProviMarket: " + url;

            window.open(
                "https://wa.me/?text=" +
                encodeURIComponent(message),
                "_blank",
                "noopener,noreferrer"
            );
        });
    }

    if (copyLink) {
        copyLink.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(url);

                showNotification(
                    "Enlace copiado correctamente."
                );

            } catch {
                showNotification(
                    "No fue posible copiar el enlace."
                );
            }
        });
    }
}

// ==========================================
// PREFERENCIAS DE PRIVACIDAD
// ==========================================

function getPrivacyPreferences() {
    try {
        return JSON.parse(
            localStorage.getItem("provimarket_privacy") || "{}"
        ) || {};

    } catch {
        return {};
    }
}

// ==========================================
// HISTORIAL DE RECOMPENSAS
// ==========================================

function getRewardHistory() {
    try {
        const records = JSON.parse(
            localStorage.getItem("provimarket_rewards") || "[]"
        );

        return Array.isArray(records) ? records : [];

    } catch {
        return [];
    }
}

// ==========================================
// VALIDACIÓN DE CUPONES
// ==========================================

function validateCoupon(code, subtotal) {

    const invalid = message => ({
        valid: false,
        discount: 0,
        freeShipping: false,
        message
    });

    const valid = (
        discount,
        freeShipping = false,
        reward = false
    ) => ({
        valid: true,
        discount,
        freeShipping,
        reward
    });

    // SIN CUPÓN

    if (!code) {
        return valid(0);
    }

    // CUPÓN DE DESCUENTO DEL 10%

    if (code === "PROVI10") {
        return valid(
            Math.round(subtotal * 0.1)
        );
    }

    // CUPÓN DE BIENVENIDA

    if (code === "BIENVENIDA") {
        return subtotal >= 10000
            ? valid(1000)
            : invalid("Compra mínima de $10.000.");
    }

    // CUPONES GENERADOS MEDIANTE RECOMPENSAS

    const record = getRewardHistory().find(
        reward => reward && reward.code === code
    );

    if (!record) {
        return invalid("Código no válido.");
    }

    // IMPEDIR REUTILIZACIÓN

    if (record.used !== false) {
        return invalid(
            "Este cupón ya fue utilizado o no está disponible."
        );
    }

    // DESPACHO GRATUITO

    if (record.type === "shipping") {
        return valid(0, true, true);
    }

    // DESCUENTO DE MONTO FIJO

    if (
        record.type === "fixed" &&
        Number.isFinite(record.value) &&
        record.value > 0
    ) {
        return valid(
            Math.min(subtotal, record.value),
            false,
            true
        );
    }

    return invalid("Recompensa no válida.");
}

// ==========================================
// INICIALIZACIÓN GENERAL
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();
    initializeSearch();
    initializeSocialLinks();

    console.log(
        "ProviMarket iniciado correctamente."
    );
});

// SINCRONIZACIÓN ENTRE PESTAÑAS

window.addEventListener(
    "storage",
    updateCartCount
);