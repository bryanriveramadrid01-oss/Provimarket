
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

const validCategories = [

    "todos",
    "abarrotes",
    "lacteos",
    "frutas",
    "carnes",
    "congelados",
    "limpieza"

];

let selectedCategory = "todos";
let searchQuery = "";
let onlyOffers = false;
let sortOrder = "default";

// ==========================================
// LEER PARÁMETROS DE LA DIRECCIÓN WEB
// ==========================================

function readUrlParameters() {

    const params = new URLSearchParams(
        window.location.search
    );

    selectedCategory =
        params.get("categoria") || "todos";

    searchQuery =
        params.get("buscar") || "";

    onlyOffers =
        params.get("ofertas") === "1";

    if (!validCategories.includes(selectedCategory)) {

        selectedCategory = "todos";

    }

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
// COMPROBAR SI UN PRODUCTO ESTÁ EN OFERTA
// ==========================================

function isProductOnOffer(product) {

    return Number.isFinite(product.oldPrice) &&
           product.oldPrice > product.price;

}

// ==========================================
// CALCULAR PORCENTAJE DE DESCUENTO
// ==========================================

function calculateDiscount(product) {

    if (!isProductOnOffer(product)) {

        return 0;

    }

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

                    ${product.stock > 0
                        ? "Disponible"
                        : "Sin stock"}

                </span>

                <div class="product-prices">

                    ${isProductOnOffer(product) ? `

                        <span class="old-price">

                            ${formatPrice(product.oldPrice)}

                        </span>

                    ` : ""}

                    <strong class="current-price">

                        ${formatPrice(product.price)}

                    </strong>

                </div>

                <button class="add-cart-btn"
                    onclick="addToCart(${product.id})"
                    ${product.stock <= 0 ? "disabled" : ""}>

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
// ACTUALIZAR VISTA DE PROMOCIONES
// ==========================================

function updatePromotionView() {

    const catalogLink = document.querySelector(
        '.navigation a[href="catalogo.html"]'
    );

    const promotionLink = document.querySelector(
        '.navigation a[href="catalogo.html?ofertas=1"]'
    );

    const bannerTitle = document.querySelector(
        ".catalog-banner h1"
    );

    const bannerDescription = document.querySelector(
        ".catalog-banner p"
    );

    const bannerIcon = document.querySelector(
        ".banner-icon"
    );

    const catalogTitle = document.querySelector(
        ".catalog-toolbar h2"
    );

    // MENÚ CATÁLOGO

    if (catalogLink) {

        catalogLink.classList.toggle(
            "active",
            !onlyOffers
        );

        if (!onlyOffers) {

            catalogLink.setAttribute(
                "aria-current",
                "page"
            );

        } else {

            catalogLink.removeAttribute(
                "aria-current"
            );

        }

    }

    // MENÚ PROMOCIONES

    if (promotionLink) {

        promotionLink.classList.toggle(
            "active",
            onlyOffers
        );

        if (onlyOffers) {

            promotionLink.setAttribute(
                "aria-current",
                "page"
            );

        } else {

            promotionLink.removeAttribute(
                "aria-current"
            );

        }

    }

    // TÍTULO PRINCIPAL

    if (bannerTitle) {

        bannerTitle.textContent = onlyOffers

            ? "Promociones y ofertas"

            : "Encuentra tus productos favoritos";

    }

    // DESCRIPCIÓN PRINCIPAL

    if (bannerDescription) {

        bannerDescription.textContent = onlyOffers

            ? "Descubre nuestros descuentos y ahorra en tus compras."

            : "Descubre nuestro catálogo y promociones online.";

    }

    // ICONO DEL BANNER

    if (bannerIcon) {

        bannerIcon.textContent = onlyOffers

            ? "🏷️"

            : "🛒";

    }

    // TÍTULO DE PRODUCTOS

    if (catalogTitle) {

        catalogTitle.textContent = onlyOffers

            ? "Productos en oferta"

            : "Catálogo de productos";

    }

    // TÍTULO DE LA PESTAÑA DEL NAVEGADOR

    document.title = onlyOffers

        ? "Promociones | ProviMarket"

        : "Catálogo | ProviMarket";

}

// ==========================================
// SINCRONIZAR FILTROS CON LA DIRECCIÓN WEB
// ==========================================

function updateCatalogUrl() {

    const url = new URL(window.location.href);

    if (onlyOffers) {

        url.searchParams.set("ofertas", "1");

    } else {

        url.searchParams.delete("ofertas");

    }

    if (selectedCategory !== "todos") {

        url.searchParams.set(
            "categoria",
            selectedCategory
        );

    } else {

        url.searchParams.delete("categoria");

    }

    if (searchQuery) {

        url.searchParams.set(
            "buscar",
            searchQuery
        );

    } else {

        url.searchParams.delete("buscar");

    }

    if (url.href !== window.location.href) {

        history.replaceState(
            null,
            "",
            url.href
        );

    }

}

// ==========================================
// MOSTRAR PRODUCTOS
// ==========================================

function renderProducts() {

    const grid =
        document.getElementById("productGrid");

    const productCount =
        document.getElementById("productCount");

    if (!grid) return;

    // FILTRAR PRODUCTOS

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

            !onlyOffers || isProductOnOffer(product);

        return categoryMatch &&
               searchMatch &&
               offerMatch;

    });

    // ORDENAR POR PRECIO ASCENDENTE

    if (sortOrder === "price-asc") {

        filtered.sort(
            (a, b) => a.price - b.price
        );

    }

    // ORDENAR POR PRECIO DESCENDENTE

    if (sortOrder === "price-desc") {

        filtered.sort(
            (a, b) => b.price - a.price
        );

    }

    // ORDENAR ALFABÉTICAMENTE

    if (sortOrder === "name") {

        filtered.sort(

            (a, b) => a.name.localeCompare(
                b.name,
                "es"
            )

        );

    }

    // CONTADOR DE PRODUCTOS

    if (productCount) {

        productCount.textContent =

            `${filtered.length} productos encontrados`;

    }

    // ACTUALIZAR VISTA

    updatePromotionView();

    // SIN RESULTADOS

    if (filtered.length === 0) {

        grid.innerHTML = `

            <div class="empty-products">

                <h3>No encontramos productos</h3>

                <p>

                    ${onlyOffers

                        ? "No hay ofertas que coincidan con los filtros seleccionados."

                        : "Intenta modificar los filtros de búsqueda."

                    }

                </p>

                <button class="clear-btn"
                    onclick="resetCatalogFilters()">

                    Limpiar filtros

                </button>

            </div>

        `;

        return;

    }

    // MOSTRAR TARJETAS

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

    if (product.stock <= 0) {

        showNotification(
            "Producto sin stock disponible."
        );

        return;

    }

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

    const grid = document.getElementById(

        "recommendationGrid"

    );

    const recommendationText =

        document.getElementById(
            "recommendationText"
        );

    if (!grid || !recommendationText) return;

    // CONSULTAR CONSENTIMIENTO

    const personalized =

        typeof getPrivacyPreferences === "function" &&

        getPrivacyPreferences().personalization === true;

    // UTILIZAR EL CARRITO SOLO CON CONSENTIMIENTO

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

        isProductOnOffer(product) &&

        !cartIds.includes(product.id) &&

        !recommendedIds.includes(product.id)

    ).forEach(product => {

        recommendedIds.push(product.id);

    });

    // OBTENER PRODUCTOS RECOMENDADOS

    let recommended = recommendedIds

        .map(id =>

            products.find(
                product => product.id === id
            )

        )

        .filter(Boolean);

    // EN PROMOCIONES MOSTRAR SOLO OFERTAS

    if (onlyOffers) {

        recommended = recommended.filter(
            isProductOnOffer
        );

    }

    // MOSTRAR HASTA CUATRO RECOMENDACIONES

    recommended = recommended.slice(0, 4);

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

    url.searchParams.set(

        "buscar",

        product.name

    );

    const message =

        `Mira este producto en ProviMarket: ` +

        `${product.name} - ${formatPrice(product.price)}`;

    // FACEBOOK

    if (platform === "facebook") {

        window.open(

            "https://www.facebook.com/sharer/sharer.php?u=" +

            encodeURIComponent(url.href),

            "_blank",

            "noopener,noreferrer"

        );

    }

    // WHATSAPP

    if (platform === "whatsapp") {

        window.open(

            "https://wa.me/?text=" +

            encodeURIComponent(
                message + " " + url.href
            ),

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

            button.classList.toggle(

                "active",

                active

            );

            button.setAttribute(

                "aria-pressed",

                String(active)

            );

        });

}

