import './styles.css';

import { categoryLabels, products } from './data/products';
import { Cart } from './lib/cart';
import { formatPrice } from './lib/format';
import { loadCart, saveCart } from './lib/storage';
import { announce, createElement, getElement } from './ui/dom';
import type { CartLine, Filter, Product } from './types';

const grid = getElement<HTMLDivElement>('#product-grid');
const filters = getElement<HTMLDivElement>('#filters');
const emptyState = getElement<HTMLParagraphElement>('#empty-state');
const detail = getElement<HTMLDivElement>('#product-detail');
const cartToggle = getElement<HTMLButtonElement>('#cart-toggle');
const cartCount = getElement<HTMLSpanElement>('#cart-count');
const cartTotal = getElement<HTMLSpanElement>('#cart-total');
const cartPanel = getElement<HTMLElement>('#cart-panel');
const cartBackdrop = getElement<HTMLDivElement>('#cart-backdrop');
const cartClose = getElement<HTMLButtonElement>('#cart-close');
const cartItems = getElement<HTMLDivElement>('#cart-items');
const cartEmpty = getElement<HTMLParagraphElement>('#cart-empty');
const cartSubtotal = getElement<HTMLElement>('#cart-subtotal');
const checkout = getElement<HTMLButtonElement>('#checkout');
const toast = getElement<HTMLDivElement>('#toast');

const firstProduct = products[0];
if (!firstProduct) throw new Error('Le catalogue est vide.');

// The same Cart class works for any Priced item, not just Product.
const cart = new Cart<Product>();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let activeFilter: Filter = 'tous';
let selectedProduct: Product = firstProduct;
let toastTimer: number | undefined;

const filterOptions: readonly Filter[] = ['tous', 'maison', 'bureau', 'accessoires'];

function labelFor(filter: Filter): string {
  return filter === 'tous' ? 'Tous' : categoryLabels[filter];
}

function showToast(message: string): void {
  toast.textContent = message;
  toast.hidden = false;
  if (toastTimer !== undefined) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 2800);
}

/* ---------------------------------- Filters --------------------------------- */

function renderFilters(): void {
  filters.replaceChildren();
  for (const option of filterOptions) {
    const button = createElement('button', 'filter-chip', labelFor(option));
    button.type = 'button';
    button.dataset.filter = option;
    button.setAttribute('aria-pressed', String(option === activeFilter));
    filters.append(button);
  }
}

filters.addEventListener('click', (event: MouseEvent) => {
  if (!(event.target instanceof HTMLElement)) return;
  const button = event.target.closest<HTMLButtonElement>('button[data-filter]');
  const value = button?.dataset.filter;
  if (!value) return;

  const match = filterOptions.find((option) => option === value);
  if (!match) return;

  activeFilter = match;
  renderFilters();
  renderGrid();
});

/* --------------------------------- Catalog ---------------------------------- */

function productCard(product: Product): HTMLElement {
  const card = createElement('article', 'product-card');

  const thumb = createElement('div', 'product-thumb');
  thumb.style.setProperty('--tint', product.tint);
  thumb.textContent = product.emoji;
  thumb.setAttribute('aria-hidden', 'true');

  const body = createElement('div', 'product-body');
  const tag = createElement('span', 'tag', categoryLabels[product.category]);
  const name = createElement('h3', 'product-name', product.name);
  const description = createElement('p', 'product-desc', product.description);
  const price = createElement('p', 'product-price', formatPrice(product.price));

  const actions = createElement('div', 'card-actions');
  const detailsButton = createElement('button', 'button button-quiet', 'Voir la fiche');
  detailsButton.type = 'button';
  detailsButton.dataset.action = 'details';
  detailsButton.dataset.id = product.id;

  const addButton = createElement('button', 'button button-primary', 'Ajouter');
  addButton.type = 'button';
  addButton.dataset.action = 'add';
  addButton.dataset.id = product.id;
  addButton.setAttribute('aria-label', `Ajouter ${product.name} au panier`);

  actions.append(detailsButton, addButton);
  body.append(tag, name, description, price, actions);
  card.append(thumb, body);
  return card;
}

function renderGrid(): void {
  grid.replaceChildren();
  const visible =
    activeFilter === 'tous'
      ? products
      : products.filter((product) => product.category === activeFilter);

  for (const product of visible) grid.append(productCard(product));
  emptyState.hidden = visible.length > 0;
}

/* ------------------------------ Product detail ------------------------------ */

function renderDetail(): void {
  detail.replaceChildren();
  const product = selectedProduct;

  const thumb = createElement('div', 'detail-thumb');
  thumb.style.setProperty('--tint', product.tint);
  thumb.textContent = product.emoji;
  thumb.setAttribute('aria-hidden', 'true');

  const info = createElement('div', 'detail-info');
  const tag = createElement('span', 'tag', categoryLabels[product.category]);
  const name = createElement('h3', 'detail-name', product.name);
  const description = createElement('p', 'detail-desc', product.description);
  const price = createElement('p', 'detail-price', formatPrice(product.price));
  const reference = createElement('p', 'detail-meta', `Référence : ${product.id}`);

  const addButton = createElement('button', 'button button-primary', 'Ajouter au panier');
  addButton.type = 'button';
  addButton.dataset.action = 'add';
  addButton.dataset.id = product.id;

  info.append(tag, name, description, price, reference, addButton);
  detail.append(thumb, info);
}

