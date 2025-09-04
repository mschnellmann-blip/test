class ProductInfo extends HTMLElement {
  constructor() {
    super();
    this.belagsmischungElement = this.querySelector('.product-metafield-belagsmischung');
    this.lieferzeitElement = this.querySelector('.product-metafield-lieferzeit');
    this.infoElement = this.querySelector('.product-metafield-info');
  }

  connectedCallback() {
    this.setupEventListeners();
    this.applyInitialStyling(); // direkt beim Laden vorhandene Felder stylen
    this.updateFromSelect();    // Variantenauswahl direkt setzen
  }

  setupEventListeners() {
    const variantSelect = document.querySelector('select[name="id"]');
    if (variantSelect) {
      variantSelect.addEventListener('change', () => {
        this.updateFromSelect();
      });
    }
    document.addEventListener('variant-change', this.onVariantChange.bind(this));
  }

  applyInitialStyling() {
    if (this.belagsmischungElement && this.belagsmischungElement.textContent.trim()) {
      this.styleField(this.belagsmischungElement);
    }
    if (this.infoElement && this.infoElement.textContent.trim()) {
      this.styleField(this.infoElement);
    }
  }

  styleField(element) {
    element.style.color = '#000';              // schwarzer Text
    element.style.backgroundColor = '#e0f7ff';  // hellblauer Hintergrund
    element.style.padding = '12px';            // Innenabstand
    element.style.borderRadius = '6px';        // abgerundete Ecken
    element.style.marginBottom = '15px';       // Abstand nach unten
    element.style.display = 'block';           // als Block → kein Überschneiden
    element.style.maxHeight = '200px';         // Feste Höhe für Scrollbar
    element.style.overflowY = 'auto';          // Scrollbar, wenn nötig
  }

  updateFromSelect() {
    const variantSelect = document.querySelector('select[name="id"]');
    if (variantSelect) {
      const selectedOption = variantSelect.options[variantSelect.selectedIndex];
      const variantId = parseInt(selectedOption.value, 10);
      this.updateContent(variantId);
    }
  }

  onVariantChange(event) {
    const newVariantId = event.detail.variant.id;
    this.updateContent(newVariantId);
  }

  formatMetafieldValue(value) {
    if (typeof value === 'string') {
      const isProbablyJson = (value.trim().startsWith('{') || value.trim().startsWith('['));
      if (isProbablyJson) {
        try {
          const parsedValue = JSON.parse(value);
          if (Array.isArray(parsedValue)) return parsedValue.join(', ');
          if (typeof parsedValue === 'object' && parsedValue !== null) {
            return JSON.stringify(parsedValue, null, 2);
          }
          return String(parsedValue);
        } catch (e) {
          return value.replace(/\n/g, '<br>');
        }
      }
      return value.replace(/\n/g, '<br>');
    }

    if (Array.isArray(value)) return value.join(', ');
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  }

  updateContent(variantId) {
    if (!window.productVariantsMetafields) return;
    const variantData = window.productVariantsMetafields[variantId];

    // Belagsmischung
    if (this.belagsmischungElement) {
      let value = variantData?.custom?.belagsmischung_eigenschaften || null;
      if (value) {
        this.belagsmischungElement.innerHTML = this.formatMetafieldValue(value);
        this.styleField(this.belagsmischungElement);
        this.belagsmischungElement.removeAttribute('hidden');
        this.belagsmischungElement.scrollTop = 0; // ✨ Diese Zeile zurücksetzen ✨
      } else {
        this.belagsmischungElement.setAttribute('hidden', '');
      }
    }

    // Lieferzeit
    if (this.lieferzeitElement) {
      let value = variantData?.custom?.lieferzeit || null;
      if (value) {
        this.lieferzeitElement.innerHTML = this.formatMetafieldValue(value);
        this.lieferzeitElement.removeAttribute('hidden');
      } else {
        this.lieferzeitElement.setAttribute('hidden', '');
      }
    }

    // Info-Feld (Mehrzeiliger Text)
    if (this.infoElement) {
      let value = variantData?.custom?.info || null;
      if (value) {
        this.infoElement.innerHTML = this.formatMetafieldValue(value);
        this.styleField(this.infoElement);
        this.infoElement.removeAttribute('hidden');
        this.infoElement.scrollTop = 0; // ✨ Diese Zeile zurücksetzen ✨
      } else {
        this.infoElement.setAttribute('hidden', '');
      }
    }
  }
}

customElements.define('product-info', ProductInfo);