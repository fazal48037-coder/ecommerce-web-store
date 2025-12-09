// ================================
// DOM ELEMENTS
// ================================
const productGrid = document.getElementById("productGrid");
const categoryDropdown = document.getElementById("categoryDropdown");
const sortDropdown = document.getElementById("sort");
const searchInput = document.getElementById("searchInput");

// Modal elements
const modal = document.getElementById("productModal");
const closeModalBtn = document.getElementById("closeModal");
const addCartBtn = document.getElementById("addCartBtn");

// Cart elements
const cartPanel = document.getElementById("cartPanel");
const openCartBtn = document.getElementById("openCart");
const closeCartBtn = document.getElementById("closeCart");
const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartSubtotalEl = document.getElementById("cartSubtotal");
const cartDiscountEl = document.getElementById("cartDiscount");
const cartTotalEl = document.getElementById("cartTotal");
const emptyCartBtn = document.getElementById("emptyCart");

// Pagination element
const paginationEl = document.getElementById("pagination");

let allProducts = [];
let currentProducts = [];
let categoryCount = {};
let cart = JSON.parse(localStorage.getItem("cart")) || [];
const PRODUCTS_PER_PAGE = 10;
let currentPage = 1;

// ================================
// LOADING OVERLAY FUNCTIONS
// ================================
function showLoading() {
    document.getElementById("loadingOverlay").style.display = "flex";
}

function hideLoading() {
    document.getElementById("loadingOverlay").style.display = "none";
}

// ================================
// INITIAL LOAD
// ================================
async function initialLoad() {
    try {
        showLoading();
        await loadCategories();

        const res = await fetch("https://dummyjson.com/products?limit=200");
        const data = await res.json();
        allProducts = data.products;
        currentProducts = [...allProducts];
        currentPage = 1;
        renderProductsPage();
        renderCart();
    } catch (err) {
        console.error(err);
    } finally {
        hideLoading();
    }
}

// ================================
// EVENT DELEGATION FOR GRID
// ================================
productGrid.addEventListener("click", async (e) => {
    const id = e.target.dataset.id;
    if (!id) return;

    if (
        e.target.classList.contains("view-btn") ||
        e.target.classList.contains("product-thumb") ||
        e.target.classList.contains("product-title")
    ) {
        openProduct(id);
    }

    if (e.target.classList.contains("add-btn")) {
        try {
            showLoading();
            const res = await fetch(`https://dummyjson.com/products/${id}`);
            const product = await res.json();
            addToCart(product);
        } catch (err) {
            console.error(err);
        } finally {
            hideLoading();
        }
    }
});

// SEARCH DEBOUNCE
function debounce(fn, delay = 500) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
}
searchInput.addEventListener("input", debounce(handleSearch));
closeModalBtn.onclick = () => modal.style.display = "none";
initialLoad();

// ================================
// UTILITIES
// ================================
function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
    console.log("Cart updated:", cart);
}

function formatPrice(num) {
    return num.toFixed(2);
}

// ================================
// RENDER PRODUCTS
// ================================
function renderProducts(products) {
    productGrid.innerHTML = "";
    products.forEach((p) => {
        productGrid.innerHTML += `
        <div class="product-card" data-id="${p.id}">
            <img class="product-thumb" src="${p.thumbnail}" alt="${p.title}" data-id="${p.id}">
            <h3 class="product-title" data-id="${p.id}">${p.title}</h3>
            <p class="price">$${p.price}</p>
            <p class="rating">⭐ ${p.rating}</p>
            <p class="category">${p.category}</p>
            <button class="view-btn" data-id="${p.id}">View</button>
            <button class="add-btn" data-id="${p.id}">Add To Cart</button>
        </div>`;
    });
}

// ================================
// CATEGORIES
// ================================
async function loadCategories() {
    try {
        showLoading();

        const resProducts = await fetch("https://dummyjson.com/products?limit=200");
        const dataProducts = await resProducts.json();
        allProducts = dataProducts.products;

        categoryCount = {};
        allProducts.forEach((p) => {
            categoryCount[p.category] = (categoryCount[p.category] || 0) + 1;
        });

        const resCat = await fetch("https://dummyjson.com/products/categories");
        const categories = await resCat.json();

        categoryDropdown.innerHTML = `<option value="all">All Products (${allProducts.length})</option>`;

        categories.forEach((cat) => {
            const slug = typeof cat === "string" ? cat : cat.slug;
            const option = document.createElement("option");
            option.value = slug;
            option.textContent = `${slug} (${categoryCount[slug] || 0})`;
            categoryDropdown.appendChild(option);
        });
    } catch (err) {
        console.error(err);
    } finally {
        hideLoading();
    }
}

