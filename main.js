var swiper = new Swiper(".mySwiper", {
  loop: true,
  navigation: {
    nextEl: "#next",
    prevEl: "#prev",
  },
});

const cartIcon = document.querySelector('.cart-icon');
const cartTab = document.querySelector('.cart-tab');
const closeBtn = document.querySelector('.close-btn');
const cardList = document.querySelector('.card-list');
const cartList = document.querySelector('.cart-list');
const cartTotal = document.querySelector('.cart-total');
const cartValue = document.querySelector('.cart-value');
const hamburger = document.querySelector('.hamburger');
const mobileMenu = document.querySelector('.mobile-menu');
const bars = document.querySelector('.fa-bars');
const paymentModal = document.getElementById('payment-modal');
const closeModal = document.querySelector('.close-modal');
const payBtn = document.getElementById('pay-btn');
const checkoutBtn = document.querySelector('.btn-container .btn:last-child'); // Check out button
const promoInput = document.getElementById('promo-code');
const applyPromoBtn = document.getElementById('apply-promo');
const promoMessage = document.getElementById('promo-message');

cartIcon.addEventListener('click', () => cartTab.classList.add('cart-tab-active'));
closeBtn.addEventListener('click', () => cartTab.classList.remove('cart-tab-active'));
hamburger.addEventListener('click', () => mobileMenu.classList.toggle('mobile-menu-active'));
hamburger.addEventListener('click', () => bars.classList.toggle('fa-xmark'));

const trackBtn = document.getElementById('track-btn');
const orderIdInput = document.getElementById('order-id');
const viewAllBtn = document.getElementById('view-all-btn');
const cardListContainer = document.getElementById('menu-card-list');
const openStatus = document.getElementById('open-status');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history');
const supportChat = document.getElementById('support-chat');
const chatToggle = document.getElementById('chat-toggle');
const chatPanel = document.getElementById('chat-panel');
const chatClose = document.getElementById('chat-close');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const deliveryStages = ['Order placed', 'Preparing', 'Out for delivery', 'Delivered'];
let deliveryTimer = null;

const supportReplies = [
  'Hello! How can I assist you today?',
  'We can help with order status, menu questions, or delivery details.',
  'Please share your order ID or the issue you are facing.',
  'Thank you! One of our team members will get back to you shortly.'
];

const appendChatMessage = (text, fromSupport = false) => {
  if (!chatMessages) return;
  const message = document.createElement('div');
  message.classList.add('message', fromSupport ? 'support-message' : 'user-message');
  message.textContent = text;
  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
};

const sendChatMessage = () => {
  if (!chatInput || !chatMessages) return;
  const text = chatInput.value.trim();
  if (!text) return;
  appendChatMessage(text, false);
  chatInput.value = '';
  setTimeout(() => {
    const reply = supportReplies[Math.floor(Math.random() * supportReplies.length)];
    appendChatMessage(reply, true);
  }, 800);
};

if (chatToggle && supportChat) {
  chatToggle.addEventListener('click', () => supportChat.classList.toggle('open'));
}
if (chatClose && supportChat) {
  chatClose.addEventListener('click', () => supportChat.classList.remove('open'));
}
if (chatSend) {
  chatSend.addEventListener('click', sendChatMessage);
}
if (chatInput) {
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      sendChatMessage();
    }
  });
}

const updateOpenStatus = () => {
  if (!openStatus) return;
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const currentTotalMinutes = hours * 60 + minutes;
  const openMinutes = 10 * 60;
  const closeMinutes = 23 * 60;
  const isOpen = currentTotalMinutes >= openMinutes && currentTotalMinutes < closeMinutes;
  openStatus.innerHTML = `Status: <strong style="color: ${isOpen ? 'green' : 'red'};">${isOpen ? 'Open Now' : 'Closed'}</strong>`;
};

const getOrderHistory = () => {
  const history = localStorage.getItem('orderHistory');
  return history ? JSON.parse(history) : [];
};

