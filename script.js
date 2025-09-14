const PRODUCTS = [
      { id: 1, name: "Laptop", price: 45000, image: "laptop.jpg" },
      { id: 2, name: "Mobile", price: 35000, image: "mobile.jpg" },
      { id: 3, name: "Headphone", price: 2000, image: "headphone.jpg" },
      { id: 4, name: "Mouse", price: 700, image: "mouse.jpg" },
      { id: 5, name: "Keyboard", price: 3000, image: "keyboard.jpg" },
      { id: 6, name: "Power Bank", price: 1500, image: "power bank.jpg" }
    ];

    const STORAGE_KEY = 'shopping_cart_v1';

    // سبد خرید بارگذاری از localStorage
    let cart = (() => {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
      catch(e){ return []; }
    })();

    
    const productsGrid = document.getElementById('productsGrid');
    const cartList = document.getElementById('cartList');
    const cartTotal = document.getElementById('cartTotal');
    const message = document.getElementById('message');
    const searchInput = document.getElementById('searchInput');
    const cartEmpty = document.getElementById('cartEmpty');

    // فرمت قیمت
    const formatCurrency = num => num.toLocaleString('en-US');

    // ذخیره و بارگذاری
    const saveCart = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    const loadCart = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch(e){ return []; } };

    // نمایش پیام
    const showMessage = (msg, ms = 1400) => {
      message.textContent = msg;
      message.classList.add('show');
      setTimeout(()=> message.classList.remove('show'), ms);
    };
   

    // رندر محصولات
    const renderProducts = (filter = '') => {
      productsGrid.innerHTML = '';
      PRODUCTS
        .filter(p => p.name.includes(filter) || p.name.indexOf(filter) !== -1)
        .map(p => {
          const tpl = document.getElementById('productTemplate');
          const node = tpl.content.cloneNode(true);
          const img = node.querySelector('img');
          img.src = p.image || "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360'><rect width='100%' height='100%' fill='#e9e9ef'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-size='22' fill='#999'>تصویر</text></svg>`);
          img.alt = p.name;
          node.querySelector('.prod-name').textContent = p.name;
          node.querySelector('.price').textContent = formatCurrency(p.price) + ' Afghani';
          const btn = node.querySelector('.add-btn');
          btn.textContent = '  Add to cart';
          btn.addEventListener('click', () => addToCart(p.id));
          return node;
        })
        .forEach(n => productsGrid.appendChild(n));
    };

    // اضافه کردن به سبد در صورت موجودیت
    const addToCart = id => {
      const product = PRODUCTS.find(p => p.id === id);
      if(!product) return;
      const item = cart.find(i => i.id === id);
      if(item) item.quantity += 1; else cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
      saveCart();
      renderCart();
      showMessage(`${product.name}   Added to cart  ✅`);
    };

    // رندر سبد
    const renderCart = () => {
      cartList.innerHTML = '';
      if(cart.length === 0) { cartEmpty.hidden = false; }
      else {
        cartEmpty.hidden = true;
        cart.forEach(item => {
          const tpl = document.getElementById('cartItemTemplate');
          const node = tpl.content.cloneNode(true);
          node.querySelector('img').src = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><rect width='100%' height='100%' fill='#f4f4f8'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-size='10' fill='#bbb'>${item.name}</text></svg>`);
          node.querySelector('.cart-name').textContent = item.name;
          node.querySelector('.cart-price').textContent = formatCurrency(item.price) + ' Afghani';
          node.querySelector('.cart-subtotal').textContent = 'Subtotal:' + formatCurrency(item.price * item.quantity) + ' Afghani';
          const qtyEl = node.querySelector('.cart-qty'); qtyEl.textContent = item.quantity;

          node.querySelector('.inc').addEventListener('click', () => changeQty(item.id, item.quantity + 1));
          node.querySelector('.dec').addEventListener('click', () => changeQty(item.id, item.quantity - 1));
          node.querySelector('.remove').addEventListener('click', () => removeItem(item.id));
          cartList.appendChild(node);
        });
      }

      // محاسبه مجموع با reduce
      const total = cart.reduce((sum, it) => sum + (it.price * it.quantity), 0);
      cartTotal.textContent = formatCurrency(total);
    };

    // تغییر تعداد
    const changeQty = (id, qty) => {
      const idx = cart.findIndex(i => i.id === id);
      if(idx === -1) return;
      if(qty <= 0) cart.splice(idx,1); else cart[idx].quantity = qty;
      saveCart(); renderCart();
    };

    // حذف آیتم
    const removeItem = id => { cart = cart.filter(i => i.id !== id); saveCart(); renderCart(); };

    // پاک کردن کامل سبد
    const clearCart = () => {
      if(!confirm(' Are you sure you want to empty the cart?')) return;
      cart = []; saveCart(); renderCart();
    };

     searchInput.addEventListener('input', e => renderProducts(e.target.value.trim()));
    document.getElementById('clearCartBtn').addEventListener('click', clearCart);
    document.getElementById('checkoutBtn').addEventListener('click', () => showMessage(' ✅Checkout successful. Thank you for your purchase!'));

    // رندر اولیه
    renderProducts(); renderCart();