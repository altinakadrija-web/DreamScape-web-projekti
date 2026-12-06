
document.addEventListener("DOMContentLoaded", () => {
    "use strict";

   

    const STORAGE_KEY = "dreamscape_order_items";
    const ORDERS_KEY = "dreamscape_completed_orders";
    const USERS_KEY = "dreamscape_users";

    let orderItems = [];

    const get = (id) => document.getElementById(id);

    const readStorage = (key, fallback = []) => {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? fallback;
        } catch {
            return fallback;
        }
    };

    const writeStorage = (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error("Gabim gjatë ruajtjes:", error);
            return false;
        }
    };

   

    const slides = document.querySelectorAll(".slide");
    const dots = document.querySelectorAll(".dot");
    const prevSlide = get("prevSlide");
    const nextSlide = get("nextSlide");

    if (slides.length > 0) {
        let currentSlide = 0;
        let sliderTimer;

        function showSlide(index) {
            currentSlide = (index + slides.length) % slides.length;

            slides.forEach((slide, i) => {
                slide.classList.toggle("active", i === currentSlide);
            });

            dots.forEach((dot, i) => {
                dot.classList.toggle("active", i === currentSlide);
                dot.setAttribute(
                    "aria-current",
                    i === currentSlide ? "true" : "false"
                );
            });
        }

        function startSlider() {
            clearInterval(sliderTimer);
            sliderTimer = setInterval(() => {
                showSlide(currentSlide + 1);
            }, 5000);
        }

        prevSlide?.addEventListener("click", () => {
            showSlide(currentSlide - 1);
            startSlider();
        });

        nextSlide?.addEventListener("click", () => {
            showSlide(currentSlide + 1);
            startSlider();
        });

        dots.forEach((dot, index) => {
            dot.addEventListener("click", () => {
                showSlide(index);
                startSlider();
            });
        });

        showSlide(0);
        startSlider();
    }

    
    document.querySelectorAll(".toggle-password-btn").forEach(button => {
        button.addEventListener("click", () => {
            const target = get(button.dataset.target);

            if (!target) return;

            const isPassword = target.type === "password";

            target.type = isPassword ? "text" : "password";
            button.textContent = isPassword ? "Fsheh" : "Shfaq";
            button.setAttribute("aria-pressed", String(isPassword));
        });
    });

   
    const registerForm = get("registerForm");
    const registerMessage = get("registerMessage");

    registerForm?.addEventListener("submit", event => {
        event.preventDefault();

        if (!registerForm.reportValidity()) return;

        const name = get("fullName")?.value.trim() || "";
        const email = get("regEmail")?.value.trim().toLowerCase() || "";
        const password = get("regPassword")?.value || "";
        const confirmPassword = get("confirmPassword")?.value || "";
        const city = get("city")?.value || "";
        const terms = get("acceptTerms")?.checked;

        const customerType = document.querySelector(
            'input[name="customerType"]:checked'
        )?.value || "";

        function showRegisterMessage(message, success = false) {
            if (!registerMessage) return;

            registerMessage.textContent = message;
            registerMessage.style.color = success ? "#287a43" : "#c0392b";
        }

        if (!name || !email || !password || !confirmPassword || !city) {
            showRegisterMessage("Ju lutem plotësoni të gjitha fushat.");
            return;
        }

        if (password.length < 6) {
            showRegisterMessage(
                "Fjalëkalimi duhet të ketë së paku 6 karaktere."
            );
            return;
        }

        if (password !== confirmPassword) {
            showRegisterMessage("Fjalëkalimet nuk përputhen.");
            return;
        }

        if (!terms) {
            showRegisterMessage("Duhet të pranoni kushtet e përdorimit.");
            return;
        }

        const users = readStorage(USERS_KEY, []);

        const existingUser = users.find(user => user.email === email);

        if (existingUser) {
            showRegisterMessage("Ky email është i regjistruar tashmë.");
            return;
        }

        users.push({
            name,
            email,
            password,
            city,
            customerType,
            createdAt: new Date().toISOString()
        });

        if (!writeStorage(USERS_KEY, users)) {
            showRegisterMessage("Regjistrimi nuk u ruajt. Provoni përsëri.");
            return;
        }

        showRegisterMessage(
            "Regjistrimi u krye me sukses! Tani mund të kyçeni.",
            true
        );

        registerForm.reset();
    });

   
    const loginForm = get("loginForm");
    const loginMessage = get("loginMessage");

    loginForm?.addEventListener("submit", event => {
        event.preventDefault();

        if (!loginForm.reportValidity()) return;

        const email = get("loginEmail")?.value.trim().toLowerCase() || "";
        const password = get("loginPassword")?.value || "";
        const remember = get("rememberSession")?.checked || false;

        function showLoginMessage(message, success = false) {
            if (!loginMessage) return;

            loginMessage.textContent = message;
            loginMessage.style.color = success ? "#287a43" : "#c0392b";
        }

        const users = readStorage(USERS_KEY, []);

        const user = users.find(account =>
            account.email === email &&
            account.password === password
        );

        if (!user) {
            showLoginMessage(
                "Email adresa ose fjalëkalimi nuk është i saktë."
            );
            return;
        }

        const session = {
            name: user.name,
            email: user.email,
            loggedInAt: new Date().toISOString()
        };

        try {
            const storage = remember ? localStorage : sessionStorage;
            storage.setItem("dreamscape_session", JSON.stringify(session));
        } catch (error) {
            showLoginMessage("Nuk u ruajt sesioni. Provoni përsëri.");
            return;
        }

        showLoginMessage(
            "U kyçët me sukses! Mirë se vini, " + user.name + "!",
            true
        );

        loginForm.reset();
    });


    let savedItems = readStorage(STORAGE_KEY, []);

    orderItems = Array.isArray(savedItems)
        ? savedItems.filter(item =>
            item &&
            typeof item.name === "string" &&
            Number.isFinite(Number(item.price)) &&
            Number(item.price) > 0 &&
            Number.isInteger(Number(item.qty)) &&
            Number(item.qty) > 0
        ).map(item => ({
            name: item.name,
            price: Number(item.price),
            qty: Number(item.qty),
            image: item.image || ""
        }))
        : [];

    function saveOrder() {
        if (!writeStorage(STORAGE_KEY, orderItems)) {
            alert("Shporta nuk mund të ruhet në këtë pajisje.");
        }
    }

    function calculateTotal() {
        return orderItems.reduce(
            (sum, item) => sum + item.price * item.qty,
            0
        );
    }

    function calculateCount() {
        return orderItems.reduce(
            (sum, item) => sum + item.qty,
            0
        );
    }

    
    const cartToggle = get("cart-toggle");
    const cartDropdown = get("cart-dropdown");
    const cartClose = get("cart-close");
    const cartOverlay = get("cart-overlay");

    const cartPreview = get("cart-preview");
    const cartCount = get("cart-count");
    const oldCartCount = get("cartCount");
    const cartTotal = get("cart-preview-total");

    const checkoutButton = get("go-checkout");
    const checkoutForm = get("checkout-form");

    const checkoutItems = get("checkout-items");
    const checkoutTotal = get("checkout-total");
    const checkoutMessage = get("checkout-message");

   
    function openCart() {
        if (!cartDropdown) return;

        cartDropdown.hidden = false;
        cartOverlay?.classList.add("active");
        cartToggle?.setAttribute("aria-expanded", "true");
        document.body.classList.add("cart-open");
    }

    function closeCart() {
        if (!cartDropdown) return;

        cartDropdown.hidden = true;
        cartOverlay?.classList.remove("active");
        cartToggle?.setAttribute("aria-expanded", "false");
        document.body.classList.remove("cart-open");
    }

    cartToggle?.addEventListener("click", () => {
        if (cartDropdown.hidden) {
            openCart();
        } else {
            closeCart();
        }
    });

    cartClose?.addEventListener("click", closeCart);
    cartOverlay?.addEventListener("click", closeCart);

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeCart();
    });

    // =========================================
    // 8. SHTIMI I PRODUKTEVE NË SHPORTË
    // =========================================

    function addToCart(name, price, image) {
        if (!name || !Number.isFinite(price) || price <= 0) {
            alert("Produkti ose çmimi nuk është valid!");
            return;
        }

        const existing = orderItems.find(item => item.name === name);

        if (existing) {
            existing.qty++;
        } else {
            orderItems.push({
                name,
                price,
                image,
                qty: 1
            });
        }

        saveOrder();
        renderCart();
    }

    document.querySelectorAll(".add-to-order-btn").forEach(button => {
        button.addEventListener("click", () => {
            const card = button.closest(".product-card");

            if (!card) return;

            const name = button.dataset.product ||
                card.querySelector("h3")?.textContent.trim();

            const priceText = button.dataset.price ||
                card.querySelector(".price")?.textContent;

            const price = parseFloat(
                String(priceText || "")
                    .replace(",", ".")
                    .replace(/[^0-9.]/g, "")
            );

            const image = card.querySelector("img")?.src || "";

            if (!name || !Number.isFinite(price) || price <= 0) {
                alert("Kontrolloni emrin dhe çmimin e produktit!");
                return;
            }

            addToCart(name, price, image);

            const originalText =
                button.dataset.originalText || button.textContent;

            button.dataset.originalText = originalText;
            button.textContent = "U shtua ✓";
            button.classList.add("added");

            setTimeout(() => {
                button.textContent = originalText;
                button.classList.remove("added");
            }, 1200);
        });
    });

    

    function changeQuantity(index, amount) {
        if (!orderItems[index]) return;

        orderItems[index].qty += amount;

        if (orderItems[index].qty <= 0) {
            orderItems.splice(index, 1);
        }

        saveOrder();
        renderCart();
    }

    function removeItem(index) {
        if (!orderItems[index]) return;

        orderItems.splice(index, 1);
        saveOrder();
        renderCart();
    }

   

    function renderCart() {
        const count = calculateCount();
        const total = calculateTotal();

        if (cartCount) cartCount.textContent = count;
        if (oldCartCount) oldCartCount.textContent = count;

        if (cartPreview) {
            cartPreview.replaceChildren();

            if (orderItems.length === 0) {
                const empty = document.createElement("div");
                empty.className = "empty-cart";

                const icon = document.createElement("span");
                icon.textContent = "🛍️";

                const title = document.createElement("h3");
                title.textContent = "Shporta është e zbrazët";

                const message = document.createElement("p");
                message.textContent =
                    "Zgjidh lulet e tua të preferuara!";

                empty.append(icon, title, message);
                cartPreview.appendChild(empty);
            } else {
                orderItems.forEach((item, index) => {
                    const row = document.createElement("div");
                    row.className = "cart-product";

                    const image = document.createElement("img");
                    image.src = item.image;
                    image.alt = item.name;
                    image.className = "cart-product-image";

                    image.onerror = () => {
                        image.style.display = "none";
                    };

                    const info = document.createElement("div");
                    info.className = "cart-product-info";

                    const name = document.createElement("h4");
                    name.textContent = item.name;

                    const price = document.createElement("p");
                    price.textContent =
                        (item.price * item.qty).toFixed(2) + " €";

                    const quantity = document.createElement("div");
                    quantity.className = "cart-quantity";

                    const minus = document.createElement("button");
                    minus.type = "button";
                    minus.textContent = "−";
                    minus.setAttribute("aria-label", "Zvogëlo sasinë");
                    minus.addEventListener("click", () => {
                        changeQuantity(index, -1);
                    });

                    const number = document.createElement("span");
                    number.textContent = item.qty;

                    const plus = document.createElement("button");
                    plus.type = "button";
                    plus.textContent = "+";
                    plus.setAttribute("aria-label", "Rrit sasinë");
                    plus.addEventListener("click", () => {
                        changeQuantity(index, 1);
                    });

                    quantity.append(minus, number, plus);
                    info.append(name, price, quantity);

                    const remove = document.createElement("button");
                    remove.type = "button";
                    remove.className = "cart-remove";
                    remove.textContent = "×";
                    remove.setAttribute("aria-label", "Largo produktin");
                    remove.addEventListener("click", () => {
                        removeItem(index);
                    });

                    row.append(image, info, remove);
                    cartPreview.appendChild(row);
                });
            }
        }

        if (cartTotal) {
            cartTotal.textContent = total.toFixed(2) + " €";
        }

        renderCheckoutSummary();
    }

   
    function renderCheckoutSummary() {
        if (!checkoutItems) return;

        checkoutItems.replaceChildren();

        if (orderItems.length === 0) {
            const message = document.createElement("p");
            message.textContent = "Nuk keni zgjedhur ende produkte.";
            checkoutItems.appendChild(message);
        } else {
            orderItems.forEach(item => {
                const row = document.createElement("div");
                row.className = "checkout-product-row";

                const name = document.createElement("span");
                name.textContent = `${item.name} × ${item.qty}`;

                const price = document.createElement("strong");
                price.textContent =
                    (item.price * item.qty).toFixed(2) + " €";

                row.append(name, price);
                checkoutItems.appendChild(row);
            });
        }

        if (checkoutTotal) {
            checkoutTotal.textContent =
                calculateTotal().toFixed(2) + " €";
        }
    }

    
    checkoutButton?.addEventListener("click", () => {
        if (orderItems.length === 0) {
            alert("Së pari shtoni produkte në shportë!");
            return;
        }

        closeCart();

        const checkout = get("checkout");

        checkout?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });

   

    const dateInput = get("delivery-date");

    function setMinimumDate() {
        if (!dateInput) return;

        const today = new Date();
        const localDate = new Date(
            today.getTime() - today.getTimezoneOffset() * 60000
        ).toISOString().split("T")[0];

        dateInput.min = localDate;
    }

    setMinimumDate();

  
    checkoutForm?.addEventListener("submit", event => {
        event.preventDefault();

        if (!checkoutForm.reportValidity()) return;

        if (orderItems.length === 0) {
            alert("Shporta është e zbrazët!");
            return;
        }

        const customer = {
            orderNumber: "DS-" + Date.now(),
            name: get("customer-name")?.value.trim() || "",
            phone: get("customer-phone")?.value.trim() || "",
            city: get("customer-city")?.value.trim() || "",
            address: get("customer-address")?.value.trim() || "",
            date: dateInput?.value || "",
            payment: get("payment-method")?.value || "",
            note: get("order-note")?.value.trim() || "",
            products: orderItems.map(item => ({ ...item })),
            total: calculateTotal()
        };

        if (
            !customer.name ||
            !customer.phone ||
            !customer.city ||
            !customer.address
        ) {
            alert("Ju lutem plotësoni të gjitha të dhënat!");
            return;
        }

        const orders = readStorage(ORDERS_KEY, []);
        orders.push(customer);

        if (!writeStorage(ORDERS_KEY, orders)) {
            alert("Porosia nuk mund të ruhet!");
            return;
        }

        if (checkoutMessage) {
            checkoutMessage.replaceChildren();

            const success = document.createElement("div");
            success.className = "success-order";

            const icon = document.createElement("span");
            icon.textContent = "✓";

            const heading = document.createElement("h3");
            heading.textContent = "Porosia u regjistrua me sukses!";

            const numberText = document.createElement("p");
            numberText.textContent = "Numri i porosisë:";

            const number = document.createElement("strong");
            number.textContent = customer.orderNumber;

            const thanks = document.createElement("p");
            thanks.textContent = "Faleminderit që zgjodhët DreamScape 🌷";

            success.append(icon, heading, numberText, number, thanks);
            checkoutMessage.appendChild(success);
        }

        orderItems = [];
        saveOrder();
        renderCart();

        checkoutForm.reset();
        setMinimumDate();

        checkoutMessage?.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    });

  

    const filterButtons = document.querySelectorAll(".filter-btn");
    const productCards = document.querySelectorAll(".product-card");

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            filterButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            const category = button.dataset.category;

            productCards.forEach(card => {
                const matches =
                    category === "all" ||
                    card.dataset.category === category;

                card.style.display = matches ? "" : "none";
            });
        });
    });

    

    renderCart();

});
