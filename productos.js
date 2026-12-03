// ==========================================
// PROVIMARKET - CATÁLOGO DE PRODUCTOS
// ==========================================

const products = [

    {
        id: 1,
        name: "Arroz grado 1",
        category: "abarrotes",
        description: "Formato 1 kg",
        price: 1490,
        oldPrice: 1790,
        emoji: "🍚",
        stock: 30
    },

    {
        id: 2,
        name: "Fideos espagueti",
        category: "abarrotes",
        description: "Formato 400 g",
        price: 990,
        oldPrice: 1190,
        emoji: "🍝",
        stock: 25
    },

    {
        id: 3,
        name: "Aceite vegetal",
        category: "abarrotes",
        description: "Botella 1 litro",
        price: 2190,
        oldPrice: 2590,
        emoji: "🌻",
        stock: 20
    },

    {
        id: 4,
        name: "Leche entera",
        category: "lacteos",
        description: "Caja 1 litro",
        price: 1090,
        oldPrice: 1290,
        emoji: "🥛",
        stock: 40
    },

    {
        id: 5,
        name: "Yogur de frutilla",
        category: "lacteos",
        description: "Formato 125 g",
        price: 390,
        oldPrice: null,
        emoji: "🍓",
        stock: 35
    },

    {
        id: 6,
        name: "Queso laminado",
        category: "lacteos",
        description: "Formato 250 g",
        price: 2990,
        oldPrice: 3490,
        emoji: "🧀",
        stock: 18
    },

    {
        id: 7,
        name: "Manzanas rojas",
        category: "frutas",
        description: "Bolsa 1 kg",
        price: 1590,
        oldPrice: null,
        emoji: "🍎",
        stock: 25
    },

    {
        id: 8,
        name: "Plátanos",
        category: "frutas",
        description: "Formato 1 kg",
        price: 1390,
        oldPrice: 1690,
        emoji: "🍌",
        stock: 25
    },

    {
        id: 9,
        name: "Tomates",
        category: "frutas",
        description: "Formato 1 kg",
        price: 1890,
        oldPrice: null,
        emoji: "🍅",
        stock: 20
    },

    {
        id: 10,
        name: "Pechuga de pollo",
        category: "carnes",
        description: "Formato 1 kg",
        price: 4990,
        oldPrice: 5990,
        emoji: "🍗",
        stock: 15
    },

    {
        id: 11,
        name: "Carne molida",
        category: "carnes",
        description: "Formato 500 g",
        price: 3990,
        oldPrice: null,
        emoji: "🥩",
        stock: 15
    },

    {
        id: 12,
        name: "Jamón laminado",
        category: "carnes",
        description: "Formato 250 g",
        price: 2490,
        oldPrice: 2990,
        emoji: "🍖",
        stock: 20
    },

    {
        id: 13,
        name: "Papas prefritas",
        category: "congelados",
        description: "Bolsa 1 kg",
        price: 3290,
        oldPrice: 3990,
        emoji: "🍟",
        stock: 20
    },

    {
        id: 14,
        name: "Pizza congelada",
        category: "congelados",
        description: "Formato 400 g",
        price: 3490,
        oldPrice: null,
        emoji: "🍕",
        stock: 15
    },

    {
        id: 15,
        name: "Helado de vainilla",
        category: "congelados",
        description: "Formato 1 litro",
        price: 2990,
        oldPrice: 3490,
        emoji: "🍨",
        stock: 18
    },

    {
        id: 16,
        name: "Detergente líquido",
        category: "limpieza",
        description: "Formato 1 litro",
        price: 3990,
        oldPrice: 4590,
        emoji: "🧴",
        stock: 20
    },

    {
        id: 17,
        name: "Papel higiénico",
        category: "limpieza",
        description: "Pack 4 unidades",
        price: 2490,
        oldPrice: null,
        emoji: "🧻",
        stock: 30
    },

    {
        id: 18,
        name: "Lavalozas",
        category: "limpieza",
        description: "Formato 750 ml",
        price: 1590,
        oldPrice: 1990,
        emoji: "🧽",
        stock: 25
    }

];

// ==========================================
// CONFIGURACIÓN DE FILTROS
// ==========================================

const params = new URLSearchParams(
    window.location.search
);

let selectedCategory =
    params.get("categoria") || "todos";

let searchQuery =
    params.get("buscar") || "";

let onlyOffers =
    params.get("ofertas") === "1";

let sortOrder = "default";

const validCategories = [
    "todos",
    "abarrotes",
    "lacteos",
    "frutas",
    "carnes",
    "congelados",
    "limpieza"
];

if (!validCategories.includes(selectedCategory)) {
    selectedCategory = "todos";
}

// ==========================================
// NORMALIZAR TEXTO
// ==========================================

