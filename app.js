// Product data
const products = [
    { id: 1, name: "Notebook", price: 120, category: "Stationery", icon: "📒" },
    { id: 2, name: "Pen Pack", price: 80, category: "Stationery", icon: "🖊️" },
    { id: 3, name: "Headphones", price: 650, category: "Electronics", icon: "🎧" },
    { id: 4, name: "Smart Watch", price: 1200, category: "Electronics", icon: "⌚" },
    { id: 5, name: "Backpack", price: 750, category: "Accessories", icon: "🎒" },
    { id: 6, name: "Water Bottle", price: 250, category: "Accessories", icon: "🧴" },
    { id: 7, name: "Desk Lamp", price: 450, category: "Home", icon: "💡" },
    { id: 8, name: "Coffee Mug", price: 180, category: "Home", icon: "☕" }
];

// Load saved cart
let cart = {};

try {
    cart = JSON.parse(localStorage.getItem("cart")) || {};
} catch (error) {
    cart = {};
}

// HTML elements
const productContainer = document.getElementById("productContainer");
const cartContainer = document.getElementById("cartContainer");
const cartCount = document.getElementById("cartCount");
const subtotalElement = document.getElementById("subtotal");
const deliveryElement = document.getElementById("delivery");
const totalElement = document.getElementById("total");
const checkoutBtn = document.getElementById("checkoutBtn");

const checkoutDialog = document.getElementById("checkoutDialog");
const orderSummary = document.getElementById("orderSummary");
const finalTotal = document.getElementById("finalTotal");

// Format money
function formatMoney(amount) {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    });
}

// Display products
function renderProducts() {

    productContainer.replaceChildren();

    products.forEach(product => {

        const card = document.createElement("div");
        card.className = "product-card";

        const icon = document.createElement("div");
        icon.className = "product-icon";
        icon.textContent = product.icon;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = formatMoney(product.price);

        const category = document.createElement("p");
        category.textContent = product.category;

        const button = document.createElement("button");
        button.className = "add-btn";
        button.textContent = "Add to Cart";
        button.dataset.id = product.id;

        button.addEventListener("click", function () {
            addToCart(product.id);
        });

        card.append(icon, name, category, price, button);
        productContainer.appendChild(card);
    });
}

// Add product to cart
function addToCart(id) {

    cart[id] = (cart[id] || 0) + 1;

    saveCart();
}

// Change quantity
function changeQuantity(id, delta) {

    cart[id] = (cart[id] || 0) + delta;

    if (cart[id] <= 0) {
        delete cart[id];
    }

    saveCart();
}

// Remove product
function removeItem(id) {

    delete cart[id];

    saveCart();
}

// Calculate totals
function calculateTotals() {

    const subtotal = Object.keys(cart).reduce((sum, id) => {

        const product = products.find(
            item => item.id === Number(id)
        );

        return product
            ? sum + product.price * cart[id]
            : sum;

    }, 0);

    const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

    return {
        subtotal,
        delivery,
        total: subtotal + delivery
    };
}

// Save cart
function saveCart() {

    localStorage.setItem("cart", JSON.stringify(cart));

    renderCart();
}

// Display cart
function renderCart() {

    cartContainer.replaceChildren();

    let totalItems = 0;

    Object.values(cart).forEach(quantity => {
        totalItems += quantity;
    });

    cartCount.textContent = totalItems;

    const cartIds = Object.keys(cart).filter(id =>
        products.some(product => product.id === Number(id))
    );

    if (cartIds.length === 0) {

        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-cart";
        emptyMessage.textContent = "Your cart is empty. Add some products!";

        cartContainer.appendChild(emptyMessage);
    }

    cartIds.forEach(id => {

        const product = products.find(
            item => item.id === Number(id)
        );

        const quantity = cart[id];

        const item = document.createElement("div");
        item.className = "cart-item";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = formatMoney(product.price * quantity);

        const controls = document.createElement("div");
        controls.className = "quantity-controls";

        const decrease = document.createElement("button");
        decrease.textContent = "-";
        decrease.setAttribute("aria-label", "Decrease quantity");

        decrease.addEventListener("click", () => {
            changeQuantity(Number(id), -1);
        });

        const quantityText = document.createElement("span");
        quantityText.textContent = quantity;

        const increase = document.createElement("button");
        increase.textContent = "+";
        increase.setAttribute("aria-label", "Increase quantity");

        increase.addEventListener("click", () => {
            changeQuantity(Number(id), 1);
        });

        const remove = document.createElement("button");
        remove.className = "remove-btn";
        remove.textContent = "Remove";

        remove.addEventListener("click", () => {
            removeItem(Number(id));
        });

        controls.append(decrease, quantityText, increase);

        item.append(name, price, controls, remove);

        cartContainer.appendChild(item);
    });

    const totals = calculateTotals();

    subtotalElement.textContent = formatMoney(totals.subtotal);
    deliveryElement.textContent = formatMoney(totals.delivery);
    totalElement.textContent = formatMoney(totals.total);

    checkoutBtn.disabled = cartIds.length === 0;
}

// Checkout preview
checkoutBtn.addEventListener("click", function () {

    const totals = calculateTotals();

    orderSummary.replaceChildren();

    Object.keys(cart).forEach(id => {

        const product = products.find(
            item => item.id === Number(id)
        );

        if (!product) return;

        const line = document.createElement("p");

        line.textContent =
            `${product.name} × ${cart[id]} = ` +
            formatMoney(product.price * cart[id]);

        orderSummary.appendChild(line);
    });

    const deliveryLine = document.createElement("p");
    deliveryLine.textContent =
        "Delivery: " + formatMoney(totals.delivery);

    orderSummary.appendChild(deliveryLine);

    finalTotal.textContent =
        "Grand Total: " + formatMoney(totals.total);

    checkoutDialog.showModal();
});

// Close checkout
document.getElementById("closeDialog").addEventListener("click", function () {
    checkoutDialog.close();
});

// Initial display
renderProducts();
renderCart();