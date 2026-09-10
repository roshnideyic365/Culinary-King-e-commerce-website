/**
 * Culinary King — Wishlist Module
 * Manages wishlist state in localStorage.
 * Tracks prices and shows price-change indicators.
 */

const WISHLIST_KEY = 'ck_wishlist';

// Product catalog with base prices (used for price simulation)
const PRODUCT_CATALOG = {
    'charcuterie': { name: 'The Charcuterie Collection', basePrice: 48.99, image: 'images/char.jpg', description: '"Cure" their charcuterie obsession' },
    'pretzel':     { name: 'Soft Pretzel Pairing Club', basePrice: 34.99, image: 'images/bacon.jpg', description: 'The ultimate Philly pretzel experience, delivered monthly' },
    'hotsauce':    { name: 'Hot Sauce Gift Box',        basePrice: 29.99, image: 'images/hot.jpg',  description: 'For the adventurous heat lover — a fiery, flavor-filled punch' },
    'cakes':       { name: 'Appetizing Cakes',          basePrice: 42.99, image: 'images/cake.jpg', description: 'Delicious cakes of a wide range of flavours' },
};

/**
 * Get the "current" price for a product.
 * Simulates mild price fluctuations per session using sessionStorage.
 */
function getCurrentPrice(productId) {
    const SESSION_KEY = 'ck_prices_' + productId;
    let cached = sessionStorage.getItem(SESSION_KEY);
    if (cached) return parseFloat(cached);

    const base = PRODUCT_CATALOG[productId]?.basePrice ?? 0;
    // Random fluctuation: -15% to +15%
    const factor = 1 + (Math.random() * 0.30 - 0.15);
    const price = Math.round(base * factor * 100) / 100;
    sessionStorage.setItem(SESSION_KEY, price.toString());
    return price;
}

/** Returns the full wishlist array from localStorage */
function getWishlist() {
    try {
        return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
    } catch {
        return [];
    }
}

/** Saves the wishlist array to localStorage */
function saveWishlist(list) {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
}

/** Checks whether a product is already wishlisted */
function isWishlisted(productId) {
    return getWishlist().some(item => item.id === productId);
}

/**
 * Adds a product to the wishlist.
 * Records the current price as the "price when added".
 */
function addToWishlist(productId) {
    const list = getWishlist();
    if (list.some(i => i.id === productId)) return; // already in list

    const product = PRODUCT_CATALOG[productId];
    if (!product) return;

    const priceAtAdd = getCurrentPrice(productId);
    list.push({
        id: productId,
        name: product.name,
        description: product.description,
        image: product.image,
        priceAtAdd: priceAtAdd,
        addedAt: new Date().toISOString(),
    });
    saveWishlist(list);
    updateAllWishlistBadges();
    updateHeartButton(productId, true);
    showToast(`❤️ "${product.name}" added to your wishlist!`);
}

/** Removes a product from the wishlist */
function removeFromWishlist(productId) {
    const list = getWishlist().filter(i => i.id !== productId);
    saveWishlist(list);
    updateAllWishlistBadges();
    updateHeartButton(productId, false);
}

/** Updates the wishlist count badge in the navbar */
function updateAllWishlistBadges() {
    const count = getWishlist().length;
    document.querySelectorAll('.wishlist-badge').forEach(badge => {
        badge.textContent = count;
        badge.style.display = count > 0 ? 'inline-flex' : 'none';
    });
}

/** Toggles the visual state of a heart button */
function updateHeartButton(productId, isActive) {
    document.querySelectorAll(`.wishlist-heart[data-id="${productId}"]`).forEach(btn => {
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        btn.title = isActive ? 'Remove from Wishlist' : 'Add to Wishlist';
    });
}

/** Toggles wishlist state for a product */
function toggleWishlist(productId) {
    if (isWishlisted(productId)) {
        removeFromWishlist(productId);
        showToast(`💔 Removed from your wishlist.`);
    } else {
        addToWishlist(productId);
    }
}

/** Shows a brief toast notification */
function showToast(message) {
    let toast = document.getElementById('ck-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'ck-toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => toast.classList.remove('show'), 3000);
}

/**
 * Returns a price-change descriptor object comparing savedPrice vs currentPrice.
 * { direction: 'down'|'up'|'same', percent: number, label: string }
 */
function getPriceChange(savedPrice, currentPrice) {
    const diff = currentPrice - savedPrice;
    const pct = Math.abs((diff / savedPrice) * 100).toFixed(1);
    if (Math.abs(diff) < 0.01) {
        return { direction: 'same', percent: 0, label: 'No Change', currentPrice };
    } else if (diff < 0) {
        return { direction: 'down', percent: pct, label: `↓ Dropped ${pct}%`, currentPrice };
    } else {
        return { direction: 'up', percent: pct, label: `↑ Up ${pct}%`, currentPrice };
    }
}

/** Initialize all heart buttons on the current page */
function initHeartButtons() {
    document.querySelectorAll('.wishlist-heart').forEach(btn => {
        const id = btn.dataset.id;
        const active = isWishlisted(id);
        btn.classList.toggle('active', active);
        btn.title = active ? 'Remove from Wishlist' : 'Add to Wishlist';
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.addEventListener('click', () => toggleWishlist(id));
    });
    updateAllWishlistBadges();
}

// Auto-init on DOMContentLoaded
document.addEventListener('DOMContentLoaded', initHeartButtons);
