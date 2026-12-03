document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // CONFIGURACIÓN GENERAL
    // ==========================================

    const COUPON_KEY = "provimarket_coupon";
    const CART_KEY = "provimarket_cart";
    const ORDER_KEY = "provimarket_order";
    const POINTS_KEY = "provimarket_points";
    const REWARDS_KEY = "provimarket_rewards";
    const PRIVACY_KEY = "provimarket_privacy";

    const SHIPPING_COST = 2990;

    let cart = getCart();

    let coupon = localStorage.getItem(COUPON_KEY) || "";

    let processing = false;

    let pendingPayment = null;

    // ==========================================
    // VALIDAR CARRITO
    // ==========================================

    if (cart.length === 0) {

        window.location.replace("carrito.html");

        return;

    }

    // ==========================================
    // ELEMENTOS DEL HTML
    // ==========================================

    const checkoutForm =
        document.getElementById("checkoutForm");

    const pickupFields =
        document.getElementById("pickupFields");

    const homeFields =
        document.getElementById("homeFields");

    const branch =
        document.getElementById("branch");

    const city =
        document.getElementById("city");

    const address =
        document.getElementById("address");

    const checkoutItems =
        document.getElementById("checkoutItems");

    const payButton =
        document.getElementById("payButton");

    const paymentModal =
        document.getElementById("paymentModal");

    const approvePayment =
        document.getElementById("approvePayment");

    const cancelPayment =
        document.getElementById("cancelPayment");

    const marketing =
        document.getElementById("marketing");

    // ==========================================
    // RECUPERAR PREFERENCIAS DE PRIVACIDAD
    // ==========================================

    if (marketing) {

        marketing.checked =
            getPrivacyPreferences().marketing === true;

    }

    // ==========================================
    // OBTENER MÉTODO DE ENTREGA
    // ==========================================

    function getDeliveryMethod() {

        return document.querySelector(
            'input[name="delivery"]:checked'
        )?.value || "pickup";

    }

    // ==========================================
    // CALCULAR SUBTOTAL
    // ==========================================

    function calculateSubtotal() {

        return cart.reduce((total, product) => {

            return total + product.price * product.quantity;

        }, 0);

    }

    // ==========================================
    // CALCULAR TOTALES
    // ==========================================

    function calculateTotals() {

        const subtotal = calculateSubtotal();

        const delivery = getDeliveryMethod();

        const couponResult = validateCoupon(
            coupon,
            subtotal
        );

        const discount = couponResult.valid

            ? couponResult.discount

            : 0;

        const originalShipping = delivery === "home"

            ? SHIPPING_COST

            : 0;

        const freeShipping =
            couponResult.valid &&
            couponResult.freeShipping &&
            delivery === "home";

        const shipping = freeShipping

            ? 0

            : originalShipping;

        const shippingDiscount =
            originalShipping - shipping;

        const productTotal = Math.max(
            0,
            subtotal - discount
        );

        const total = productTotal + shipping;

        const points = Math.floor(productTotal / 100);

        return {

            subtotal,

            discount,

            shipping,

            shippingDiscount,

            total,

            points,

            delivery,

            couponResult,

            freeShipping

        };

    }

    // ==========================================
    // MOSTRAR PRODUCTOS
    // ==========================================

    function renderProducts() {

        checkoutItems.innerHTML = "";

        cart.forEach(product => {

            const item = document.createElement("div");

            item.className = "checkout-item";

            const image = document.createElement("div");

            image.className = "checkout-item-image";

            image.textContent = product.emoji || "🛍️";

            const info = document.createElement("div");

            info.className = "checkout-item-info";

            const name = document.createElement("strong");

            name.textContent = product.name;

            const quantity = document.createElement("small");

            quantity.textContent =
                "Cantidad: " + product.quantity;

            info.appendChild(name);

            info.appendChild(quantity);

            const price = document.createElement("strong");

            price.className = "checkout-item-price";

            price.textContent = formatPrice(
                product.price * product.quantity
            );

            item.appendChild(image);

            item.appendChild(info);

            item.appendChild(price);

            checkoutItems.appendChild(item);

        });

    }

    // ==========================================
    // ACTUALIZAR MÉTODO DE ENTREGA
    // ==========================================

    function updateDeliveryFields() {

        const delivery = getDeliveryMethod();

        const isHome = delivery === "home";

        pickupFields.hidden = isHome;

        homeFields.hidden = !isHome;

        branch.required = !isHome;

        city.required = isHome;

        address.required = isHome;

        updateSummary();

    }

    // ==========================================
    // ACTUALIZAR RESUMEN
    // ==========================================

    function updateSummary() {

        const totals = calculateTotals();

        document.getElementById("subtotal").textContent =
            formatPrice(totals.subtotal);

        document.getElementById("discount").textContent =
            "-" + formatPrice(totals.discount);

        document.getElementById("shipping").textContent =
            totals.shipping === 0

                ? "Gratis"

                : formatPrice(totals.shipping);

        document.getElementById("finalTotal").textContent =
            formatPrice(totals.total);

        document.getElementById("checkoutPoints").textContent =
            totals.points;

        payButton.disabled =
            processing ||
            cart.length === 0 ||
            !totals.couponResult.valid;

        // MENSAJE DEL BENEFICIO

        let benefitMessage =
            document.getElementById("checkoutBenefitMessage");

        if (!benefitMessage) {

            benefitMessage = document.createElement("p");

            benefitMessage.id = "checkoutBenefitMessage";

            benefitMessage.className = "notice";

            benefitMessage.setAttribute("role", "status");

            payButton.parentNode.insertBefore(
                benefitMessage,
                payButton
            );

        }

        benefitMessage.hidden = true;

        if (!totals.couponResult.valid) {

            benefitMessage.hidden = false;

            benefitMessage.textContent =
                "El cupón ya no es válido. Regresa al carrito.";

        } else if (totals.freeShipping) {

            benefitMessage.hidden = false;

            benefitMessage.textContent =
                "🚚 Tu recompensa de despacho gratuito está aplicada.";

        } else if (
            totals.couponResult.freeShipping &&
            totals.delivery === "pickup"
        ) {

            benefitMessage.hidden = false;

            benefitMessage.textContent =
                "Tu cupón de despacho gratuito no se utilizará " +
                "porque seleccionaste retiro en sucursal.";

        } else if (coupon && totals.discount > 0) {

            benefitMessage.hidden = false;

            benefitMessage.textContent =
                "🏷️ Cupón aplicado: " + coupon;

        }

    }

    // ==========================================
    // CAMBIAR MÉTODO DE ENTREGA
    // ==========================================

    document.querySelectorAll('input[name="delivery"]')
        .forEach(input => {

            input.addEventListener("change", () => {

                updateDeliveryFields();

            });

        });

    // ==========================================
    // VALIDAR DATOS DEL CLIENTE
    // ==========================================

    function validateCustomer() {

        const firstName =
            document.getElementById("firstName").value.trim();

        const lastName =
            document.getElementById("lastName").value.trim();

        const phone =
            document.getElementById("customerPhone").value
                .replace(/\D/g, "");

        if (!firstName || !lastName) {

            showNotification(
                "Completa el nombre y apellido."
            );

            return false;

        }

        if (phone.length < 9 || phone.length > 11) {

            showNotification(
                "Ingresa un teléfono ficticio válido."
            );

            return false;

        }

        if (
            getDeliveryMethod() === "home" &&
            (!city.value.trim() || !address.value.trim())
        ) {

            showNotification(
                "Completa los datos de despacho."
            );

            return false;

        }

        if (
            getDeliveryMethod() === "pickup" &&
            !branch.value
        ) {

            showNotification(
                "Selecciona una sucursal."
            );

            return false;

        }

        const acceptTerms =
            document.getElementById("acceptTerms");

        const acceptPrivacy =
            document.getElementById("acceptPrivacy");

        if (!acceptTerms.checked || !acceptPrivacy.checked) {

            showNotification(
                "Debes aceptar los términos y la política de privacidad."
            );

            return false;

        }

        return checkoutForm.reportValidity();

    }

    // ==========================================
    // VALIDAR CAMBIOS EN EL CARRITO
    // ==========================================

    function cartHasChanged() {

        const currentCart = getCart();

        const currentCoupon =
            localStorage.getItem(COUPON_KEY) || "";

        return (

            JSON.stringify(currentCart) !==
            JSON.stringify(cart) ||

            currentCoupon !== coupon

        );

    }

    // ==========================================
    // ABRIR PAGO SIMULADO
    // ==========================================

    checkoutForm.addEventListener("submit", event => {

        event.preventDefault();

        if (processing) return;

        if (!validateCustomer()) return;

        if (cartHasChanged()) {

            alert(
                "El carrito fue modificado. Revisa nuevamente tu compra."
            );

            window.location.href = "carrito.html";

            return;

        }

        const totals = calculateTotals();

        if (!totals.couponResult.valid) {

            showNotification(
                totals.couponResult.message
            );

            return;

        }

        pendingPayment = {

            total: totals.total,

            delivery: totals.delivery,

            discount: totals.discount,

            shipping: totals.shipping,

            coupon: coupon

        };

        document.getElementById("modalTotal").textContent =
            formatPrice(totals.total);

        paymentModal.showModal();

    });

    // ==========================================
    // CANCELAR PAGO
    // ==========================================

    cancelPayment.addEventListener("click", () => {

        pendingPayment = null;

        paymentModal.close();

        showNotification("Pago simulado cancelado.");

    });

    paymentModal.addEventListener("cancel", () => {

        pendingPayment = null;

    });

    // ==========================================
    // GENERAR NÚMERO DE PEDIDO
    // ==========================================

    function generateOrderId() {

        if (
            typeof crypto !== "undefined" &&
            typeof crypto.randomUUID === "function"
        ) {

            return "PM-" +
                crypto.randomUUID()
                    .slice(0, 12)
                    .toUpperCase();

        }

        return "PM-" + Date.now();

    }

    // ==========================================
    // RECUPERAR PUNTOS
    // ==========================================

    function getAvailablePoints() {

        const points = Number(
            localStorage.getItem(POINTS_KEY) || 0
        );

        return Number.isFinite(points)

            ? Math.max(0, Math.floor(points))

            : 0;

    }

    // ==========================================
    // REGISTRAR CUPÓN UTILIZADO
    // ==========================================

    function registerUsedReward(totals, orderId) {

        if (!coupon || !totals.couponResult.reward) {

            return;

        }

        // NO CONSUMIR EL CUPÓN DE DESPACHO
        // SI EL CLIENTE SELECCIONA RETIRO

        if (
            totals.couponResult.freeShipping &&
            totals.delivery !== "home"
        ) {

            return;

        }

        const rewards = getRewardHistory();

        const reward = rewards.find(item =>

            item.code === coupon &&
            item.used === false

        );

        if (!reward) {

            throw new Error(
                "La recompensa ya no está disponible."
            );

        }

        reward.used = true;

        reward.usedAt = new Date().toISOString();

        reward.orderId = orderId;

        localStorage.setItem(
            REWARDS_KEY,
            JSON.stringify(rewards)
        );

    }

    // ==========================================
    // GUARDAR PREFERENCIAS DE PRIVACIDAD
    // ==========================================

    function saveMarketingPreference() {

        if (!marketing) return;

        const previous = getPrivacyPreferences();

        const preferences = {

            essential: true,

            personalization:
                previous.personalization === true,

            analytics:
                previous.analytics === true,

            marketing:
                marketing.checked,

            updatedAt:
                new Date().toISOString()

        };

        localStorage.setItem(
            PRIVACY_KEY,
            JSON.stringify(preferences)
        );

    }

    // ==========================================
    // RESPALDAR ESTADO ANTES DE LA COMPRA
    // ==========================================

    function createBackup() {

        const keys = [

            CART_KEY,

            COUPON_KEY,

            ORDER_KEY,

            POINTS_KEY,

            REWARDS_KEY,

            PRIVACY_KEY

        ];

        return keys.map(key => ({

            key,

            value: localStorage.getItem(key)

        }));

    }

    function restoreBackup(backup) {

        backup.forEach(item => {

            if (item.value === null) {

                localStorage.removeItem(item.key);

            } else {

                localStorage.setItem(
                    item.key,
                    item.value
                );

            }

        });

        updateCartCount();

    }

    // ==========================================
    // APROBAR PAGO SIMULADO
    // ==========================================

    approvePayment.addEventListener("click", () => {

        if (processing || !pendingPayment) return;

        if (cartHasChanged()) {

            paymentModal.close();

            alert(
                "Tu carrito cambió. Revisa nuevamente los productos."
            );

            window.location.href = "carrito.html";

            return;

        }

        if (!validateCustomer()) {

            paymentModal.close();

            pendingPayment = null;

            return;

        }

        const totals = calculateTotals();

        if (
            !totals.couponResult.valid ||
            totals.total !== pendingPayment.total ||
            totals.delivery !== pendingPayment.delivery ||
            totals.discount !== pendingPayment.discount ||
            totals.shipping !== pendingPayment.shipping ||
            coupon !== pendingPayment.coupon
        ) {

            paymentModal.close();

            pendingPayment = null;

            updateSummary();

            showNotification(
                "Las condiciones de compra cambiaron. Revisa el total."
            );

            return;

        }

        processing = true;

        approvePayment.disabled = true;

        cancelPayment.disabled = true;

        payButton.disabled = true;

        let backup = [];

        try {

            backup = createBackup();

            const orderId = generateOrderId();

            const order = {

                id: orderId,

                date: new Date().toISOString(),

                items: cart,

                subtotal: totals.subtotal,

                discount: totals.discount,

                shipping: totals.shipping,

                shippingDiscount: totals.shippingDiscount,

                total: totals.total,

                points: totals.points,

                coupon: coupon,

                delivery: totals.delivery,

                branch: totals.delivery === "pickup"

                    ? branch.value

                    : "",

                city: totals.delivery === "home"

                    ? city.value

                    : "",

                payment: "Webpay simulado",

                status: "Pago simulado aprobado"

            };

            // REGISTRAR RECOMPENSA UTILIZADA

            registerUsedReward(totals, orderId);

            // ACUMULAR PUNTOS

            const newPoints =
                getAvailablePoints() + totals.points;

            localStorage.setItem(
                POINTS_KEY,
                String(newPoints)
            );

            // GUARDAR PEDIDO

            localStorage.setItem(
                ORDER_KEY,
                JSON.stringify(order)
            );

            // GUARDAR CONSENTIMIENTO PUBLICITARIO

            saveMarketingPreference();

            // LIMPIAR CARRITO Y CUPÓN

            saveCart([]);

            localStorage.removeItem(COUPON_KEY);

            pendingPayment = null;

            paymentModal.close();

            // REDIRIGIR A CONFIRMACIÓN

            window.location.replace(
                "confirmacion.html"
            );

        } catch (error) {

            console.error(
                "Error al procesar la compra:",
                error
            );

            try {

                restoreBackup(backup);

            } catch (restoreError) {

                console.error(
                    "No se pudo restaurar el estado:",
                    restoreError
                );

            }

            processing = false;

            pendingPayment = null;

            approvePayment.disabled = false;

            cancelPayment.disabled = false;

            paymentModal.close();

            updateSummary();

            showNotification(
                "No se pudo completar la compra simulada."
            );

        }

    });

    // ==========================================
    // SINCRONIZAR CAMBIOS
    // ==========================================

    window.addEventListener("storage", event => {

        if (processing) return;

        if (
            event.key === CART_KEY ||
            event.key === COUPON_KEY ||
            event.key === REWARDS_KEY ||
            event.key === null
        ) {

            if (paymentModal.open) {

                paymentModal.close();

            }

            pendingPayment = null;

            if (cartHasChanged()) {

                window.location.replace("carrito.html");

                return;

            }

            updateSummary();

        }

    });

    // ==========================================
    // INICIALIZACIÓN
    // ==========================================

    renderProducts();

    updateDeliveryFields();

    updateCartCount();

    console.log("Checkout integrado correctamente.");

});