// ================================
// HIGHLIGHT ACTIVE CATEGORY
// ================================
function highlightActiveCategory(value) {
    [...categoryDropdown.options].forEach((opt) => opt.classList.remove("active-category"));
    const active = [...categoryDropdown.options].find((opt) => opt.value === value);
    if (active) active.classList.add("active-category");
}

// ================================
// SEARCH
// ================================
function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlight(text, keyword) {
    const safe = escapeRegex(keyword);
    const regex = new RegExp(`(${safe})`, "gi");
    return text.replace(regex, "<mark>$1</mark>");
}

async function handleSearch() {
    const keyword = searchInput.value.trim();
    if (!keyword) {
        currentPage = 1;
        renderProductsPage();
        return;
    }

    try {
        showLoading();
        const res = await fetch(
            `https://dummyjson.com/products/search?q=${encodeURIComponent(keyword)}`
        );
        const data = await res.json();
        if (!data.products.length) {
            productGrid.innerHTML = "<p style='color:red;'>No products found</p>";
            paginationEl.innerHTML = "";
            return;
        }
        currentProducts = data.products;
        currentPage = 1;
        renderProductsPageWithHighlight(keyword);
    } catch (err) {
        console.error(err);
    } finally {
        hideLoading();
    }
}

function renderProductsWithHighlight(products, keyword) {
    productGrid.innerHTML = "";
    products.forEach((p) => {
        productGrid.innerHTML += `
        <div class="product-card" data-id="${p.id}">
            <img class="product-thumb" src="${p.thumbnail}" alt="${p.title}" data-id="${p.id}">
            <h3 class="product-title" data-id="${p.id}">${highlight(p.title, keyword)}</h3>
            <p class="price">$${p.price}</p>
            <p class="rating">⭐ ${p.rating}</p>
            <p class="category">${p.category}</p>
            <button class="view-btn" data-id="${p.id}">View</button>
            <button class="add-btn" data-id="${p.id}">Add To Cart</button>
        </div>`;
    });
}

// ================================
// PAGINATION
// ================================
function renderProductsPage() {
    const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
    const end = start + PRODUCTS_PER_PAGE;
    const pageProducts = currentProducts.slice(start, end);
    renderProducts(pageProducts);
    renderPagination(currentProducts.length);
}

function renderProductsPageWithHighlight(keyword) {
    const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
    const end = start + PRODUCTS_PER_PAGE;
    const pageProducts = currentProducts.slice(start, end);
    renderProductsWithHighlight(pageProducts, keyword);
    renderPagination(currentProducts.length);
}

function renderPagination(totalProducts) {
    const totalPages = Math.ceil(totalProducts / PRODUCTS_PER_PAGE);
    paginationEl.innerHTML = "";

    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement("button");
        btn.textContent = i;
        btn.classList.add("page-btn");
        if (i === currentPage) btn.classList.add("active");
        btn.onclick = () => {
            currentPage = i;
            if (searchInput.value.trim())
                renderProductsPageWithHighlight(searchInput.value.trim());
            else renderProductsPage();
        };
        paginationEl.appendChild(btn);
    }
}

// ================================
// CATEGORY CHANGE
// ================================
categoryDropdown.addEventListener("change", async (e) => {
    const selected = e.target.value;
    highlightActiveCategory(selected);

    if (selected === "all") {
        currentProducts = allProducts;
        currentPage = 1;
        renderProductsPage();
        return;
    }

    try {
        showLoading();
        const res = await fetch(`https://dummyjson.com/products/category/${selected}`);
        const data = await res.json();
        currentProducts = data.products;
        currentPage = 1;
        renderProductsPage();
    } catch (err) {
        console.error(err);
    } finally {
        hideLoading();
    }
});

// ================================
// SORTING
// ================================
sortDropdown.addEventListener("change", () => {
    if (!currentProducts.length) return;
    let sorted = [...currentProducts];
    switch (sortDropdown.value) {
        case "price-asc":
            sorted.sort((a, b) => a.price - b.price);
            break;
        case "price-desc":
            sorted.sort((a, b) => b.price - a.price);
            break;
        case "rating-desc":
            sorted.sort((a, b) => b.rating - a.rating);
            break;
        case "rating-asc":
            sorted.sort((a, b) => a.rating - b.rating);
            break;
    }
    currentProducts = sorted;
    currentPage = 1;
    if (searchInput.value.trim()) renderProductsPageWithHighlight(searchInput.value.trim());
    else renderProductsPage();
});

