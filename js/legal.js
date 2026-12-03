
document.addEventListener("DOMContentLoaded", () => {

    // CONFIGURACIÓN

    const PRIVACY_KEY = "provimarket_privacy";

    const privacyForm =
        document.getElementById("privacyForm");

    const personalization =
        document.getElementById("personalizationConsent");

    const marketing =
        document.getElementById("marketingConsent");

    const analytics =
        document.getElementById("analyticsConsent");

    const privacyStatus =
        document.getElementById("privacyStatus");

    const acceptAll =
        document.getElementById("acceptAll");

    const rejectAll =
        document.getElementById("rejectAll");

    const backToTop =
        document.getElementById("backToTop");

    // PREFERENCIAS PREDETERMINADAS

    const defaultPreferences = {

        essential: true,

        personalization: false,

        marketing: false,

        analytics: false,

        updatedAt: null

    };

    // RECUPERAR PREFERENCIAS

    function getPreferences() {

        try {

            const saved = JSON.parse(

                localStorage.getItem(PRIVACY_KEY) || "null"

            );

            if (!saved || typeof saved !== "object") {

                return { ...defaultPreferences };

            }

            return {

                essential: true,

                personalization:
                    saved.personalization === true,

                marketing:
                    saved.marketing === true,

                analytics:
                    saved.analytics === true,

                updatedAt:
                    saved.updatedAt || null

            };

        } catch (error) {

            console.error(

                "Error al recuperar preferencias:",

                error

            );

            return { ...defaultPreferences };

        }

    }

    // MOSTRAR MENSAJES

    function showStatus(message, isError = false) {

        privacyStatus.textContent = message;

        privacyStatus.classList.toggle(

            "error",

            isError

        );

    }

    // MOSTRAR PREFERENCIAS GUARDADAS

    function loadPreferences() {

        const preferences = getPreferences();

        personalization.checked =
            preferences.personalization;

        marketing.checked =
            preferences.marketing;

        analytics.checked =
            preferences.analytics;

        if (preferences.updatedAt) {

            const date = new Date(

                preferences.updatedAt

            );

            if (!Number.isNaN(date.getTime())) {

                showStatus(

                    "Última actualización: " +

                    date.toLocaleString("es-CL")

                );

            }

        } else {

            showStatus(

                "Las autorizaciones opcionales " +

                "están desactivadas por defecto."

            );

        }

    }

    // GUARDAR PREFERENCIAS

    function savePreferences(message) {

        const preferences = {

            essential: true,

            personalization:
                personalization.checked,

            marketing:
                marketing.checked,

            analytics:
                analytics.checked,

            updatedAt:
                new Date().toISOString()

        };

        try {

            localStorage.setItem(

                PRIVACY_KEY,

                JSON.stringify(preferences)

            );

            showStatus(message);

            window.dispatchEvent(

                new CustomEvent(

                    "privacyPreferencesChanged",

                    {

                        detail: preferences

                    }

                )

            );

            return true;

        } catch (error) {

            console.error(error);

            showStatus(

                "No se pudieron guardar las preferencias.",

                true

            );

            return false;

        }

    }

    // GUARDAR CONFIGURACIÓN PERSONALIZADA

    privacyForm.addEventListener("submit", event => {

        event.preventDefault();

        savePreferences(

            "Tus preferencias se guardaron correctamente."

        );

    });

    // ACEPTAR TODAS LAS OPCIONES

    acceptAll.addEventListener("click", () => {

        personalization.checked = true;

        marketing.checked = true;

        analytics.checked = true;

        savePreferences(

            "Has autorizado todas las opciones."

        );

    });

    // RECHAZAR OPCIONES NO ESENCIALES

    rejectAll.addEventListener("click", () => {

        personalization.checked = false;

        marketing.checked = false;

        analytics.checked = false;

        savePreferences(

            "Las autorizaciones opcionales " +

            "han sido desactivadas."

        );

    });

    // MENÚ LATERAL

    const menuLinks = Array.from(

        document.querySelectorAll(".legal-menu a")

    );

    const sections = Array.from(

        document.querySelectorAll(".legal-panel[id]")

    );

    function setActiveSection(id) {

        menuLinks.forEach(link => {

            const isActive =

                link.getAttribute("href") === "#" + id;

            link.classList.toggle(

                "active",

                isActive

            );

            if (isActive) {

                link.setAttribute(

                    "aria-current",

                    "location"

                );

            } else {

                link.removeAttribute("aria-current");

            }

        });

    }

    // DESTACAR SECCIÓN DURANTE EL DESPLAZAMIENTO

    function updateActiveSection() {

        let current = sections[0]?.id;

        sections.forEach(section => {

            const position =

                section.getBoundingClientRect().top;

            if (position <= 150) {

                current = section.id;

            }

        });

        if (current) {

            setActiveSection(current);

        }

    }

    // NAVEGACIÓN POR SECCIONES

    menuLinks.forEach(link => {

        link.addEventListener("click", () => {

            const id =

                link.getAttribute("href").slice(1);

            setActiveSection(id);

        });

    });

    // BOTÓN VOLVER ARRIBA

    function updateBackToTop() {

        backToTop.hidden = window.scrollY < 400;

    }

    backToTop.addEventListener("click", () => {

        const reduceMotion = window.matchMedia(

            "(prefers-reduced-motion: reduce)"

        ).matches;

        window.scrollTo({

            top: 0,

            behavior: reduceMotion ? "auto" : "smooth"

        });

    });

    // CONTROLAR DESPLAZAMIENTO

    let ticking = false;

    window.addEventListener("scroll", () => {

        if (ticking) return;

        ticking = true;

        window.requestAnimationFrame(() => {

            updateActiveSection();

            updateBackToTop();

            ticking = false;

        });

    }, { passive: true });

    // SINCRONIZAR PREFERENCIAS ENTRE PESTAÑAS

    window.addEventListener("storage", event => {

        if (

            event.key === PRIVACY_KEY ||

            event.key === null

        ) {

            loadPreferences();

        }

    });

    // ACTUALIZAR CONTADOR DEL CARRITO

    function updateCartCounter() {

        if (typeof getCart !== "function") return;

        const cart = getCart();

        const quantity = Array.isArray(cart)

            ? cart.reduce(

                (total, product) =>

                    total + (Number(product.quantity) || 0),

                0

            )

            : 0;

        const cartCount =

            document.getElementById("cartCount");

        if (cartCount) {

            cartCount.textContent = quantity;

        }

    }

    // INICIALIZACIÓN

    loadPreferences();

    updateCartCounter();

    updateActiveSection();

    updateBackToTop();

});
