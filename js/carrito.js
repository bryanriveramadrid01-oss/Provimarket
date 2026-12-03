document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // CONFIGURACIÓN GENERAL
    // ==========================================

    const COUPON_KEY = "provimarket_coupon";

    let cart = getCart();

    let coupon = localStorage.getItem(COUPON_KEY) || "";

    // ELEMENTOS DEL HTML

    const cartItems = document.getElementById("cartItems");
    const emptyCart = document.getElementById("emptyCart");
    const clearCartBtn = document.getElementById("clearCartBtn");
    const couponForm = document.getElementById("couponForm");
    const couponInput = document.getElementById("couponInput");
    const couponMessage = document.getElementById("couponMessage");
    const checkoutBtn = document.getElementById("checkoutBtn");
    const removeCouponBtn = document.getElementById("removeCouponBtn");

    // ==========================================
    // CALCULAR SUBTOTAL
    // ==========================================

    function calculateSubtotal() {

        return cart.reduce((total, product) => {

            return total + product.price * product.quantity;

        }, 0);

    }

    // ==========================================
    // DESCUENTOS POR PRODUCTOS
    // ==========================================

    function calculateProductDiscount() {

        return cart.reduce((total, product) => {

            const originalPrice = Number(
                product.oldPrice ||
                product.originalPrice ||
                product.price
            );

            const discount = Math.max(
                0,
                originalPrice - product.price
            );

            return total + discount * product.quantity;

        }, 0);

    }

    // ==========================================
    // NOTIFICACIONES
    // ==========================================

    function notify(message) {

        showNotification(message);

    }

    // ==========================================
    // GUARDAR CARRITO
    // ==========================================

    function updateCart() {

        saveCart(cart);

        renderCart();

    }

    // ==========================================
    // MODIFICAR CANTIDAD
    // ==========================================

    function changeQuantity(index, amount) {

        const product = cart[index];

        if (!product) return;

        const newQuantity = Number(product.quantity) + amount;

        if (newQuantity <= 0) {

            removeProduct(index);

            return;

        }

        const stock = Number(product.stock);

        if (
            product.stock != null &&
            Number.isFinite(stock) &&
            newQuantity > stock
        ) {

            notify("No hay más unidades disponibles.");

            return;

        }

        product.quantity = newQuantity;

        updateCart();

    }

    // ==========================================
    // ELIMINAR PRODUCTO
    // ==========================================

    function removeProduct(index) {

        if (!cart[index]) return;

        const name = cart[index].name;

        cart.splice(index, 1);

        updateCart();

        notify(name + " eliminado del carrito.");

    }

    // ==========================================
    // PROTEGER TEXTO HTML
    // ==========================================

    function escapeHTML(value) {

        const element = document.createElement("div");

        element.textContent = String(value ?? "");

        return element.innerHTML;

    }

    // ==========================================
    // MOSTRAR PRODUCTOS
    // ==========================================

    function renderCart() {

        cartItems.innerHTML = "";

        const isEmpty = cart.length === 0;

        emptyCart.hidden = !isEmpty;

        clearCartBtn.disabled = isEmpty;

        checkoutBtn.disabled = isEmpty;

        if (isEmpty) {

            coupon = "";

            localStorage.removeItem(COUPON_KEY);

        }

        cart.forEach((product, index) => {

            const originalPrice = Number(
                product.oldPrice ||
                product.originalPrice ||
                product.price
            );

            const hasDiscount =
                originalPrice > product.price;

            const productTotal =
                product.price * product.quantity;

            const item = document.createElement("article");

            item.className = "cart-item";

            item.innerHTML = `

                <div class="cart-product-image">

                    ${escapeHTML(product.emoji || "🛍️")}

                </div>

                <div class="cart-product-info">

                    <h3>${escapeHTML(product.name)}</h3>

                    <p>
                        ${escapeHTML(
                            product.description ||
                            product.category ||
                            "Producto"
                        )}
                    </p>

                    ${hasDiscount ? `

                        <span class="cart-old-price">

                            ${formatPrice(originalPrice)}

                        </span>

                    ` : ""}

                    <strong class="cart-unit-price">

                        ${formatPrice(product.price)}

                    </strong>

                    <small>Precio por unidad</small>

                </div>

                <div class="cart-quantity">

                    <span>Cantidad</span>

                    <div class="quantity-control">

                        <button
                            type="button"
                            data-action="decrease"
                            data-index="${index}"
                            aria-label="Disminuir cantidad">

                            −

                        </button>

                        <strong>

                            ${Number(product.quantity)}

                        </strong>

                        <button
                            type="button"
                            data-action="increase"
                            data-index="${index}"
                            aria-label="Aumentar cantidad">

                            +

                        </button>

                    </div>

                </div>

                <div class="cart-item-total">

                    <small>Total</small>

                    <strong>

                        ${formatPrice(productTotal)}

                    </strong>

                    <button
                        type="button"
                        class="remove-item-btn"
                        data-action="remove"
                        data-index="${index}">

                        Eliminar

                    </button>

                </div>

            `;

            cartItems.appendChild(item);

        });

        updateSummary();

    }

    // ==========================================
    // EVENTOS DE LOS PRODUCTOS
    // ==========================================

    cartItems.addEventListener("click", event => {

        const button =
            event.target.closest("[data-action]");

        if (!button) return;

        const index = Number(button.dataset.index);

        const action = button.dataset.action;

        if (action === "increase") {

            changeQuantity(index, 1);

        }

        if (action === "decrease") {

            changeQuantity(index, -1);

        }

        if (action === "remove") {

            removeProduct(index);

        }

    });

    // ==========================================
    // ACTUALIZAR RESUMEN DE COMPRA
    // ==========================================

    function updateSummary() {

        const quantity = cart.reduce((total, product) => {

            return total + Number(product.quantity);

        }, 0);

        const subtotal = calculateSubtotal();

        const productDiscount = calculateProductDiscount();

        let result = validateCoupon(coupon, subtotal);

        // VALIDAR DISPONIBILIDAD DEL CUPÓN

        if (!result.valid) {

            coupon = "";

            localStorage.removeItem(COUPON_KEY);

            couponMessage.textContent = result.message;

            couponMessage.className = "coupon-error";

            result = validateCoupon("", subtotal);

        }

        const couponDiscount = result.discount;

        const total = Math.max(
            0,
            subtotal - couponDiscount
        );

        const totalSavings =
            productDiscount + couponDiscount;

        const points = Math.floor(total / 100);

        // ACTUALIZAR INTERFAZ

        document.getElementById("cartCount").textContent =
            quantity;

        document.getElementById("cartProductCount").textContent =
            quantity;

        document.getElementById("summaryQuantity").textContent =
            quantity;

        document.getElementById("subtotal").textContent =
            formatPrice(subtotal + productDiscount);

        document.getElementById("productDiscount").textContent =
            "-" + formatPrice(productDiscount);

        document.getElementById("couponDiscount").textContent =
            "-" + formatPrice(couponDiscount);

        document.getElementById("cartTotal").textContent =
            formatPrice(total);

        document.getElementById("totalSavings").textContent =
            formatPrice(totalSavings);

        document.getElementById("estimatedPoints").textContent =
            points;

        document.getElementById("activeCoupon").hidden =
            !coupon;

        document.getElementById("activeCouponCode").textContent =
            coupon;

        document.getElementById("applyCouponBtn").disabled =
            cart.length === 0;

        const shippingBenefit =
            document.getElementById("shippingBenefit");

        if (shippingBenefit) {

            shippingBenefit.hidden = !result.freeShipping;

        }

    }

    // ==========================================
    // APLICAR CUPONES
    // ==========================================

    couponForm.addEventListener("submit", event => {

        event.preventDefault();

        const code = couponInput.value.trim().toUpperCase();

        const subtotal = calculateSubtotal();

        couponMessage.textContent = "";

        if (cart.length === 0) {

            couponMessage.textContent =
                "Agrega productos antes de utilizar un cupón.";

            couponMessage.className = "coupon-error";

            return;

        }

        if (!code) {

            couponMessage.textContent =
                "Ingresa un código de descuento.";

            couponMessage.className = "coupon-error";

            return;

        }

        const result = validateCoupon(code, subtotal);

        if (!result.valid) {

            couponMessage.textContent =
                result.message || "Cupón no válido.";

            couponMessage.className = "coupon-error";

            return;

        }

        coupon = code;

        localStorage.setItem(COUPON_KEY, coupon);

        couponMessage.textContent = result.freeShipping

            ? "Despacho gratuito al seleccionar domicilio."

            : "¡Cupón aplicado correctamente!";

        couponMessage.className = "coupon-success";

        couponInput.value = "";

        updateSummary();

        notify("Beneficio aplicado correctamente.");

    });

    // ==========================================
    // ELIMINAR CUPÓN
    // ==========================================

    removeCouponBtn.addEventListener("click", () => {

        coupon = "";

        localStorage.removeItem(COUPON_KEY);

        couponMessage.textContent =
            "Cupón eliminado correctamente.";

        couponMessage.className = "coupon-success";

        updateSummary();

        notify("Cupón eliminado.");

    });

    // ==========================================
    // VACIAR CARRITO
    // ==========================================

    clearCartBtn.addEventListener("click", () => {

        if (cart.length === 0) return;

        const confirmed = window.confirm(
            "¿Estás seguro de que deseas vaciar el carrito?"
        );

        if (!confirmed) return;

        cart = [];

        coupon = "";

        localStorage.removeItem(COUPON_KEY);

        couponMessage.textContent = "";

        updateCart();

        notify("Tu carrito está vacío.");

    });

    // ==========================================
    // CONTINUAR AL CHECKOUT
    // ==========================================

    checkoutBtn.addEventListener("click", () => {

        cart = getCart();

        coupon = localStorage.getItem(COUPON_KEY) || "";

        if (cart.length === 0) {

            renderCart();

            notify("Agrega productos antes de continuar.");

            return;

        }

        const result = validateCoupon(
            coupon,
            calculateSubtotal()
        );

        if (!result.valid) {

            updateSummary();

            notify("Revisa el cupón antes de continuar.");

            return;

        }

        window.location.href = "checkout.html";

    });

    // ==========================================
    // SINCRONIZACIÓN ENTRE PESTAÑAS
    // ==========================================

    function synchronizeCart() {

        cart = getCart();

        coupon = localStorage.getItem(COUPON_KEY) || "";

        renderCart();

    }

    window.addEventListener("storage", event => {

        if (
            event.key === "provimarket_cart" ||
            event.key === COUPON_KEY ||
            event.key === "provimarket_rewards" ||
            event.key === null
        ) {

            synchronizeCart();

        }

    });

    window.addEventListener("pageshow", synchronizeCart);

    // ==========================================
    // INICIALIZACIÓN
    // ==========================================

    renderCart();

    console.log("Carrito integrado correctamente.");

});