// One delegated handler for both the grid and the detail panel.
function handleProductAction(event: MouseEvent): void {
  if (!(event.target instanceof HTMLElement)) return;
  const button = event.target.closest<HTMLButtonElement>('button[data-action]');
  if (!button) return;

  const id = button.dataset.id;
  const product = id === undefined ? undefined : products.find((item) => item.id === id);
  if (!product) return;

  if (button.dataset.action === 'add') {
    cart.add(product);
    const message = `${product.name} ajouté au panier`;
    showToast(message);
    announce(`${message}.`);
  } else if (button.dataset.action === 'details') {
    selectedProduct = product;
    renderDetail();
    detail.scrollIntoView({
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }
}

grid.addEventListener('click', handleProductAction);
detail.addEventListener('click', handleProductAction);

/* --------------------------------- Cart UI ---------------------------------- */

function cartRow(line: CartLine<Product>): HTMLElement {
  const product = line.product;
  const row = createElement('div', 'cart-line');

  const mini = createElement('div', 'cart-mini');
  mini.style.setProperty('--tint', product.tint);
  mini.textContent = product.emoji;
  mini.setAttribute('aria-hidden', 'true');

  const info = createElement('div', 'cart-line-info');
  const name = createElement('p', 'cart-line-name', product.name);
  const unit = createElement('p', 'cart-line-unit', formatPrice(product.price));

  const controls = createElement('div', 'qty');
  const minus = createElement('button', 'qty-btn', '−');
  minus.type = 'button';
  minus.dataset.cartAction = 'decrease';
  minus.dataset.id = product.id;
  minus.setAttribute('aria-label', `Retirer une unité de ${product.name}`);

  const quantity = createElement('span', 'qty-value', String(line.quantity));
  const plus = createElement('button', 'qty-btn', '+');
  plus.type = 'button';
  plus.dataset.cartAction = 'increase';
  plus.dataset.id = product.id;
  plus.setAttribute('aria-label', `Ajouter une unité de ${product.name}`);

  const remove = createElement('button', 'cart-remove', 'Supprimer');
  remove.type = 'button';
  remove.dataset.cartAction = 'remove';
  remove.dataset.id = product.id;
  remove.setAttribute('aria-label', `Supprimer ${product.name} du panier`);

  controls.append(minus, quantity, plus);
  info.append(name, unit, controls, remove);

  const linePrice = createElement(
    'strong',
    'cart-line-price',
    formatPrice(product.price * line.quantity),
  );

  row.append(mini, info, linePrice);
  return row;
}

function renderCart(): void {
  const lines = cart.getLines();
  const isEmpty = lines.length === 0;

  cartItems.replaceChildren();
  for (const line of lines) cartItems.append(cartRow(line));

  cartEmpty.hidden = !isEmpty;
  cartCount.textContent = String(cart.count);
  cartTotal.textContent = formatPrice(cart.subtotal);
  cartSubtotal.textContent = formatPrice(cart.subtotal);
  checkout.disabled = isEmpty;

  saveCart(cart.serialize());
}

cartItems.addEventListener('click', (event: MouseEvent) => {
  if (!(event.target instanceof HTMLElement)) return;
  const button = event.target.closest<HTMLButtonElement>('button[data-cart-action]');
  const id = button?.dataset.id;
  if (!button || id === undefined) return;

  switch (button.dataset.cartAction) {
    case 'decrease':
      cart.setQuantity(id, cart.quantityOf(id) - 1);
      break;
    case 'increase':
      cart.setQuantity(id, cart.quantityOf(id) + 1);
      break;
    case 'remove':
      cart.remove(id);
      break;
  }
});

function openCart(): void {
  cartPanel.hidden = false;
  cartBackdrop.hidden = false;
  cartToggle.setAttribute('aria-expanded', 'true');
  cartClose.focus();
}

function closeCart(): void {
  if (cartPanel.hidden) return;
  cartPanel.hidden = true;
  cartBackdrop.hidden = true;
  cartToggle.setAttribute('aria-expanded', 'false');
  cartToggle.focus();
}

cartToggle.addEventListener('click', () => {
  if (cartPanel.hidden) openCart();
  else closeCart();
});
cartClose.addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', closeCart);

document.addEventListener('keydown', (event: KeyboardEvent) => {
  if (event.key === 'Escape') closeCart();
});

checkout.addEventListener('click', () => {
  const count = cart.count;
  const total = cart.subtotal;
  cart.clear();
  closeCart();

  const message = `Commande simulée : ${count} article${count > 1 ? 's' : ''}, ${formatPrice(total)}. Rien n'a été envoyé.`;
  showToast(message);
  announce(message);
});

/* ---------------------------------- Startup --------------------------------- */

// Restore before subscribing so the first render happens exactly once below.
cart.restore(loadCart(), (id) => products.find((product) => product.id === id));
cart.onChange(renderCart);

renderFilters();
renderGrid();
renderDetail();
renderCart();
