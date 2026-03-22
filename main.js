document.addEventListener('DOMContentLoaded', () => {
    // Header Scroll Effect
    const header = document.getElementById('main-header');
    const backToTop = document.getElementById('back-to-top');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        if (window.scrollY > 500) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    });

    // Reveal on Scroll Animation
    const reveals = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15
    });

    reveals.forEach(reveal => {
        revealObserver.observe(reveal);
    });

    // Simple Form Submission (Mock)
    const orderForm = document.getElementById('order-form');
    if (orderForm) {
        orderForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = orderForm.querySelector('.submit-btn');
            const originalText = btn.textContent;
            
            btn.textContent = 'Sending...';
            btn.disabled = true;

            setTimeout(() => {
                alert('Thank you for your inquiry! Our pastry chefs will contact you shortly.');
                btn.textContent = originalText;
                btn.disabled = false;
                orderForm.reset();
            }, 1500);
        });
    }

    // Shopping Cart Logic
    let cart = JSON.parse(localStorage.getItem('cakeCart')) || [];
    const cartBadge = document.getElementById('cart-badge');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartItemsContainer = document.getElementById('cart-items');
    const totalPriceEl = document.getElementById('cart-total-price');

    // Payment Method Toggle
    const paymentMethodSelect = document.getElementById('payment-method-select');
    const waCheckoutBtn = document.getElementById('wa-checkout');
    const cardCheckoutBtn = document.getElementById('card-checkout');

    if (paymentMethodSelect) {
        paymentMethodSelect.addEventListener('change', () => {
            if (paymentMethodSelect.value === 'card') {
                waCheckoutBtn.style.display = 'none';
                cardCheckoutBtn.style.display = 'block';
            } else {
                waCheckoutBtn.style.display = 'block';
                cardCheckoutBtn.style.display = 'none';
            }
        });
    }

    function updateCartUI() {
        cartBadge.textContent = cart.reduce((total, item) => total + item.quantity, 0);
        
        const deliveryMethod = document.getElementById('delivery-method');
        const deliveryFee = parseInt(deliveryMethod.value) || 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-msg">Your cart is empty.</p>';
            totalPriceEl.textContent = 'Rs. 0';
        } else {
            cartItemsContainer.innerHTML = cart.map(item => `
                <div class="cart-item">
                    <img src="${item.img}" class="cart-item-img">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <span>Rs. ${item.price.toLocaleString()} x ${item.quantity}</span>
                    </div>
                    <button class="remove-item" data-id="${item.id}">&times;</button>
                </div>
            `).join('');
            
            const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const total = subtotal + deliveryFee;
            totalPriceEl.textContent = `Rs. ${total.toLocaleString()}`;
        }
        
        localStorage.setItem('cakeCart', JSON.stringify(cart));
    }

    // Update cart when delivery method changes
    const deliveryMethodSelect = document.getElementById('delivery-method');
    if (deliveryMethodSelect) {
        deliveryMethodSelect.addEventListener('change', updateCartUI);
    }

    // Payment Modals
    const cardModal = document.getElementById('card-modal');
    const receiptModal = document.getElementById('receipt-modal');
    const cardForm = document.getElementById('card-form');
    const processingSection = document.getElementById('payment-processing');

    const generateReceipt = () => {
        if (cart.length === 0) return;

        const receiptItems = document.getElementById('receipt-items');
        const deliveryMethod = document.getElementById('delivery-method');
        const deliveryFee = parseInt(deliveryMethod.value) || 0;
        
        // Capture data BEFORE clearing cart
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const receiptHtml = cart.map(item => `
            <div style="display: flex; justify-content: space-between; margin-bottom: 0.8rem; font-size: 0.95rem;">
                <span>${item.name} x ${item.quantity}</span>
                <span>Rs. ${(item.price * item.quantity).toLocaleString()}</span>
            </div>
        `).join('');

        receiptItems.innerHTML = receiptHtml;

        const orderId = `#CE-${Math.floor(10000 + Math.random() * 90000)}`;
        document.getElementById('receipt-date').textContent = new Date().toLocaleDateString('en-GB');
        document.getElementById('receipt-id').textContent = orderId;
        document.getElementById('receipt-delivery').textContent = `Rs. ${deliveryFee.toLocaleString()}`;
        document.getElementById('receipt-total').textContent = `Rs. ${(subtotal + deliveryFee).toLocaleString()}`;
        
        receiptModal.classList.add('open');
        
        // Setup PDF Download
        const downloadBtn = document.getElementById('download-receipt-btn');
        if (downloadBtn) {
            downloadBtn.onclick = () => {
                const element = document.querySelector('#receipt-modal .modal-content');
                const safeId = orderId.replace('#', '');
                const opt = {
                    margin:       [15, 15],
                    filename:     `CakeElegance_Order_${safeId}.pdf`,
                    image:        { type: 'jpeg', quality: 1 },
                    html2canvas:  { scale: 3, useCORS: true },
                    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
                };
                html2pdf().set(opt).from(element).save();
            };
        }

        // Clear cart AFTER building receipt
        cart = [];
        localStorage.setItem('cakeCart', JSON.stringify(cart));
        updateCartUI();
    };

    if (cardCheckoutBtn) {
        cardCheckoutBtn.addEventListener('click', () => cardModal.classList.add('open'));
    }

    cardForm.addEventListener('submit', (e) => {
        e.preventDefault();
        cardForm.style.display = 'none';
        processingSection.style.display = 'block';
        
        setTimeout(() => {
            cardModal.classList.remove('open');
            generateReceipt();
            // Reset for next time
            cardForm.style.display = 'block';
            processingSection.style.display = 'none';
        }, 2500);
    });

    document.getElementById('close-card-modal').addEventListener('click', () => cardModal.classList.remove('open'));
    document.getElementById('close-receipt').addEventListener('click', () => receiptModal.classList.remove('open'));
    document.getElementById('close-cart').addEventListener('click', () => document.getElementById('cart-drawer').classList.remove('open'));

    // Card Real-time Update
    const cardHolderInput = document.getElementById('card-holder-input');
    const cardHolderDisplay = document.getElementById('card-holder-display');
    if (cardHolderInput) {
        cardHolderInput.addEventListener('input', (e) => {
            cardHolderDisplay.textContent = e.target.value.toUpperCase() || 'YOUR NAME';
        });
    }

    // WhatsApp Checkout...
    if (waCheckoutBtn) {
        waCheckoutBtn.addEventListener('click', () => {
            if (cart.length === 0) return;
            
            const deliveryMethodName = deliveryMethodSelect.options[deliveryMethodSelect.selectedIndex].getAttribute('data-name');
            const deliveryFee = parseInt(deliveryMethodSelect.value) || 0;

            let message = "Hello Cakes of Elegance! I'd like to place an order:\n\n";
            cart.forEach(item => {
                message += `- ${item.name} (Rs. ${item.price.toLocaleString()} x ${item.quantity})\n`;
            });
            
            const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            message += `\nSubtotal: Rs. ${subtotal.toLocaleString()}`;
            message += `\nDelivery: ${deliveryMethodName} (Rs. ${deliveryFee.toLocaleString()})`;
            message += `\nGrand Total: Rs. ${(subtotal + deliveryFee).toLocaleString()}`;
            message += "\n\nPreferred Payment: Bank Transfer / COD";
            
            const waUrl = `https://wa.me/94782586422?text=${encodeURIComponent(message)}`;
            window.open(waUrl, '_blank');
            
            // Show receipt even for WhatsApp orders
            generateReceipt();
        });
    }

    // Toggle Cart
    document.getElementById('cart-icon').addEventListener('click', (e) => {
        e.preventDefault();
        cartDrawer.classList.toggle('open');
        cartOverlay.classList.toggle('visible');
    });

    document.getElementById('close-cart').addEventListener('click', () => {
        cartDrawer.classList.remove('open');
        cartOverlay.classList.remove('visible');
    });

    cartOverlay.addEventListener('click', () => {
        cartDrawer.classList.remove('open');
        cartOverlay.classList.remove('visible');
    });

    // Add to Cart
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const itemEl = e.target.closest('.gallery-item');
            const id = itemEl.dataset.id;
            const name = itemEl.dataset.name;
            const price = parseFloat(itemEl.dataset.price);
            const img = itemEl.querySelector('img').src;

            const existingItem = cart.find(item => item.id === id);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ id, name, price, img, quantity: 1 });
            }

            updateCartUI();
            
            // Show feedback
            const originalText = btn.textContent;
            btn.textContent = 'Added!';
            btn.style.background = '#4CAF50';
            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.background = '';
            }, 1000);
        });
    });

    // Remove from Cart
    cartItemsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-item')) {
            const id = e.target.dataset.id;
            cart = cart.filter(item => item.id !== id);
            updateCartUI();
        }
    });

    // Initialize UI
    updateCartUI();

    // Product Modal Logic
    const modal = document.getElementById('product-modal');
    const modalImg = document.getElementById('modal-image');
    const modalName = document.getElementById('modal-name');
    const modalPrice = document.getElementById('modal-price');
    const modalDesc = document.getElementById('modal-desc');
    const closeModal = document.getElementById('close-modal');
    const modalAddToCart = document.getElementById('modal-add-to-cart');
    let currentModalItem = null;

    document.querySelectorAll('.view-item-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const itemEl = e.target.closest('.gallery-item');
            const data = {
                id: itemEl.dataset.id,
                name: itemEl.dataset.name,
                price: parseFloat(itemEl.dataset.price),
                desc: itemEl.dataset.desc,
                img: itemEl.querySelector('img').src
            };

            currentModalItem = data;
            modalName.textContent = data.name;
            modalPrice.textContent = `Rs. ${data.price.toLocaleString()}`;
            modalDesc.textContent = data.desc;
            modalImg.src = data.img;

            modal.classList.add('open');
            document.body.style.overflow = 'hidden';
        });
    });

    closeModal.addEventListener('click', () => {
        modal.classList.remove('open');
        document.body.style.overflow = '';
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('open');
            document.body.style.overflow = '';
        }
    });

    modalAddToCart.addEventListener('click', () => {
        if (currentModalItem) {
            const existingItem = cart.find(item => item.id === currentModalItem.id);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ ...currentModalItem, quantity: 1 });
            }
            updateCartUI();
            
            modalAddToCart.textContent = 'Added!';
            setTimeout(() => {
                modalAddToCart.textContent = 'Add to Cart';
                modal.classList.remove('open');
                document.body.style.overflow = '';
                // Open cart automatically?
                document.getElementById('cart-icon').click();
            }, 500);
        }
    });

    // Gallery Filtering
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            galleryItems.forEach(item => {
                if (filter === 'all' || item.classList.contains(filter)) {
                    item.style.display = 'block';
                    setTimeout(() => item.style.opacity = '1', 10);
                } else {
                    item.style.opacity = '0';
                    setTimeout(() => item.style.display = 'none', 400);
                }
            });
        });
    });

    // FAQ Dropdown Logic
    document.querySelectorAll('.faq-question').forEach(q => {
        q.addEventListener('click', () => {
            const item = q.parentElement;
            item.classList.toggle('active');
        });
    });

    // Booking Submission (Mock)
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Consultation request received! We will check availability and email you.');
            bookingForm.reset();
        });
    }

    // Mobile Menu Logic
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');

    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('open');
            hamburger.classList.toggle('active');
        });
    }

    // Search Logic
    const searchInput = document.getElementById('gallery-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            galleryItems.forEach(item => {
                const name = item.dataset.name.toLowerCase();
                const desc = item.dataset.desc.toLowerCase();
                if (name.includes(query) || desc.includes(query)) {
                    item.style.display = 'block';
                    item.style.opacity = '1';
                } else {
                    item.style.display = 'none';
                    item.style.opacity = '0';
                }
            });
        });
    }

    // Flavor Quiz Logic
    const quizModal = document.getElementById('quiz-modal');
    const startQuizBtn = document.getElementById('start-quiz-btn');
    const closeQuiz = document.getElementById('close-quiz');
    const quizStep1 = document.getElementById('quiz-step-1');
    const quizResult = document.getElementById('quiz-result');
    const recText = document.getElementById('recommendation-text');
    const quizAddToCart = document.getElementById('quiz-add-to-cart');

    if (startQuizBtn) {
        startQuizBtn.addEventListener('click', () => {
            quizModal.classList.add('open');
            quizStep1.style.display = 'block';
            quizResult.style.display = 'none';
        });
    }

    closeQuiz.addEventListener('click', () => quizModal.classList.remove('open'));

    document.querySelectorAll('.quiz-opt').forEach(opt => {
        opt.addEventListener('click', () => {
            quizStep1.style.display = 'none';
            quizResult.style.display = 'block';
            
            if (opt.dataset.score === 'rich') {
                recText.textContent = "Velvet Midnight (Rs. 25,500)";
            } else {
                recText.textContent = "Garden Solace (Rs. 36,000)";
            }
        });
    });

    quizAddToCart.addEventListener('click', () => {
        // Logic to add the recommended item to cart
        const rec = recText.textContent.split(' (')[0];
        const item = { id: Date.now(), name: rec, price: rec.includes('Velvet') ? 25500 : 36000, img: 'assets/hero_cake.png', quantity: 1 };
        cart.push(item);
        updateCartUI();
        quizModal.classList.remove('open');
        document.getElementById('cart-icon').click();
    });

    // Smooth Scroll...
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
});