const saveOrderHistory = (history) => {
  localStorage.setItem('orderHistory', JSON.stringify(history));
};

const displayOrderHistory = () => {
  if (!historyList) return;
  const history = getOrderHistory();
  historyList.innerHTML = '';
  if (clearHistoryBtn) {
    clearHistoryBtn.style.display = history.length ? 'inline-block' : 'none';
  }

  if (!history.length) {
    historyList.innerHTML = '<div class="history-empty">No previous orders yet. Place an order to see it here.</div>';
    return;
  }

  history.forEach(order => {
    const statusIndex = order.statusIndex ?? 0;
    const progressSteps = deliveryStages.map((stage, idx) => `
      <div class="progress-step ${idx <= statusIndex ? 'active' : ''}">
        <span class="step-dot"></span>
        <span>${stage}</span>
      </div>
    `).join('');

    const card = document.createElement('div');
    card.classList.add('history-card');
    card.innerHTML = `
      <h4>Order on ${order.date}</h4>
      <p><strong>Payment:</strong> ${order.paymentMethod.toUpperCase()}</p>
      <div class="delivery-progress">${progressSteps}</div>
      <p><strong>Items:</strong></p>
      <ul>${order.items.map(item => `<li>${item.quantity} x ${item.name} - ${item.total}</li>`).join('')}</ul>
      <p class="history-total">Total: ${order.total}</p>
    `;
    historyList.appendChild(card);
  });
  startDeliveryAnimation();
};

const saveOrder = (order) => {
  order.statusIndex = 0;
  const history = getOrderHistory();
  history.unshift(order);
  if (history.length > 10) history.pop();
  saveOrderHistory(history);
  displayOrderHistory();
};

const advanceOrderProgress = () => {
  const history = getOrderHistory();
  if (!history.length) return;
  const latest = history[0];
  if (latest.statusIndex >= deliveryStages.length - 1) return;
  latest.statusIndex += 1;
  saveOrderHistory(history);
  displayOrderHistory();
};

const startDeliveryAnimation = () => {
  clearTimeout(deliveryTimer);
  const history = getOrderHistory();
  if (!history.length) return;
  const latest = history[0];
  if (latest.statusIndex >= deliveryStages.length - 1) return;
  deliveryTimer = setTimeout(() => {
    advanceOrderProgress();
  }, 8000);
};

const clearOrderHistory = () => {
  localStorage.removeItem('orderHistory');
  displayOrderHistory();
};

if (clearHistoryBtn) {
  clearHistoryBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear your order history?')) {
      clearOrderHistory();
      alert('Order history cleared.');
    }
  });
}

updateOpenStatus();
setInterval(updateOpenStatus, 60000);

if (trackBtn) {
  trackBtn.addEventListener('click', (event) => {
    event.preventDefault();
    const orderId = orderIdInput.value.trim();
    const query = orderId ?
      `https://www.google.com/maps/search/?api=1&query=Delivery+location+for+order+${encodeURIComponent(orderId)}` :
      'https://www.google.com/maps/search/?api=1&query=123+Foodie+Street+Delicious+City+DC+12345';
    window.open(query, '_blank');
  });
}

if (viewAllBtn && cardListContainer) {
  viewAllBtn.addEventListener('click', (event) => {
    event.preventDefault();
    const isOpen = cardListContainer.classList.toggle('open');
    viewAllBtn.textContent = isOpen ? 'Hide full menu' : 'View all menu items';
    cardListContainer.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

document.querySelectorAll('.view-menu-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    const restaurant = e.target.closest('.restaurant-card').dataset.restaurant;
    currentRestaurant = restaurant;
    document.getElementById('menu-title').textContent = `${restaurant} Menu`;
    document.getElementById('menu-subtitle').textContent = 'Delicious Dishes';
    document.getElementById('back-to-all').style.display = 'inline-block';
    showCards(restaurant);
  });
});

