
document.addEventListener("DOMContentLoaded", () => {

    // CONFIGURACIÓN

    const ORDER_KEY = "provimarket_order";
    const POINTS_KEY = "provimarket_points";

    const orderContent =
        document.getElementById("orderContent");

    const noOrder =
        document.getElementById("noOrder");

    let order = null;

    // RECUPERAR PEDIDO

    try {

        order = JSON.parse(
            localStorage.getItem(ORDER_KEY) || "null"
        );

    } catch (error) {

        console.error("Error al recuperar el pedido:", error);

    }

    // VALIDAR PEDIDO

    if (
        !order ||
        !order.id ||
        !Array.isArray(order.items) ||
        order.items.length === 0
    ) {

        noOrder.hidden = false;

        orderContent.hidden = true;

        return;

    }

    noOrder.hidden = true;

    orderContent.hidden = false;

    // FORMATO DE MONEDA CHILENA

    function money(value) {

        return new Intl.NumberFormat("es-CL", {

            style: "currency",

            currency: "CLP",

            maximumFractionDigits: 0

        }).format(Number(value) || 0);

    }

    // FORMATO DE FECHA

    function formatDate(value) {

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {

            return "Fecha no disponible";

        }

        return date.toLocaleString("es-CL", {

            day: "2-digit",

            month: "long",

            year: "numeric",

            hour: "2-digit",

            minute: "2-digit"

        });

    }

    // ACTUALIZAR TEXTO

    function setText(id, value) {

        const element = document.getElementById(id);

        if (element) {

            element.textContent = value;

        }

    }

    // MOSTRAR INFORMACIÓN DEL PEDIDO

    setText("orderNumber", order.id);

    setText("orderDate", formatDate(order.date));

    const isPickup = order.delivery === "pickup";

    setText(

        "deliveryMethod",

        isPickup
            ? "Retiro en sucursal"
            : "Despacho a domicilio"

    );

    setText(

        "deliveryLocation",

        isPickup
            ? order.branch || "No especificada"
            : order.city || "No especificada"

    );

    // MOSTRAR PRODUCTOS COMPRADOS

    const orderItems =
        document.getElementById("orderItems");

    orderItems.replaceChildren();

    order.items.forEach(product => {

        const quantity = Number(product.quantity) || 0;

        const price = Number(product.price) || 0;

        const item = document.createElement("article");

        item.className = "confirmation-product";

        const image = document.createElement("div");

        image.className = "confirmation-product-image";

        image.textContent = product.emoji || "🛍️";

        const info = document.createElement("div");

        info.className = "confirmation-product-info";

        const name = document.createElement("h3");

        name.textContent = product.name || "Producto";

        const units = document.createElement("p");

        units.textContent = `Cantidad: ${quantity}`;

        const unitPrice = document.createElement("p");

        unitPrice.textContent =
            `Precio unitario: ${money(price)}`;

        info.append(name, units, unitPrice);

        const total = document.createElement("strong");

        total.className = "confirmation-product-total";

        total.textContent = money(price * quantity);

        item.append(image, info, total);

        orderItems.appendChild(item);

    });

    // CALCULAR AHORRO POR PROMOCIONES

    const productSavings = order.items.reduce(

        (total, product) => {

            const price = Number(product.price) || 0;

            const originalPrice = Number(

                product.oldPrice ||
                product.originalPrice ||
                product.price

            ) || 0;

            const quantity = Number(product.quantity) || 0;

            return total +

                Math.max(0, originalPrice - price) * quantity;

        }, 0

    );

    const discount = Math.max(

        0,

        Number(order.discount) || 0

    );

    const totalSavings = productSavings + discount;

    // MOSTRAR RESUMEN

    setText("orderSubtotal", money(order.subtotal));

    setText("orderDiscount", "-" + money(discount));

    setText(

        "orderShipping",

        Number(order.shipping) === 0

            ? "Gratis"

            : money(order.shipping)

    );

    setText("orderTotal", money(order.total));

    setText("orderSavings", money(totalSavings));

    // MOSTRAR PUNTOS

    const earnedPoints = Math.max(

        0,

        Number(order.points) || 0

    );

    const totalPoints = Math.max(

        0,

        Number(localStorage.getItem(POINTS_KEY)) || 0

    );

    setText(

        "earnedPoints",

        earnedPoints.toLocaleString("es-CL")

    );

    setText(

        "totalPoints",

        totalPoints.toLocaleString("es-CL") + " puntos"

    );

    // ACTUALIZAR CONTADOR DEL CARRITO

    if (typeof getCart === "function") {

        const currentCart = getCart();

        const quantity = Array.isArray(currentCart)

            ? currentCart.reduce(

                (total, product) =>

                    total + (Number(product.quantity) || 0),

                0

            )

            : 0;

        setText("cartCount", quantity);

    }

    // IMPRIMIR COMPROBANTE

    document.getElementById("printOrder")

        .addEventListener("click", () => {

            window.print();

        });

    // REDES SOCIALES

    const shareMessage =
        document.getElementById("shareMessage");

    // Compartir únicamente la página de inicio.
    // Nunca compartir el número de pedido ni sus datos.

    const websiteURL = new URL(

        "index.html",

        window.location.href

    ).href;

    const shareText =

        "Conoce el prototipo de supermercado online de ProviMarket.";

    function isPublicWebsite() {

        const hostname = window.location.hostname;

        return (

            ["http:", "https:"].includes(
                window.location.protocol
            ) &&

            hostname !== "localhost" &&

            hostname !== "127.0.0.1" &&

            hostname !== "[::1]" &&

            !/^192\.168\./.test(hostname) &&

            !/^10\./.test(hostname) &&

            !/^172\.(1[6-9]|2[0-9]|3[01])\./.test(hostname)

        );

    }

    function canShare() {

        if (!isPublicWebsite()) {

            shareMessage.textContent =

                "La función de compartir estará disponible " +

                "cuando el prototipo se publique en Internet.";

            return false;

        }

        return true;

    }

    // COMPARTIR EN WHATSAPP

    document.getElementById("shareWhatsApp")

        .addEventListener("click", () => {

            if (!canShare()) return;

            const message = encodeURIComponent(

                shareText + "\n" + websiteURL

            );

            window.open(

                "https://wa.me/?text=" + message,

                "_blank",

                "noopener,noreferrer"

            );

        });

    // COMPARTIR EN FACEBOOK

    document.getElementById("shareFacebook")

        .addEventListener("click", () => {

            if (!canShare()) return;

            const url =

                "https://www.facebook.com/sharer/sharer.php?u=" +

                encodeURIComponent(websiteURL);

            window.open(

                url,

                "_blank",

                "noopener,noreferrer"

            );

        });

    // COPIAR ENLACE

    document.getElementById("copyLink")

        .addEventListener("click", async () => {

            if (!canShare()) return;

            try {

                await navigator.clipboard.writeText(websiteURL);

                shareMessage.textContent =

                    "¡Enlace copiado correctamente!";

            } catch (error) {

                shareMessage.textContent =

                    "Puedes copiar manualmente este enlace: " +

                    websiteURL;

            }

        });

});