// ==========================================
// SINCRONIZAR CONTROLES DEL CATÁLOGO
// ==========================================

function syncCatalogControls() {

    const searchInput =

        document.getElementById("searchInput");

    const offersInput =

        document.getElementById("onlyOffers");

    const sortInput =

        document.getElementById("sortProducts");

    if (searchInput) {

        searchInput.value = searchQuery;

    }

    if (offersInput) {

        offersInput.checked = onlyOffers;

    }

    if (sortInput) {

        sortInput.value = sortOrder;

    }

    updateActiveCategory();

}

// ==========================================
// LIMPIAR TODOS LOS FILTROS
// ==========================================

function resetCatalogFilters() {

    selectedCategory = "todos";

    searchQuery = "";

    onlyOffers = false;

    sortOrder = "default";

    syncCatalogControls();

    updateCatalogUrl();

    renderProducts();

    renderRecommendations();

}

// ==========================================
// INICIALIZACIÓN DEL CATÁLOGO
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const productGrid =

        document.getElementById("productGrid");

    if (!productGrid) return;

    // LEER PARÁMETROS INICIALES

    readUrlParameters();

    const searchInput =

        document.getElementById("searchInput");

    const searchForm =

        document.getElementById("searchForm");

    const offersInput =

        document.getElementById("onlyOffers");

    const sortInput =

        document.getElementById("sortProducts");

    const clearFilters =

        document.getElementById("clearFilters");

    // SINCRONIZAR CONTROLES

    syncCatalogControls();

    // FILTROS POR CATEGORÍA

    document.querySelectorAll(".filter-btn")

        .forEach(button => {

            button.addEventListener("click", () => {

                selectedCategory =

                    button.dataset.category;

                updateActiveCategory();

                updateCatalogUrl();

                renderProducts();

            });

        });

    // BÚSQUEDA EN TIEMPO REAL

    if (searchInput) {

        searchInput.addEventListener("input", () => {

            searchQuery = searchInput.value.trim();

            updateCatalogUrl();

            renderProducts();

        });

    }

    // FORMULARIO DE BÚSQUEDA

    if (searchForm && searchInput) {

        searchForm.addEventListener("submit", event => {

            event.preventDefault();

            searchQuery = searchInput.value.trim();

            updateCatalogUrl();

            renderProducts();

        });

    }

    // FILTRO DE PROMOCIONES

    if (offersInput) {

        offersInput.addEventListener("change", () => {

            onlyOffers = offersInput.checked;

            updateCatalogUrl();

            renderProducts();

            renderRecommendations();

        });

    }

    // ORDENAMIENTO DE PRODUCTOS

    if (sortInput) {

        sortInput.addEventListener("change", () => {

            sortOrder = sortInput.value;

            renderProducts();

        });

    }

    // BOTÓN LIMPIAR FILTROS

    if (clearFilters) {

        clearFilters.addEventListener(

            "click",

            resetCatalogFilters

        );

    }

    // CARGAR PRODUCTOS

    renderProducts();

    renderRecommendations();

    // INFORMACIÓN DE DEPURACIÓN

    console.log(

        "Catálogo ProviMarket cargado correctamente."

    );

    console.log(

        "Total de productos:",

        products.length

    );

    console.log(

        "Productos en oferta:",

        products.filter(isProductOnOffer).length

    );

    console.log(

        "Modo promociones:",

        onlyOffers

    );

});

// ==========================================
// SINCRONIZAR PREFERENCIAS DE PRIVACIDAD
// ==========================================

window.addEventListener("storage", event => {

    if (

        event.key === "provimarket_privacy" ||

        event.key === "provimarket_cart" ||

        event.key === null

    ) {

        renderRecommendations();

    }

});

document.addEventListener(

    "privacyPreferencesChanged",

    renderRecommendations

);

// ==========================================
// RESTAURAR CATÁLOGO AL VOLVER A LA PÁGINA
// ==========================================

function restoreCatalogView() {

    if (!document.getElementById("productGrid")) {

        return;

    }

    readUrlParameters();

    syncCatalogControls();

    renderProducts();

    renderRecommendations();

}

window.addEventListener(

    "pageshow",

    restoreCatalogView

);

window.addEventListener(

    "popstate",

    restoreCatalogView

);

// ==========================================
// FIN DEL ARCHIVO PRODUCTOS.JS
// ==========================================
