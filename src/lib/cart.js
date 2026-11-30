const CART_KEY = "jruek-cart";

// Mengambil data keranjang dari localStorage.
export function getCart() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");

    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
}

// Menyimpan data keranjang ke localStorage.
export function saveCart(cart) {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.setItem(CART_KEY, JSON.stringify(cart));

  // Memberi tahu komponen lain bahwa keranjang berubah.
  window.dispatchEvent(new Event("cartUpdated"));
}

// Menambahkan produk ke keranjang.
export function addToCart(product, quantity = 1) {
  const cart = getCart();

  const productId = String(product.id);
  const jumlah = Math.max(1, Number(quantity) || 1);

  const nama = product.nama || product.name || "";
  const harga = Number(product.harga ?? product.price ?? 0);
  const gambar = product.gambar || product.image || "";

  const existingProduct = cart.find(
    (item) => String(item.id) === productId
  );

  let updatedCart;

  if (existingProduct) {
    updatedCart = cart.map((item) =>
      String(item.id) === productId
        ? {
            ...item,
            quantity: Number(item.quantity || 1) + jumlah,
          }
        : item
    );
  } else {
    updatedCart = [
      ...cart,
      {
        id: product.id,
        nama,
        harga,
        gambar,
        quantity: jumlah,
      },
    ];
  }

  saveCart(updatedCart);

  return updatedCart;
}

// Mengubah jumlah produk di keranjang.
export function updateCartQuantity(id, quantity) {
  const jumlah = Math.max(1, Number(quantity) || 1);

  const updatedCart = getCart().map((item) =>
    String(item.id) === String(id)
      ? { ...item, quantity: jumlah }
      : item
  );

  saveCart(updatedCart);

  return updatedCart;
}

// Menghapus produk dari keranjang.
export function removeFromCart(id) {
  const updatedCart = getCart().filter(
    (item) => String(item.id) !== String(id)
  );

  saveCart(updatedCart);

  return updatedCart;
}

// Menghitung total jumlah barang.
export function getCartCount() {
  return getCart().reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );
}

// Menghitung total harga keranjang.
export function getCartTotal() {
  return getCart().reduce(
    (total, item) =>
      total + Number(item.harga || 0) * Number(item.quantity || 0),
    0
  );
}