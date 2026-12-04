function visibleCenter(element) {
  const rect = element?.getBoundingClientRect();
  if (!rect?.width || !rect.height) return null;
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  return x >= 0 && x <= window.innerWidth && y >= 0 && y <= window.innerHeight ? { x, y } : null;
}

// Run after the success message and its local cart link have been committed.
export function animateCartArrival(cover, button, cartLink) {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || !button?.animate) return;

  const bag = document.getElementById('store-cart')?.querySelector('svg');
  const target = visibleCenter(bag) ? bag : cartLink;
  const end = visibleCenter(target);
  const start = visibleCenter(button);
  if (!end || !start) return;

  const image = cover?.querySelector('img');
  const jacket = image?.naturalWidth ? image.cloneNode(false) : document.createElement('span');
  jacket.className = 'cart-flight';
  jacket.setAttribute('aria-hidden', 'true');
  jacket.style.left = start.x + 'px';
  jacket.style.top = start.y + 'px';
  document.body.append(jacket);

  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const arc = Math.min(42, Math.hypot(dx, dy) * .14);
  const duration = Math.min(660, 380 + Math.hypot(dx, dy) * .3);
  const flight = jacket.animate([
    { transform: 'translate(-50%, -50%) scale(.4)', opacity: .9 },
    { transform: `translate(-50%, -50%) translate(${dx * .14}px, ${dy * .14 - arc}px) rotate(-5deg) scale(1)`, opacity: 1, offset: .25 },
    { opacity: .96, offset: .76 },
    { transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(.12)`, opacity: 0 },
  ], { duration, easing: 'cubic-bezier(.33, 0, .2, 1)' });
  const arrival = target.animate([
    { scale: '1' }, { scale: '1.12', offset: .38 }, { scale: '1' },
  ], { duration: 270, delay: duration * .8, easing: 'ease-out' });
  flight.onfinish = () => jacket.remove();

  function stop() {
    flight.cancel();
    arrival.cancel();
    jacket.remove();
    preference.removeEventListener('change', stop);
    window.removeEventListener('scroll', stop);
    window.removeEventListener('resize', stop);
  }
  arrival.onfinish = stop;
  preference.addEventListener('change', stop);
  window.addEventListener('scroll', stop, { passive: true });
  window.addEventListener('resize', stop);
  return stop;
}