// ================================
// PRODUCT MODAL
// ================================
async function openProduct(id) {
    if (!id) return;

    modal.style.display = "flex";

    try {
        showLoading();
        const res = await fetch(`https://dummyjson.com/products/${id}`);
        const product = await res.json();

        document.getElementById("pTitle").textContent = product.title;
        document.getElementById("pDesc").textContent = product.description;
        document.getElementById("pPrice").textContent = product.price;
        document.getElementById("pCat").textContent = product.category;
        document.getElementById("pDiscount").textContent = product.discountPercentage;
        document.getElementById("pStock").textContent = product.stock;

        const stars =
            "★".repeat(Math.round(product.rating)) +
            "☆".repeat(5 - Math.round(product.rating));
        document.getElementById("pRating").textContent = stars;

        document.getElementById("mainImg").src = product.images[0];
        const carousel = document.getElementById("carousel");
        carousel.innerHTML = "";
        product.images.forEach((img, i) => {
            const thumb = document.createElement("img");
            thumb.src = img;
            if (i === 0) thumb.classList.add("active");
            thumb.onclick = () => {
                document.getElementById("mainImg").src = img;
                document.querySelectorAll("#carousel img").forEach((x) =>
                    x.classList.remove("active")
                );
                thumb.classList.add("active");
            };
            carousel.appendChild(thumb);
        });

        addCartBtn.onclick = () => addToCart(product);
        loadRelated(product.category, product.id);

        // Prevent modal clicks from triggering productGrid events
        modal.addEventListener("click", (e) => {
            e.stopPropagation();
        });
    } catch (err) {
        console.error(err);
    } finally {
        hideLoading();
    }
}

function loadRelated(category, currentId) {
    try {
        showLoading();
        fetch(`https://dummyjson.com/products/category/${category}`)
            .then((res) => res.json())
            .then((data) => {
                const relatedBox = document.getElementById("related");
                relatedBox.innerHTML = "";
                data.products
                    .filter((p) => p.id !== currentId)
                    .slice(0, 4)
                    .forEach((p) => {
                        const div = document.createElement("div");
                        div.innerHTML = `<img src="${p.thumbnail}"><p>${p.title}</p>`;
                        div.style.cursor = "pointer";
                        div.onclick = () => openProduct(p.id);
                        relatedBox.appendChild(div);
                    });
            })
            .finally(() => hideLoading());
    } catch (err) {
        console.error(err);
        hideLoading();
    }
}

// ================================
// CART SYSTEM
// ================================
function renderCart() {
    cartItemsEl.innerHTML = "";
    let subtotal = 0,
        discount = 0;
    cart.forEach((item) => {
        subtotal += item.price * item.qty;
        discount += (item.price * item.qty * item.discount) / 100;

        const div = document.createElement("div");
        div.classList.add("cart-item");
        div.innerHTML = `
            <img src="${item.thumbnail}">
            <div>
                <p>${item.title}</p>
                <p>$${item.price} x ${item.qty}</p>
            </div>
            <div>
                <button class="inc-btn" data-id="${item.id}">+</button>
                <button class="dec-btn" data-id="${item.id}">-</button>
                <button class="remove-btn" data-id="${item.id}">x</button>
            </div>`;
        cartItemsEl.appendChild(div);
    });

    cartSubtotalEl.textContent = formatPrice(subtotal);
    cartDiscountEl.textContent = formatPrice(discount);
    cartTotalEl.textContent = formatPrice(subtotal - discount);
    cartCountEl.textContent = cart.reduce((a, b) => a + b.qty, 0);
}

// CART ACTIONS
function addToCart(product) {
    const existing = cart.find((p) => p.id === product.id);
    if (existing) existing.qty++;
    else
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            discount: product.discountPercentage,
            thumbnail: product.thumbnail,
            qty: 1,
        });
    saveCart();
}

cartItemsEl.addEventListener("click", (e) => {
    const id = parseInt(e.target.dataset.id);
    if (e.target.classList.contains("remove-btn")) {
        cart = cart.filter((p) => p.id !== id);
    } else if (e.target.classList.contains("inc-btn")) {
        const item = cart.find((p) => p.id === id);
        if (item) item.qty++;
    } else if (e.target.classList.contains("dec-btn")) {
        const item = cart.find((p) => p.id === id);
        if (item && item.qty > 1) item.qty--;
    }
    saveCart();
});

// EMPTY CART
emptyCartBtn.addEventListener("click", () => {
    cart = [];
    saveCart();
});

// CART PANEL
openCartBtn.addEventListener("click", () => cartPanel.classList.add("active"));
closeCartBtn.addEventListener("click", () => cartPanel.classList.remove("active"));

