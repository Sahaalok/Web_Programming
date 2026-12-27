$(function () {

  // ---------- Product data: 4 categories, 4 items each ----------
  const products = {
    Electronics: [
      { id: "e1", name: "Headphones",  price: 2500,  icon: "🎧" },
      { id: "e2", name: "Smartphone",  price: 25000, icon: "📱" },
      { id: "e3", name: "Laptop",      price: 75000, icon: "💻" },
      { id: "e4", name: "Smart Watch", price: 4500,  icon: "⌚" }
    ],
    Clothing: [
      { id: "c1", name: "T-Shirt", price: 800,  icon: "👕" },
      { id: "c2", name: "Jeans",   price: 2200, icon: "👖" },
      { id: "c3", name: "Jacket",  price: 3500, icon: "🧥" },
      { id: "c4", name: "Shoes",   price: 3000, icon: "👟" }
    ],
    Grocery: [
      { id: "g1", name: "Apples (1 kg)", price: 300, icon: "🍎" },
      { id: "g2", name: "Bread",         price: 90,  icon: "🍞" },
      { id: "g3", name: "Milk (1 L)",    price: 110, icon: "🥛" },
      { id: "g4", name: "Eggs (12 pcs)", price: 220, icon: "🥚" }
    ],
    Books: [
      { id: "b1", name: "Novel",      price: 450, icon: "📕" },
      { id: "b2", name: "Science",    price: 600, icon: "📗" },
      { id: "b3", name: "Dictionary", price: 750, icon: "📘" },
      { id: "b4", name: "Comics",     price: 250, icon: "📙" }
    ]
  };

  // Look up any product by its id
  const allProducts = Object.values(products).flat();
  const findProduct = id => allProducts.find(p => p.id === id);

  const CART_KEY = "myshop_cart";                // localStorage
  const CATEGORY_KEY = "myshop_category";        // sessionStorage

  // ---------- localStorage: the cart ----------
  // Saved as { productId: quantity }, e.g. { "e1": 2, "b3": 1 }
  function loadCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY)) || {};
      const clean = {};
      $.each(saved, function (id, qty) {
        if (findProduct(id) && Number.isInteger(qty) && qty > 0) clean[id] = qty;
      });
      return clean;
    } catch (e) {
      return {};   // ignore damaged data
    }
  }

  let cart = loadCart();

  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderCart();
  }

  // ---------- sessionStorage: the selected category ----------
  function getCategory() {
    const saved = sessionStorage.getItem(CATEGORY_KEY);
    return Object.keys(products).includes(saved) ? saved : "All";
  }

  // ---------- Display ----------
  function renderMenu() {
    const selected = getCategory();
    $("#categoryList").empty();
    $.each(["All", ...Object.keys(products)], function (i, name) {
      const $btn = $("<button>")
        .text(name)
        .attr("data-category", name)
        .toggleClass("active", name === selected);
      $("#categoryList").append($("<li>").append($btn));
    });
  }

  function renderProducts() {
    const selected = getCategory();
    const list = selected === "All" ? allProducts : products[selected];

    $("#categoryTitle").text(selected === "All" ? "All Products" : selected);
    $("#products").empty();

    $.each(list, function (i, p) {
      $("#products").append(`
        <div class="card">
          <div class="icon">${p.icon}</div>
          <h3>${p.name}</h3>
          <p>Rs. ${p.price}</p>
          <button class="add" data-id="${p.id}">Add to Cart</button>
        </div>`);
    });
  }

  function renderCart() {
    let count = 0;
    let total = 0;
    $("#cartItems").empty();

    $.each(cart, function (id, qty) {
      const p = findProduct(id);
      count += qty;
      total += p.price * qty;

      $("#cartItems").append(`
        <div class="cart-item" data-id="${id}">
          <span>${p.icon}</span>
          <div class="info">
            <div>${p.name}</div>
            <small>Rs. ${p.price} × ${qty} = Rs. ${p.price * qty}</small>
          </div>
          <div class="qty">
            <button class="minus" aria-label="Decrease">−</button>
            <span>${qty}</span>
            <button class="plus" aria-label="Increase">+</button>
          </div>
          <button class="remove" aria-label="Remove">🗑️</button>
        </div>`);
    });

    if (count === 0) {
      $("#cartItems").html('<p class="empty">Your cart is empty.</p>');
    }
    $("#cartCount").text(count);
    $("#cartTotal").text(total);
  }

  // ---------- Menu and cart panels ----------
  function closePanels() {
    $("#menu, #cart, #hamburger").removeClass("open");
    $("#hamburger").attr("aria-expanded", "false");
    $("#overlay").hide();
  }

  $("#hamburger").on("click", function () {
    const opening = !$("#menu").hasClass("open");
    closePanels();
    if (opening) {
      $("#menu, #hamburger").addClass("open");
      $("#hamburger").attr("aria-expanded", "true");
      $("#overlay").show();
    }
  });

  $("#cartBtn").on("click", function () {
    closePanels();
    $("#cart").addClass("open");
    $("#overlay").show();
  });

  $("#closeCart, #overlay").on("click", closePanels);

  // ---------- Events ----------
  $("#categoryList").on("click", "button", function () {
    sessionStorage.setItem(CATEGORY_KEY, $(this).data("category"));
    renderMenu();
    renderProducts();
    closePanels();
  });

  $("#products").on("click", ".add", function () {
    const id = $(this).data("id");
    cart[id] = (cart[id] || 0) + 1;
    saveCart();

    const $btn = $(this).text("Added ✓");
    setTimeout(() => $btn.text("Add to Cart"), 700);
  });

  $("#cartItems").on("click", "button", function () {
    const id = $(this).closest(".cart-item").data("id");

    if ($(this).hasClass("plus")) cart[id]++;
    if ($(this).hasClass("minus")) cart[id]--;
    if ($(this).hasClass("remove") || cart[id] <= 0) delete cart[id];

    saveCart();
  });

  $("#clearCart").on("click", function () {
    cart = {};
    saveCart();
  });

  // Keep the cart the same in all open tabs
  $(window).on("storage", function () {
    cart = loadCart();
    renderCart();
  });

  // ---------- Start ----------
  renderMenu();
  renderProducts();
  renderCart();
});