document.getElementById('back-to-all').addEventListener('click', () => {
  currentRestaurant = null;
  document.getElementById('menu-title').textContent = 'Our Menu';
  document.getElementById('menu-subtitle').textContent = 'The Most Popular';
  document.getElementById('back-to-all').style.display = 'none';
  showCards();
});

// Payment Modal Events
checkoutBtn.addEventListener('click', (e) => {
  e.preventDefault();
  if (cartproduct.length === 0) {
    alert('Your cart is empty!');
    return;
  }
  paymentModal.classList.add('active');
});

closeModal.addEventListener('click', () => {
  paymentModal.classList.remove('active');
});

document.querySelectorAll('input[name="payment"]').forEach(radio => {
  radio.addEventListener('change', (e) => {
    document.getElementById('upi-details').style.display = e.target.value === 'upi' ? 'block' : 'none';
    document.getElementById('card-details').style.display = e.target.value === 'card' ? 'block' : 'none';
  });
});

payBtn.addEventListener('click', () => {
  const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
  let valid = true;
  if (paymentMethod === 'upi') {
    const upiId = document.getElementById('upi-id').value.trim();
    if (!upiId) {
      alert('Please enter UPI ID');
      valid = false;
    }
  } else if (paymentMethod === 'card') {
    const cardNumber = document.getElementById('card-number').value.trim();
    const expiry = document.getElementById('expiry').value.trim();
    const cvv = document.getElementById('cvv').value.trim();
    if (!cardNumber || !expiry || !cvv) {
      alert('Please fill all card details');
      valid = false;
    }
  }
  if (valid) {
    const orderItems = Array.from(cartList.querySelectorAll('.item')).map(item => ({
      name: item.querySelector('.detail h4').textContent,
      quantity: parseInt(item.querySelector('.quantity-value').textContent),
      total: item.querySelector('.item-total').textContent,
    }));
    const order = {
      date: new Date().toLocaleString(),
      paymentMethod,
      items: orderItems,
      total: cartTotal.textContent,
    };
    saveOrder(order);
    alert('Payment successful! Your order will be delivered soon.');
    // Clear cart
    cartproduct = [];
    cartList.innerHTML = '';
    discount = 0;
    freeDelivery = false;
    promoInput.value = '';
    promoMessage.textContent = '';
    updateTotals();
    paymentModal.classList.remove('active');
    cartTab.classList.remove('cart-tab-active');
  }
});

applyPromoBtn.addEventListener('click', (e) => {
  e.preventDefault();
  const code = promoInput.value.trim().toUpperCase();
  if (!code) {
    alert('Enter a promo code first');
    return;
  }
  if (code === 'FOOD50') {
    discount = 0.5;
    freeDelivery = false;
    updateTotals();
    alert('FOOD50 applied: 50% off your order!');
  } else if (code === 'FREEDEL') {
    discount = 0;
    freeDelivery = true;
    updateTotals();
    alert('FREEDEL applied: Free delivery!');
  } else {
    discount = 0;
    freeDelivery = false;
    updateTotals();
    alert('Invalid promo code. Try FOOD50 or FREEDEL.');
  }
});

const reservationForm = document.getElementById('reservation-form');
const reservationMessage = document.getElementById('reservation-message');

reservationForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('res-name').value.trim();
  const phone = document.getElementById('res-phone').value.trim();
  const email = document.getElementById('res-email').value.trim();
  const date = document.getElementById('res-date').value;
  const time = document.getElementById('res-time').value;
  const guests = document.getElementById('res-guests').value;
  const notes = document.getElementById('res-notes').value.trim();

  if (!name || !phone || !email || !date || !time || !guests) {
    reservationMessage.textContent = 'Please fill in all required fields.';
    return;
  }

  reservationMessage.textContent = `Thank you, ${name}! Your table for ${guests} is reserved on ${date} at ${time}. We will confirm by phone or email.`;
  reservationForm.reset();
});

let productList = [];

let cartproduct = [];
let discount = 0;
let freeDelivery = false;

