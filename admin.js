// ---------- Local product list ----------
let products = [];
const productTableBody = document.querySelector("#productTable tbody");

// ---------------- FETCH ALL PRODUCTS ON PAGE LOAD ----------------
window.addEventListener("DOMContentLoaded", () => {
    fetch("https://dummyjson.com/products?limit=100")
        .then(res => res.json())
        .then(data => {
            products = data.products;
            renderProductTable();
            console.log("Products loaded:", products);
        });
});

// ---------------- ADD PRODUCT ----------------
document.getElementById("addForm").addEventListener("submit", e => {
    e.preventDefault();
    const title = document.getElementById("addTitle").value;
    const price = Number(document.getElementById("addPrice").value);

    fetch('https://dummyjson.com/products/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, price })
    })
    .then(res => res.json())
    .then(data => {
        products.push(data); // add new product to local array
        renderProductTable(); // refresh table
        console.log("Product added:", data); // <-- console log
        e.target.reset();
    });
});

// ---------------- UPDATE PRODUCT ----------------
document.getElementById("updateForm").addEventListener("submit", e => {
    e.preventDefault();
    const id = Number(document.getElementById("updateId").value);
    const title = document.getElementById("updateTitle").value;
    const price = Number(document.getElementById("updatePrice").value);

    fetch(`https://dummyjson.com/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, price })
    })
    .then(res => res.json())
    .then(updatedProduct => {
        const index = products.findIndex(p => p.id === updatedProduct.id);
        if (index !== -1) {
            products[index] = updatedProduct;
            renderProductTable();
        }
        console.log("Product updated:", updatedProduct); // <-- console log
        e.target.reset();
    });
});

// ---------------- DELETE PRODUCT ----------------
function deleteProduct(id) {
    fetch(`https://dummyjson.com/products/${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(result => {
            products = products.filter(p => p.id !== id);
            renderProductTable();
            console.log("Product deleted:", result); // <-- console log
        });
}

// ---------------- EDIT PRODUCT ----------------
function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (product) {
        document.getElementById("updateId").value = product.id;
        document.getElementById("updateTitle").value = product.title;
        document.getElementById("updatePrice").value = product.price;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        console.log("Editing product:", product); // <-- console log
    }
}

// ---------------- RENDER PRODUCT TABLE ----------------
function renderProductTable() {
    productTableBody.innerHTML = "";
    products.forEach(product => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${product.id}</td>
            <td>${product.title}</td>
            <td>${product.price}</td>
            <td><button onclick="editProduct(${product.id})" class="editBtn">✏️ Edit</button></td>
            <td><button onclick="deleteProduct(${product.id})" class="deleteBtn">🗑️ Delete</button></td>
        `;
        productTableBody.appendChild(tr);
    });
}
