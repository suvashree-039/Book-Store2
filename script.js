document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const bookForm = document.getElementById('book-form');
    const bookList = document.getElementById('book-list');
    const searchInput = document.getElementById('search');
    const noBooksMessage = document.getElementById('no-books');
    const nav = document.querySelector('.nav');
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const themeToggle = document.getElementById('theme-toggle');
    const cartCount = document.getElementById('cart-count');
    const categoryChips = document.querySelectorAll('.category-chip');
    const toastContainer = document.getElementById('toast-container');
    const body = document.body;

    // Scroll Reveal Animation
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // State
    let books = JSON.parse(localStorage.getItem('books')) || [];
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    let reviews = JSON.parse(localStorage.getItem('reviews')) || [
        { id: 1, name: "Alexander Pierce", rating: 5, text: "LITBookStore is the pinnacle of luxury literary shopping. Their collection is truly curated.", date: "2024-01-15" },
        { id: 2, name: "Sophia Laurent", rating: 4, text: "Exquisite experience. The 3D view of books is such a premium touch. Highly recommended.", date: "2024-01-20" }
    ];
    // Default to dark mode for premium feel if not set
    let darkMode = localStorage.getItem('darkMode') !== 'false';
    let currentCategory = 'all';

    // Helper: Generate ID
    const generateId = () => '_' + Math.random().toString(36).substr(2, 9);

    // Initial Setup
    if (darkMode) {
        body.classList.remove('light-mode');
    } else {
        body.classList.add('light-mode');
    }
    updateThemeIcon();
    updateCartCount();

    // Initial Seed Data (if empty)
    if (books.length === 0) {
        const seedBooks = [
            { id: generateId(), title: "The Great Gatsby", author: "F. Scott Fitzgerald", price: 12.99, category: "Fiction", image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800" },
            { id: generateId(), title: "Atomic Habits", author: "James Clear", price: 24.50, category: "non-fiction", image: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=800" },
            { id: generateId(), title: "The Alchemist", author: "Paulo Coelho", price: 15.00, category: "Fiction", image: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=800" },
            { id: generateId(), title: "Steve Jobs", author: "Walter Isaacson", price: 18.99, category: "biography", image: "https://images.unsplash.com/photo-1531297461136-82lwDe43?auto=format&fit=crop&q=80&w=800" },
            { id: generateId(), title: "Dune", author: "Frank Herbert", price: 14.99, category: "sci-fi", image: "https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=800" }
        ];
        books = seedBooks;
        saveBooks();
    }

    // Functions
    function saveBooks() {
        localStorage.setItem('books', JSON.stringify(books));
        renderBooks();
    }

    function renderBooks() {
        bookList.innerHTML = '';

        let filteredBooks = books;

        // Filter by Search
        const searchTerm = searchInput.value.toLowerCase();
        filteredBooks = filteredBooks.filter(book =>
            book.title.toLowerCase().includes(searchTerm) ||
            book.author.toLowerCase().includes(searchTerm)
        );

        // Filter by Category
        if (currentCategory !== 'all') {
            filteredBooks = filteredBooks.filter(book => book.category && book.category.toLowerCase() === currentCategory.toLowerCase());
        }

        if (filteredBooks.length === 0) {
            noBooksMessage.classList.remove('hidden');
        } else {
            noBooksMessage.classList.add('hidden');

            filteredBooks.forEach((book, index) => {
                const card = document.createElement('div');
                card.classList.add('book-card', 'reveal');
                card.style.transitionDelay = `${index * 0.1}s`;

                const imageUrl = book.image || 'https://via.placeholder.com/300x400?text=No+Cover';
                const category = book.category || 'Uncategorized';

                const rating = book.rating || (4 + Math.random()).toFixed(1);
                const stars = Array(5).fill(0).map((_, i) =>
                    `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="${i < Math.floor(rating) ? '#ffd700' : 'none'}" stroke="#ffd700" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`
                ).join('');

                card.innerHTML = `
                <div class="book-tag">${category}</div>
                <div class="book-cover-wrapper">
                    <img src="${imageUrl}" alt="${book.title}" class="book-cover">
                </div>
                <div class="book-content">
                    <div class="book-rating">
                        <div class="rating-stars">${stars}</div>
                        <span class="rating-count">(${rating})</span>
                    </div>
                    <h3 class="book-title">${book.title}</h3>
                    <p class="book-author">by ${book.author}</p>
                    <div class="book-footer">
                        <div class="book-price-pill">$${parseFloat(book.price).toFixed(2)}</div>
                        <div class="book-buttons">
                            <button class="btn-text view-details-btn" data-id="${book.id}">Details</button>
                            <button class="add-cart-btn" data-id="${book.id}">Add</button>
                        </div>
                    </div>
                </div>
            `;
                bookList.appendChild(card);

                // Observe the new element for reveal
                if (typeof revealObserver !== 'undefined') {
                    revealObserver.observe(card);
                }
            });
        }
    }

    function addBook(e) {
        e.preventDefault();

        const title = document.getElementById('title').value;
        const author = document.getElementById('author').value;
        const price = document.getElementById('price').value;
        const category = document.getElementById('category').value;
        const image = document.getElementById('image').value;

        const newBook = {
            id: generateId(),
            title,
            author,
            price,
            category,
            image: image || `https://source.unsplash.com/random/300x400/?book,${encodeURIComponent(title)}`
        };

        books.push(newBook);
        saveBooks();
        bookForm.reset();
        showToast(`"${title}" added to collection!`, 'success');

        window.scrollTo({
            top: document.getElementById('books').offsetTop - 100,
            behavior: 'smooth'
        });

        renderBooks();
    }

    function deleteBook(id) {
        if (confirm('Are you sure you want to remove this title from the collection?')) {
            const book = books.find(b => b.id === id);
            books = books.filter(book => book.id !== id);
            saveBooks();
            showToast(`"${book.title}" removed.`, 'danger');
        }
    }

    const cartOverlay = document.getElementById('cart-overlay');
    const cartSidebar = document.getElementById('cart-sidebar');
    const closeCartBtn = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalAmount = document.getElementById('cart-total-amount');
    const cartBtn = document.getElementById('cart-btn');
    const checkoutBtn = document.getElementById('checkout-btn');

    // Cart Functions
    function toggleCart() {
        cartOverlay.classList.toggle('open');
        cartSidebar.classList.toggle('open');
        if (cartSidebar.classList.contains('open')) {
            renderCartItems();
        }
    }

    function addToCart(id) {
        const book = books.find(b => b.id === id);
        if (!book) return;

        cart.push(book);
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        showToast(`Added "${book.title}" to collection`, 'success');

        // Optional: Auto open cart on add
        // toggleCart(); 
        if (cartSidebar.classList.contains('open')) {
            renderCartItems();
        }
    }

    function removeFromCart(index) {
        cart.splice(index, 1);
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        renderCartItems();
    }

    function renderCartItems() {
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart-msg">
                    <p>Your collection is empty.</p>
                </div>`;
            cartTotalAmount.innerText = '$0.00';
            return;
        }

        cartItemsContainer.innerHTML = '';
        let total = 0;

        cart.forEach((book, index) => {
            const price = parseFloat(book.price);
            total += price;

            const itemEl = document.createElement('div');
            itemEl.classList.add('cart-item');
            itemEl.innerHTML = `
                <img src="${book.image || 'https://via.placeholder.com/70x90'}" alt="${book.title}">
                <div class="cart-item-details">
                    <h4>${book.title}</h4>
                    <p>${book.author}</p>
                    <div class="book-price-row" style="justify-content: space-between; display: flex; align-items: center;">
                        <span class="cart-item-price">$${price.toFixed(2)}</span>
                        <button class="remove-item-btn" data-index="${index}">Remove</button>
                    </div>
                </div>
            `;
            cartItemsContainer.appendChild(itemEl);
        });

        cartTotalAmount.innerText = '$' + total.toFixed(2);

        // Attach listeners to new remove buttons
        document.querySelectorAll('.remove-item-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                removeFromCart(parseInt(e.target.dataset.index));
            });
        });
    }

    function updateCartCount() {
        cartCount.textContent = cart.length;
        if (cart.length > 0) {
            cartCount.classList.remove('hidden');
        } else {
            cartCount.classList.add('hidden');
        }
    }

    // Cart Event Listeners
    cartBtn.addEventListener('click', (e) => {
        e.preventDefault();
        toggleCart();
    });

    closeCartBtn.addEventListener('click', toggleCart);
    cartOverlay.addEventListener('click', toggleCart);

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                showToast('Your cart is empty!', 'default');
                return;
            }

            // Simulate Processing
            const originalText = checkoutBtn.innerText;
            checkoutBtn.innerText = 'Processing...';
            checkoutBtn.disabled = true;
            checkoutBtn.style.opacity = '0.7';

            setTimeout(() => {
                cart = [];
                localStorage.setItem('cart', JSON.stringify(cart));
                updateCartCount();
                renderCartItems();

                checkoutBtn.innerText = originalText;
                checkoutBtn.disabled = false;
                checkoutBtn.style.opacity = '1';

                toggleCart(); // Close drawer

                // Show celebration toast
                showToast('Order confirmed! Thank you for your patronage.', 'success');
            }, 1500); // 1.5s delay for effect
        });
    }

    // Theme Toggle
    function toggleTheme() {
        darkMode = !darkMode;
        if (darkMode) {
            body.classList.remove('light-mode');
            localStorage.setItem('darkMode', 'true');
        } else {
            body.classList.add('light-mode');
            localStorage.setItem('darkMode', 'false');
        }
        updateThemeIcon();
    }

    function updateThemeIcon() {
        const moon = themeToggle.querySelector('.moon-icon');
        const sun = themeToggle.querySelector('.sun-icon');
        // Logic inverted compared to old because default is dark
        if (darkMode) {
            moon.classList.add('hidden');
            sun.classList.remove('hidden');
        } else {
            moon.classList.remove('hidden');
            sun.classList.add('hidden');
        }
    }

    // Toast Notification
    function showToast(message, type = 'default') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;

        toastContainer.appendChild(toast);

        // Trigger reflow
        void toast.offsetWidth;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3000);
    }

    // Category Filter
    categoryChips.forEach(chip => {
        chip.addEventListener('click', () => {
            // Remove active class from all
            categoryChips.forEach(c => c.classList.remove('active'));
            // Add to clicked
            chip.classList.add('active');

            currentCategory = chip.dataset.category;
            renderBooks();
        });
    });

    // Event Listeners
    bookForm.addEventListener('submit', addBook);
    searchInput.addEventListener('input', renderBooks);
    themeToggle.addEventListener('click', toggleTheme);

    bookList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
            const id = e.target.getAttribute('data-id');
            deleteBook(id);
        } else if (e.target.classList.contains('add-cart-btn')) {
            const id = e.target.getAttribute('data-id');
            addToCart(id);
        }
    });

    // Mobile Menu
    mobileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        nav.classList.toggle('open');
        mobileBtn.classList.toggle('active');
        
        // Change body overflow to prevent scroll when menu is open
        if (nav.classList.contains('open')) {
            body.style.overflow = 'hidden';
        } else {
            body.style.overflow = '';
        }
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (nav.classList.contains('open') && !nav.contains(e.target) && !mobileBtn.contains(e.target)) {
            nav.classList.remove('open');
            mobileBtn.classList.remove('active');
            body.style.overflow = '';
        }
    });

    // Close mobile menu when clicking on a link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('open');
            mobileBtn.classList.remove('active');
            body.style.overflow = '';
        });
    });

    // Contact Form
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('contact-name').value;

            // Simulate form submission
            setTimeout(() => {
                showToast(`Thank you ${name}. We will be in touch shortly.`, 'success');
                contactForm.reset();
            }, 500);
        });
    }

    // Custom Cursor Logic
    const cursorDot = document.querySelector('[data-cursor-dot]');
    const cursorOutline = document.querySelector('[data-cursor-outline]');

    if (cursorDot && cursorOutline) {
        window.addEventListener('mousemove', function (e) {
            const posX = e.clientX;
            const posY = e.clientY;

            cursorDot.style.left = `${posX}px`;
            cursorDot.style.top = `${posY}px`;

            // Smooth follow
            cursorOutline.animate({
                left: `${posX}px`,
                top: `${posY}px`
            }, { duration: 500, fill: "forwards" });
        });

        // Cursor Hover Effects
        const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, .book-card');
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursorOutline.style.width = '60px';
                cursorOutline.style.height = '60px';
                cursorOutline.style.backgroundColor = 'rgba(212, 175, 55, 0.1)';
            });
            el.addEventListener('mouseleave', () => {
                cursorOutline.style.width = '40px';
                cursorOutline.style.height = '40px';
                cursorOutline.style.backgroundColor = 'transparent';
            });
        });
    }

    // 3D Tilt Effect for Book Cards
    document.addEventListener('mousemove', (e) => {
        const cards = document.querySelectorAll('.book-card');
        cards.forEach(card => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Check if mouse is near/over the card
            if (x >= -50 && x <= rect.width + 50 && y >= -50 && y <= rect.height + 50) {
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                const rotateX = ((y - centerY) / centerY) * -10; // Max 10deg rotation
                const rotateY = ((x - centerX) / centerX) * 10;

                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`;
            } else {
                card.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)`;
            }
        });
    });


    // Auth Modal Logic (Refactored for Standalone Page)
    const authTabs = document.querySelectorAll('.auth-tab');
    const authForms = document.querySelectorAll('.auth-form');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');

    // Switch Tabs
    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active from all tabs
            authTabs.forEach(t => t.classList.remove('active'));
            // Add active to clicked
            tab.classList.add('active');

            // Hide all forms
            authForms.forEach(f => f.classList.remove('active'));
            // Show target form
            const targetId = tab.dataset.target;
            document.getElementById(targetId).classList.add('active');
        });
    });

    // Simulate Login
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const btn = loginForm.querySelector('button[type="submit"]');
            const originalText = btn.innerText;

            btn.innerText = 'Authenticating...';
            btn.disabled = true;

            setTimeout(() => {
                btn.innerText = originalText;
                btn.disabled = false;

                // Redirect to Home
                window.location.href = 'index.html';
                // In a real app, you would store token in localStorage
                sessionStorage.setItem('isLoggedIn', 'true');
                sessionStorage.setItem('userEmail', email);
            }, 1500);
        });
    }

    // Simulate Signup
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('signup-name').value;
            const btn = signupForm.querySelector('button[type="submit"]');
            const originalText = btn.innerText;

            btn.innerText = 'Creating Account...';
            btn.disabled = true;

            setTimeout(() => {
                btn.innerText = originalText;
                btn.disabled = false;

                // Redirect to Home
                window.location.href = 'index.html';
                sessionStorage.setItem('isLoggedIn', 'true');
                sessionStorage.setItem('userName', name);
            }, 1500);
        });
    }

    // Check Login State on Load
    const isLoggedIn = sessionStorage.getItem('isLoggedIn') === 'true';
    if (isLoggedIn) {
        const loginBtn = document.getElementById('login-btn');
        if (loginBtn) {
            loginBtn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                </svg>
            `;
            // Optional: Change link to profile or disable
            loginBtn.title = "Logged In";
        }
    }

    // Parallax Effect for Login Page Blobs
    const blobs = document.querySelectorAll('.luxury-blob');
    if (blobs.length > 0) {
        window.addEventListener('mousemove', (e) => {
            const x = (window.innerWidth / 2 - e.pageX) / 30;
            const y = (window.innerHeight / 2 - e.pageY) / 30;

            blobs.forEach((blob, index) => {
                const shift = (index + 1) * 0.5;
                blob.style.transform = `translate(${x * shift}px, ${y * shift}px)`;
            });
        });
    }

    // Review Functions
    function saveReviews() {
        localStorage.setItem('reviews', JSON.stringify(reviews));
        renderReviews();
    }

    function renderReviews() {
        const reviewsGrid = document.getElementById('reviews-grid');
        if (!reviewsGrid) return;

        reviewsGrid.innerHTML = '';
        reviews.slice().reverse().forEach(review => {
            const starSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="#ffd700" stroke="#ffd700" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;
            const stars = Array(parseInt(review.rating)).fill(starSvg).join('');

            const reviewCard = document.createElement('div');
            reviewCard.className = 'review-card reveal';
            reviewCard.innerHTML = `
                <div class="review-header">
                    <div class="reviewer-info">
                        <span class="reviewer-name">${review.name}</span>
                        <div class="rating-stars">${stars}</div>
                    </div>
                    <span class="review-date">${review.date}</span>
                </div>
                <p class="review-text">"${review.text}"</p>
            `;
            reviewsGrid.appendChild(reviewCard);
        });

        // Re-observe new reveal elements
        const newReveals = reviewsGrid.querySelectorAll('.reveal');
        newReveals.forEach(el => revealObserver.observe(el));
    }

    // Modal Logic
    const bookModal = document.getElementById('book-modal');
    const modalBody = document.getElementById('modal-body');
    const modalClose = document.querySelector('.modal-close');
    const modalOverlay = document.querySelector('.modal-overlay');

    function openBookModal(id) {
        const book = books.find(b => b.id === id);
        if (!book) return;

        const rating = book.rating || (4 + Math.random()).toFixed(1);
        const stars = Array(5).fill(0).map((_, i) =>
            `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="${i < Math.floor(rating) ? '#ffd700' : 'none'}" stroke="#ffd700" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`
        ).join('');

        modalBody.innerHTML = `
            <div class="modal-image">
                <img src="${book.image || 'https://via.placeholder.com/400x600'}" alt="${book.title}">
            </div>
            <div class="modal-details">
                <div class="book-rating">
                    <div class="rating-stars">${stars}</div>
                    <span class="rating-count">(${rating})</span>
                </div>
                <h2>${book.title}</h2>
                <p class="author">by ${book.author}</p>
                <div class="description">
                    <p>Experience the pinnacle of literary craftsmanship with "${book.title}". This carefully curated masterpiece from the LITBookStore collection offers an unparalleled journey into the ${book.category || 'literary'} world. Meticulously selected for the discerning reader, it stands as a testament to the enduring power of the written word.</p>
                    <p>Every page in this edition has been treated with the respect it deserves, ensuring a tactile and visual experience that matches the depth of its content.</p>
                </div>
                <div class="modal-footer" style="display: flex; justify-content: space-between; align-items: center; margin-top: 2rem;">
                    <span class="price">$${parseFloat(book.price).toFixed(2)}</span>
                    <button class="btn btn-primary add-cart-btn" data-id="${book.id}" style="padding: 1rem 3rem;">Add to Collection</button>
                </div>
            </div>
        `;

        bookModal.classList.add('open');
        body.style.overflow = 'hidden'; // Prevent scroll
    }

    function closeBookModal() {
        bookModal.classList.remove('open');
        body.style.overflow = '';
    }

    if (modalClose) modalClose.addEventListener('click', closeBookModal);
    if (modalOverlay) modalOverlay.addEventListener('click', closeBookModal);

    // Update bookList listener to handle view details
    bookList.addEventListener('click', (e) => {
        if (e.target.classList.contains('view-details-btn')) {
            const id = e.target.getAttribute('data-id');
            openBookModal(id);
        } else if (e.target.classList.contains('delete-btn')) {
            const id = e.target.getAttribute('data-id');
            deleteBook(id);
        } else if (e.target.classList.contains('add-cart-btn')) {
            const id = e.target.getAttribute('data-id');
            addToCart(id);
        }
    });

    // Also handle add to cart inside modal
    modalBody.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-cart-btn')) {
            const id = e.target.getAttribute('data-id');
            addToCart(id);
            closeBookModal();
        }
    });

    // Founder Image Parallax
    const founderImg = document.querySelector('.founder-img');
    if (founderImg) {
        window.addEventListener('scroll', () => {
            const rect = founderImg.getBoundingClientRect();
            const scrolled = window.innerHeight - rect.top;
            if (scrolled > 0 && rect.top < window.innerHeight) {
                const shift = scrolled * 0.05;
                founderImg.style.transform = `translateY(${shift}px)`;
            }
        });
    }

    // Magnet Effect Logic
    const magnetElements = document.querySelectorAll('.logo-wrapper, .icon-btn, .btn-primary, .nav-link');
    magnetElements.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        });

        el.addEventListener('mouseleave', () => {
            el.style.transform = `translate(0px, 0px)`;
        });
    });

    // Review Form Logic (Restored)
    const reviewForm = document.getElementById('review-form');
    if (reviewForm) {
        reviewForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('review-name').value;
            const text = document.getElementById('review-text').value;
            const ratingInput = reviewForm.querySelector('input[name="rating"]:checked');
            const rating = ratingInput ? ratingInput.value : 5;

            const newReview = {
                id: generateId(),
                name,
                text,
                rating,
                date: new Date().toISOString().split('T')[0]
            };

            reviews.push(newReview);
            saveReviews();
            reviewForm.reset();
            showToast('Thank you for your review!', 'success');
        });
    }

    // Initial Render
    renderBooks();
    renderReviews();
});
