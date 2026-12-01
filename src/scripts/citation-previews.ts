let listenersBound = false;

export function initCitationPreviews(): void {
  if (listenersBound) return;
  listenersBound = true;

  const preview = document.createElement('div');
  preview.id = 'citation-preview';
  preview.className = 'citation-preview';
  preview.setAttribute('role', 'tooltip');
  preview.hidden = true;

  const label = document.createElement('p');
  label.className = 'citation-preview-label';
  const text = document.createElement('p');
  text.className = 'citation-preview-text';
  const hint = document.createElement('p');
  hint.className = 'citation-preview-hint';
  hint.textContent = 'Click the citation to jump to References.';
  hint.setAttribute('aria-hidden', 'true');
  preview.append(label, text, hint);

  let active: { trigger: HTMLAnchorElement; description: string | null } | null = null;
  let hideTimeout: ReturnType<typeof setTimeout> | undefined;

  function closePreview(): void {
    clearTimeout(hideTimeout);
    if (active) {
      if (active.description === null) {
        active.trigger.removeAttribute('aria-describedby');
      } else {
        active.trigger.setAttribute('aria-describedby', active.description);
      }
    }
    active = null;
    preview.hidden = true;
  }

  function scheduleClose(): void {
    clearTimeout(hideTimeout);
    hideTimeout = setTimeout(() => {
      if (!active?.trigger.matches(':focus-visible')) closePreview();
    }, 150);
  }

  function getTrigger(target: EventTarget | null): HTMLAnchorElement | null {
    return target instanceof Element
      ? target.closest<HTMLAnchorElement>('.prose a[data-footnote-ref]')
      : null;
  }

  function showPreview(trigger: HTMLAnchorElement): void {
    clearTimeout(hideTimeout);
    if (active?.trigger === trigger) return;
    closePreview();

    const reference = document.getElementById(decodeURIComponent(trigger.hash.slice(1)));
    if (!reference?.closest('[data-footnotes]')) {
      console.warn('Citation preview could not find its reference:', trigger.hash);
      return;
    }

    const content = document.createElement('div');
    content.append(reference.cloneNode(true));
    content.querySelectorAll('[data-footnote-backref]').forEach((backlink) => backlink.remove());
    const referenceText = content.textContent?.replace(/\s+/g, ' ').trim();
    if (!referenceText) {
      console.warn('Citation preview reference is empty:', trigger.hash);
      return;
    }
    label.textContent = `Reference ${trigger.textContent?.trim()}`;
    text.textContent = referenceText;

    active = { trigger, description: trigger.getAttribute('aria-describedby') };
    trigger.setAttribute('aria-describedby', [active.description, preview.id].filter(Boolean).join(' '));
    if (!preview.isConnected) document.body.append(preview);
    preview.hidden = false;
    positionPreview(trigger);
  }

  function positionPreview(trigger: HTMLAnchorElement): void {
    preview.style.removeProperty('max-height');

    const rect = trigger.getBoundingClientRect();
    const gap = 12;
    const spaceAbove = Math.max(0, rect.top - gap * 2);
    const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - gap * 2);
    const placeAbove = preview.offsetHeight <= spaceAbove || spaceAbove > spaceBelow;
    // Keep long notes scrollable rather than covering the citation they describe.
    preview.style.maxHeight = `${placeAbove ? spaceAbove : spaceBelow}px`;
    const left = Math.max(
      gap,
      Math.min(rect.left + rect.width / 2 - preview.offsetWidth / 2, window.innerWidth - preview.offsetWidth - gap)
    );
    const top = placeAbove
      ? rect.top - preview.offsetHeight - gap
      : rect.bottom + gap;
    preview.style.left = `${left}px`;
    preview.style.top = `${Math.max(gap, Math.min(top, window.innerHeight - preview.offsetHeight - gap))}px`;
  }

  document.addEventListener('pointerover', (event) => {
    if (event.pointerType !== 'mouse') return;
    const trigger = getTrigger(event.target);
    if (!trigger || (event.relatedTarget instanceof Node && trigger.contains(event.relatedTarget))) return;
    showPreview(trigger);
  });

  document.addEventListener('pointerout', (event) => {
    const trigger = getTrigger(event.target);
    if (!trigger || trigger !== active?.trigger) return;
    if (event.relatedTarget instanceof Node &&
      (trigger.contains(event.relatedTarget) || preview.contains(event.relatedTarget))) return;
    scheduleClose();
  });

  preview.addEventListener('pointerenter', () => clearTimeout(hideTimeout));
  preview.addEventListener('pointerleave', scheduleClose);

  document.addEventListener('focusin', (event) => {
    const trigger = getTrigger(event.target);
    if (trigger?.matches(':focus-visible')) showPreview(trigger);
  });

  document.addEventListener('focusout', (event) => {
    if (getTrigger(event.target) === active?.trigger) closePreview();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closePreview();
  });

  document.addEventListener('click', closePreview);
  document.addEventListener('scroll', (event) => {
    if (event.target instanceof Node && preview.contains(event.target)) return;
    if (active?.trigger.matches(':hover, :focus-visible')) {
      const rect = active.trigger.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        positionPreview(active.trigger);
        return;
      }
    }
    closePreview();
  }, true);
  window.addEventListener('resize', closePreview);
  document.addEventListener('astro:before-swap', closePreview);
}

if (typeof window !== 'undefined') {
  initCitationPreviews();
}