function normalizeText(text) {
    return String(text)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

// ==========================================
// CALCULAR PORCENTAJE DE DESCUENTO
// ==========================================

function calculateDiscount(product) {
    if (!product.oldPrice) return 0;

    return Math.round(
        ((product.oldPrice - product.price) /
        product.oldPrice) * 100
    );
}

// ==========================================
// CREAR TARJETA DE PRODUCTO
// ==========================================

function createProductCard(product) {

    const discount = calculateDiscount(product);

    return `
        <article class="product-card">

            <div class="product-image">

                ${discount > 0 ? `
                    <span class="discount-badge">
                        -${discount}%
                    </span>
                ` : ""}

                <span class="product-emoji"
                    aria-hidden="true">
                    ${product.emoji}
                </span>

            </div>

            <div class="product-info">

                <h3>${product.name}</h3>

                <p class="product-description">
                    ${product.description}
                </p>

                <span class="stock-label">
                    Disponible
                </span>

                <div class="product-prices">

                    ${product.oldPrice ? `
                        <span class="old-price">
                            ${formatPrice(product.oldPrice)}
                        </span>
                    ` : ""}

                    <strong class="current-price">
                        ${formatPrice(product.price)}
                    </strong>

                </div>

                <button class="add-cart-btn"
                    onclick="addToCart(${product.id})">

                    🛒 Agregar al carrito

                </button>

                <div class="product-social">

                    <button onclick="shareProduct(
                        ${product.id}, 'facebook'
                    )">
                        Facebook
                    </button>

                    <button onclick="shareProduct(
                        ${product.id}, 'whatsapp'
                    )">
                        WhatsApp
                    </button>

                </div>

            </div>

        </article>
    `;
}

// ==========================================
// MOSTRAR PRODUCTOS
// ==========================================

function renderProducts() {

    let filtered = products.filter(product => {

        const categoryMatch =
            selectedCategory === "todos" ||
            product.category === selectedCategory;

        const searchableText = normalizeText(
            product.name + " " +
            product.description + " " +
            product.category
        );

        const searchMatch = searchableText.includes(
            normalizeText(searchQuery)
        );

        const offerMatch =
            !onlyOffers || product.oldPrice !== null;

        return categoryMatch &&
               searchMatch &&
               offerMatch;
    });

    // ORDENAR POR PRECIO ASCENDENTE

    if (sortOrder === "price-asc") {
        filtered.sort((a, b) => a.price - b.price);
    }

    // ORDENAR POR PRECIO DESCENDENTE

    if (sortOrder === "price-desc") {
        filtered.sort((a, b) => b.price - a.price);
    }

    // ORDENAR ALFABÉTICAMENTE

    if (sortOrder === "name") {
        filtered.sort((a, b) =>
            a.name.localeCompare(b.name, "es")
        );
    }

    const grid =
        document.getElementById("productGrid");

    document.getElementById("productCount").textContent =
        `${filtered.length} productos encontrados`;

    if (filtered.length === 0) {

        grid.innerHTML = `
            <div class="empty-products">

                <h3>No encontramos productos</h3>

                <p>
                    Intenta modificar los filtros de búsqueda.
                </p>

            </div>
        `;

        return;
    }

    grid.innerHTML = filtered
        .map(createProductCard)
        .join("");
}

// ==========================================
// AGREGAR PRODUCTOS AL CARRITO
// ==========================================

function addToCart(productId) {

    const product = products.find(
        item => item.id === productId
    );

    if (!product) return;

    const cart = getCart();

    const existingProduct = cart.find(
        item => item.id === productId
    );

    if (existingProduct) {

        if (existingProduct.quantity >= product.stock) {

            showNotification(
                "Has alcanzado el stock disponible."
            );

            return;
        }

        existingProduct.quantity += 1;

    } else {

        cart.push({
            ...product,
            quantity: 1
        });

    }

    saveCart(cart);

    showNotification(
        `${product.name} agregado al carrito`
    );

    renderRecommendations();
}

// ==========================================
// SISTEMA DE RECOMENDACIONES SIMULADAS
// REGLAS DE ASOCIACIÓN ENTRE PRODUCTOS
// ==========================================

const associations = {

    1: [3, 10, 9],
    2: [3, 11, 9],
    3: [1, 2, 10],
    4: [5, 6, 8],
    5: [4, 7, 8],
    6: [12, 4, 9],
    7: [8, 5, 4],
    8: [4, 5, 7],
    9: [2, 6, 11],
    10: [1, 13, 3],
    11: [2, 9, 3],
    12: [6, 4, 9],
    13: [10, 14, 11],
    14: [13, 15, 6],
    15: [14, 5, 7],
    16: [17, 18],
    17: [16, 18],
    18: [16, 17]

};

// ==========================================
// GENERAR RECOMENDACIONES
// ==========================================

function renderRecommendations() {

    const grid =
        document.getElementById("recommendationGrid");

    const recommendationText =
        document.getElementById("recommendationText");

    if (!grid || !recommendationText) return;

    // CONSULTAR CONSENTIMIENTO DEL USUARIO

    const personalized =
        getPrivacyPreferences().personalization === true;

    // SOLO UTILIZAR EL CARRITO SI EXISTE CONSENTIMIENTO

    const cart = personalized ? getCart() : [];

    const cartIds = cart.map(item => item.id);

    let recommendedIds = [];

    // OBTENER PRODUCTOS RELACIONADOS

    cart.forEach(item => {

        recommendedIds.push(
            ...(associations[item.id] || [])
        );

    });

    // ELIMINAR DUPLICADOS

    recommendedIds = [...new Set(recommendedIds)]
        .filter(id => !cartIds.includes(id));

    // COMPLETAR CON PROMOCIONES GENERALES

    products.filter(product =>

        product.oldPrice &&
        !cartIds.includes(product.id) &&
        !recommendedIds.includes(product.id)

    ).forEach(product => {

        recommendedIds.push(product.id);

    });

    // MOSTRAR HASTA CUATRO RECOMENDACIONES

    const recommended = recommendedIds
        .slice(0, 4)
        .map(id =>
            products.find(product => product.id === id)
        )
        .filter(Boolean);

    if (recommended.length === 0) {

        grid.innerHTML = `
            <div class="empty-products">
                No hay más recomendaciones disponibles.
            </div>
        `;

    } else {

        grid.innerHTML = recommended
            .map(createProductCard)
            .join("");

    }

    recommendationText.textContent =
        cart.length > 0

            ? "Sugerencias relacionadas con tu carrito."

            : "Promociones generales. Puedes configurar " +
              "la personalización en Información legal.";
}

// ==========================================
// COMPARTIR PRODUCTOS EN REDES SOCIALES
// ==========================================

function shareProduct(productId, platform) {

    const product = products.find(
        item => item.id === productId
    );

    if (!product) return;

    const url = new URL(
        "catalogo.html",
        window.location.href
    );

    url.searchParams.set("buscar", product.name);

    const message =
        `Mira este producto en ProviMarket: ` +
        `${product.name} - ${formatPrice(product.price)}`;

    if (platform === "facebook") {

        window.open(
            "https://www.facebook.com/sharer/sharer.php?u=" +
            encodeURIComponent(url.href),
            "_blank",
            "noopener,noreferrer"
        );

    }

    if (platform === "whatsapp") {

        window.open(
            "https://wa.me/?text=" +
            encodeURIComponent(message + " " + url.href),
            "_blank",
            "noopener,noreferrer"
        );

    }
}

// ==========================================
// DESTACAR CATEGORÍA ACTIVA
// ==========================================

function updateActiveCategory() {

    document.querySelectorAll(".filter-btn")
        .forEach(button => {

            const active =
                button.dataset.category === selectedCategory;

            button.classList.toggle("active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });
}

// ==========================================
// INICIALIZACIÓN DEL CATÁLOGO
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const searchInput =
        document.getElementById("searchInput");

    const offersInput =
        document.getElementById("onlyOffers");

    const sortInput =
        document.getElementById("sortProducts");

    searchInput.value = searchQuery;

    offersInput.checked = onlyOffers;

    // FILTROS POR CATEGORÍA

    document.querySelectorAll(".filter-btn")
        .forEach(button => {

            button.addEventListener("click", () => {

                selectedCategory =
                    button.dataset.category;

                updateActiveCategory();

                renderProducts();

            });

        });

    // BÚSQUEDA EN TIEMPO REAL

    searchInput.addEventListener("input", () => {

        searchQuery = searchInput.value.trim();

        renderProducts();

    });

    // FORMULARIO DE BÚSQUEDA

    document.getElementById("searchForm")
        .addEventListener("submit", event => {

            event.preventDefault();

            searchQuery = searchInput.value.trim();

            renderProducts();

        });

    // FILTRO DE PROMOCIONES

    offersInput.addEventListener("change", () => {

        onlyOffers = offersInput.checked;

        renderProducts();

    });

    // ORDENAMIENTO

    sortInput.addEventListener("change", () => {

        sortOrder = sortInput.value;

        renderProducts();

    });

    // LIMPIAR FILTROS

    document.getElementById("clearFilters")
        .addEventListener("click", () => {

            selectedCategory = "todos";
            searchQuery = "";
            onlyOffers = false;
            sortOrder = "default";

            searchInput.value = "";
            offersInput.checked = false;
            sortInput.value = "default";

            history.replaceState(
                null,
                "",
                "catalogo.html"
            );

            updateActiveCategory();

            renderProducts();

        });

    // CARGAR CATÁLOGO

    updateActiveCategory();

    renderProducts();

    renderRecommendations();

    console.log("Catálogo cargado correctamente.");

});

// ==========================================
// SINCRONIZAR PREFERENCIAS DE PRIVACIDAD
// ==========================================

window.addEventListener("storage", event => {

    if (
        event.key === "provimarket_privacy" ||
        event.key === null
    ) {
        renderRecommendations();
    }

});

window.addEventListener(
    "pageshow",
    renderRecommendations
);