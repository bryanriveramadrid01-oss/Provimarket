
document.addEventListener("DOMContentLoaded", () => {

    // CONFIGURACIÓN DEL ALMACENAMIENTO

    const POINTS_KEY = "provimarket_points";

    const REWARDS_KEY = "provimarket_rewards";

    // NIVELES DEL PROGRAMA

    const levels = [

        {
            name: "Bronce",
            icon: "🥉",
            minimum: 0,
            description: "Bienvenido al Club ProviMarket."
        },

        {
            name: "Plata",
            icon: "🥈",
            minimum: 500,
            description: "Has alcanzado el segundo nivel."
        },

        {
            name: "Oro",
            icon: "🥇",
            minimum: 1500,
            description: "Has alcanzado el tercer nivel."
        },

        {
            name: "Diamante",
            icon: "💎",
            minimum: 3000,
            description: "Has alcanzado el nivel máximo."
        }

    ];

    // CATÁLOGO DE RECOMPENSAS

    const rewards = [

        {
            id: 1,
            name: "Cupón de $500",
            icon: "🎟️",
            cost: 100,
            type: "fixed",
            value: 500,
            description:
                "Cupón simulado de $500 de descuento."
        },

        {
            id: 2,
            name: "Cupón de $1.000",
            icon: "🏷️",
            cost: 200,
            type: "fixed",
            value: 1000,
            description:
                "Cupón simulado de $1.000 de descuento."
        },

        {
            id: 3,
            name: "Despacho gratuito",
            icon: "🚚",
            cost: 350,
            type: "shipping",
            value: 2990,
            description:
                "Beneficio simulado de despacho sin costo."
        },

        {
            id: 4,
            name: "Cupón de $3.000",
            icon: "🎁",
            cost: 600,
            type: "fixed",
            value: 3000,
            description:
                "Cupón simulado de $3.000 de descuento."
        },

        {
            id: 5,
            name: "Cupón de $5.000",
            icon: "🛍️",
            cost: 1000,
            type: "fixed",
            value: 5000,
            description:
                "Cupón simulado de $5.000 de descuento."
        },

        {
            id: 6,
            name: "Cupón de $10.000",
            icon: "💎",
            cost: 2000,
            type: "fixed",
            value: 10000,
            description:
                "Cupón simulado de $10.000 de descuento."
        }

    ];

    // ELEMENTOS DEL HTML

    const catalog =
        document.getElementById("rewardsCatalog");

    const historyContainer =
        document.getElementById("historyContainer");

    const emptyHistory =
        document.getElementById("emptyHistory");

    const modal =
        document.getElementById("redeemModal");

    const confirmButton =
        document.getElementById("confirmRedeem");

    const cancelButton =
        document.getElementById("cancelRedeem");

    const notification =
        document.getElementById("rewardNotification");

    let selectedReward = null;

    let processing = false;

    let notificationTimer;

    // RECUPERAR PUNTOS

    function getPoints() {

        const value = Number(
            localStorage.getItem(POINTS_KEY)
        );

        return Number.isFinite(value)

            ? Math.max(0, Math.floor(value))

            : 0;

    }

    // RECUPERAR HISTORIAL

    function getHistory() {

        try {

            const history = JSON.parse(

                localStorage.getItem(REWARDS_KEY) || "[]"

            );

            return Array.isArray(history)

                ? history.filter(item =>
                    item && typeof item === "object"
                )

                : [];

        } catch (error) {

            console.error(error);

            return [];

        }

    }

    // FORMATO NUMÉRICO

    function formatNumber(value) {

        return Number(value).toLocaleString("es-CL");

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

    // NOTIFICACIONES

    function notify(message) {

        notification.textContent = message;

        notification.classList.add("show");

        clearTimeout(notificationTimer);

        notificationTimer = setTimeout(() => {

            notification.classList.remove("show");

        }, 4000);

    }

    // DETERMINAR NIVEL ACTUAL

    function getCurrentLevel(points) {

        let index = 0;

        levels.forEach((level, position) => {

            if (points >= level.minimum) {

                index = position;

            }

        });

        return index;

    }

    // ACTUALIZAR MEMBRESÍA

    function renderMembership() {

        const points = getPoints();

        const index = getCurrentLevel(points);

        const current = levels[index];

        const next = levels[index + 1];

        setText(

            "availablePoints",

            formatNumber(points)

        );

        setText("currentLevel", current.name);

        setText("levelIcon", current.icon);

        setText(

            "levelDescription",

            current.description

        );

        // MARCAR NIVEL ACTUAL

        document.querySelectorAll(".tier-card")

            .forEach(card => {

                card.classList.toggle(

                    "active-tier",

                    card.dataset.level === current.name

                );

            });

        // NIVEL MÁXIMO

        if (!next) {

            setText(

                "nextLevel",

                "¡Nivel máximo alcanzado!"

            );

            setText("progressPercentage", "100%");

            setText(

                "remainingPoints",

                "Nivel Diamante"

            );

            document.getElementById(

                "levelProgress"

            ).value = 100;

            return;

        }

        // CALCULAR PROGRESO

        const range = next.minimum - current.minimum;

        const earned = points - current.minimum;

        const percentage = Math.min(

            100,

            Math.max(

                0,

                Math.floor((earned / range) * 100)

            )

        );

        const remaining = next.minimum - points;

        setText(

            "nextLevel",

            "Próximo nivel: " + next.name

        );

        setText(

            "progressPercentage",

            percentage + "%"

        );

        setText(

            "remainingPoints",

            "Faltan " +

            formatNumber(remaining) +

            " puntos"

        );

        document.getElementById(

            "levelProgress"

        ).value = percentage;

    }

    // MOSTRAR CATÁLOGO

    function renderRewards() {

        const points = getPoints();

        catalog.replaceChildren();

        rewards.forEach(reward => {

            const available = points >= reward.cost;

            const card = document.createElement("article");

            card.className = "reward-card";

            const image = document.createElement("div");

            image.className = "reward-card-image";

            image.textContent = reward.icon;

            const content = document.createElement("div");

            content.className = "reward-card-content";

            const title = document.createElement("h3");

            title.textContent = reward.name;

            const description = document.createElement("p");

            description.textContent = reward.description;

            const cost = document.createElement("strong");

            cost.className = "reward-cost";

            cost.textContent =

                "⭐ " +

                formatNumber(reward.cost) +

                " puntos";

            const button = document.createElement("button");

            button.type = "button";

            button.className = "rewards-primary";

            button.dataset.rewardId = reward.id;

            button.disabled = !available;

            button.textContent = available

                ? "Canjear recompensa"

                : "Puntos insuficientes";

            const status = document.createElement("small");

            status.className = "reward-availability";

            if (available) {

                status.classList.add("available");

                status.textContent =

                    "Disponible para canjear";

            } else {

                status.textContent =

                    "Te faltan " +

                    formatNumber(reward.cost - points) +

                    " puntos";

            }

            content.append(

                title,

                description,

                cost,

                button,

                status

            );

            card.append(image, content);

            catalog.appendChild(card);

        });

    }

    // MOSTRAR HISTORIAL

    function renderHistory() {

        const history = getHistory();

        historyContainer.replaceChildren();

        emptyHistory.hidden = history.length > 0;

        history.forEach(reward => {

            const item = document.createElement("article");

            item.className = "history-item";

            const icon = document.createElement("div");

            icon.className = "history-icon";

            icon.textContent = reward.icon || "🎁";

            const info = document.createElement("div");

            info.className = "history-info";

            const name = document.createElement("h3");

            name.textContent = reward.name;

            const date = document.createElement("p");

            date.textContent =

                "Canje realizado: " +

                formatDate(reward.date);

            const code = document.createElement("span");

            code.className = "reward-code";

            code.textContent = reward.code;

            info.append(name, date, code);

            const cost = document.createElement("div");

            cost.className = "history-cost";

            cost.textContent =

                "-" +

                formatNumber(reward.cost) +

                " puntos";

            const status = document.createElement("span");

            status.className = "history-status";

            status.textContent = reward.used

                ? "Utilizado"

                : "Canje registrado";

            cost.appendChild(status);

            item.append(icon, info, cost);

            historyContainer.appendChild(item);

        });

    }

    // GENERAR CÓDIGO ÚNICO

    function generateCode() {

        if (
            typeof crypto !== "undefined" &&
            typeof crypto.randomUUID === "function"
        ) {

            return "PM-" +

                crypto.randomUUID()

                    .replace(/-/g, "")

                    .toUpperCase();

        }

        return "PM-" +

            Date.now().toString(36).toUpperCase() +

            "-" +

            Math.random()

                .toString(36)

                .slice(2, 10)

                .toUpperCase();

    }

    // ABRIR MODAL DE CANJE

    catalog.addEventListener("click", event => {

        const button = event.target.closest(

            "[data-reward-id]"

        );

        if (!button || button.disabled) return;

        const id = Number(button.dataset.rewardId);

        const reward = rewards.find(

            item => item.id === id

        );

        if (!reward) return;

        const points = getPoints();

        if (points < reward.cost) {

            notify("No tienes suficientes puntos.");

            renderAll();

            return;

        }

        selectedReward = reward;

        setText("modalRewardIcon", reward.icon);

        setText("modalRewardName", reward.name);

        setText(

            "modalRewardCost",

            formatNumber(reward.cost)

        );

        setText(

            "modalRemainingPoints",

            formatNumber(points - reward.cost)

        );

        modal.showModal();

    });

    // CANCELAR CANJE

    cancelButton.addEventListener("click", () => {

        if (processing) return;

        selectedReward = null;

        modal.close();

    });

    modal.addEventListener("cancel", event => {

        if (processing) {

            event.preventDefault();

            return;

        }

        selectedReward = null;

    });

    // CONFIRMAR CANJE

    confirmButton.addEventListener("click", () => {

        if (!selectedReward || processing) return;

        const currentPoints = getPoints();

        if (currentPoints < selectedReward.cost) {

            notify("Tu saldo de puntos es insuficiente.");

            modal.close();

            selectedReward = null;

            renderAll();

            return;

        }

        processing = true;

        confirmButton.disabled = true;

        cancelButton.disabled = true;

        const history = getHistory();

        const previousHistory = JSON.stringify(history);

        const rewardRecord = {

            id: generateCode(),

            rewardId: selectedReward.id,

            name: selectedReward.name,

            icon: selectedReward.icon,

            cost: selectedReward.cost,

            type: selectedReward.type,

            value: selectedReward.value,

            code: generateCode(),

            date: new Date().toISOString(),

            used: false

        };

        const remainingPoints =

            currentPoints - selectedReward.cost;

        history.unshift(rewardRecord);

        try {

            localStorage.setItem(

                POINTS_KEY,

                String(remainingPoints)

            );

            localStorage.setItem(

                REWARDS_KEY,

                JSON.stringify(history)

            );

            notify("¡Recompensa canjeada correctamente!");

            modal.close();

            selectedReward = null;

            renderAll();

        } catch (error) {

            // INTENTAR REVERTIR LOS CAMBIOS

            try {

                localStorage.setItem(

                    POINTS_KEY,

                    String(currentPoints)

                );

                localStorage.setItem(

                    REWARDS_KEY,

                    previousHistory

                );

            } catch (rollbackError) {

                console.error(rollbackError);

            }

            notify("No se pudo guardar el canje.");

            console.error(error);

        } finally {

            processing = false;

            confirmButton.disabled = false;

            cancelButton.disabled = false;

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

        setText("cartCount", quantity);

    }

    // ACTUALIZAR TODA LA PÁGINA

    function renderAll() {

        renderMembership();

        renderRewards();

        renderHistory();

        updateCartCounter();

    }

    // SINCRONIZAR CAMBIOS ENTRE PESTAÑAS

    window.addEventListener("storage", event => {

        if (

            event.key === POINTS_KEY ||

            event.key === REWARDS_KEY ||

            event.key === null

        ) {

            if (modal.open && !processing) {

                modal.close();

                selectedReward = null;

            }

        }

        renderAll();

    });

    // INICIALIZAR

    renderAll();

});