let currentRestaurant = null;


const updateTotals = () => {

  let subtotal = 0;
  let totalQuantity = 0;
  document.querySelectorAll('.item').forEach(item => {
    const quantity = parseInt(item.querySelector('.quantity-value').textContent);
    const price = parseFloat(item.querySelector('.item-total').textContent.replace('$', ''));
    subtotal += price;
    totalQuantity += quantity;
  });

  let discountedTotal = subtotal;
  if (discount > 0) {
    discountedTotal = subtotal * (1 - discount);
  }

  cartTotal.textContent = `$${discountedTotal.toFixed(2)}`;
  cartValue.textContent = totalQuantity;

  if (discount > 0) {
    promoMessage.textContent = `Promo applied: ${Math.round(discount * 100)}% off`;
  } else if (freeDelivery && subtotal > 0) {
    promoMessage.textContent = 'Promo applied: Free delivery';
  } else {
    promoMessage.textContent = '';
  }

}
const showCards = (restaurant = null) => {
  cardList.innerHTML = ''; // Clear existing cards
  const filteredProducts = restaurant ? productList.filter(product => product.restaurant === restaurant) : productList;

  filteredProducts.forEach(product => {

    const orderCard = document.createElement('div');
    orderCard.classList.add('order-card');

    orderCard.innerHTML = `
            <div class="card-image">
            <img src="${product.image}">
            </div>
            <h4>${product.name}</h4>
            <h4 class="price">${product.price}</h4>
            <a href="#" class="btn card-btn">Add to Cart</a>`;

    cardList.appendChild(orderCard);

    const cardBtn = orderCard.querySelector('.card-btn');
    cardBtn.addEventListener('click', (e) => {
      e.preventDefault();

      addToCart(product);

    });

  });
};

const addToCart = (product) => {

  const existingProduct = cartproduct.find(item => item.id === product.id);
  if (existingProduct) {

    alert('Item already in your cart!');
    return;
  }

  cartproduct.push(product);

  let quantity = 1;
  let price = parseFloat(product.price.replace('$', ''));

  const cartItem = document.createElement('div');
  cartItem.classList.add('item');

  cartItem.innerHTML = `
                <div class="item-image">
                                <img src="${product.image}">
                            </div>
                            <div class="detail">
                                <h4>${product.name}</h4>
                                <h4 class="item-total">${product.price}</h4>
                            </div>
                            <div class="flex">
                                <a href="#" class="quantity-btn minus">
                                    <i class="fa-solid fa-minus"></i>
                                </a>
                                <h4 class="quantity-value">${quantity}</h4>
                                <a href="#" class="quantity-btn plus">
                                    <i class="fa-solid fa-plus"></i>
                                </a>
                            </div>`;
  cartList.appendChild(cartItem);

  const plusBtn = cartItem.querySelector('.plus');
  const quantityValue = cartItem.querySelector('.quantity-value');
  const itemTotal = cartItem.querySelector('.item-total');
  const minusBtn = cartItem.querySelector('.minus');
  updateTotals();

  plusBtn.addEventListener('click', (e) => {
    e.preventDefault();

    quantity++;
    quantityValue.textContent = quantity;
    itemTotal.textContent = `$${(price * quantity).toFixed(2)}`;
    updateTotals();

  });

  minusBtn.addEventListener('click', (e) => {
    e.preventDefault();

    if (quantity > 1) {
      quantity--;
      quantityValue.textContent = quantity;
      itemTotal.textContent = `$${(price * quantity).toFixed(2)}`;
      updateTotals();
    }
    else {
      cartItem.classList.add('slide-out')
      setTimeout(() => {
        cartItem.remove();
        cartproduct = cartproduct.filter(item => item.id !== product.id);
        updateTotals();
      }, 300)
    }

  });


}

const initApp = () => {

  fetch('products.json').then
    (Response => Response.json()).then
    (data => {

      productList = data;

      showCards();
      displayOrderHistory();
    })
}

initApp();