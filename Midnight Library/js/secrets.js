/**
 * The Midnight Library — Secret Discoveries
 * Find 3 hidden celestial seals across the library to unlock "The Thirteenth Hour".
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'midnight_library_seals_v1';

  const Secrets = {
    found: new Set(),
    toastTimer: null,
    onUnlock: null,

    init(options) {
      this.onUnlock = (options && options.onUnlock) || null;
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        if (Array.isArray(saved)) saved.forEach((id) => this.found.add(id));
      } catch (e) {
        // Ignore storage failures
      }

      document.querySelectorAll('[data-secret-seal]').forEach((btn) => {
        const id = btn.dataset.secretSeal;
        if (this.found.has(id)) btn.classList.add('is-discovered');
        btn.addEventListener('click', () => this.discover(id, btn.dataset.sealHint || 'A hidden rune awakens.'));
      });

      this._syncUI();
    },

    discover(sealId, message) {
      const already = this.found.has(sealId);
      this.found.add(sealId);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(this.found)));
      } catch (e) {
        // Ignore storage failures
      }

      const el = document.querySelector(`[data-secret-seal="${sealId}"]`);
      if (el) el.classList.add('is-discovered');

      this._syncUI();

      if (!already) {
        if (this.found.size >= 3) {
          this._showToast('✦ All 3 Celestial Seals gathered! "The Thirteenth Hour" is now unlocked.');
          if (this.onUnlock) this.onUnlock();
        } else {
          this._showToast(`✧ Seal discovered (${this.found.size}/3): ${message}`);
        }
      } else {
        this._showToast(`Seal already awakened (${this.found.size}/3 found).`);
      }
    },

    isUnlocked() {
      return this.found.size >= 3;
    },

    _syncUI() {
      const count = Math.min(3, this.found.size);
      const countEl = document.getElementById('seals-count');
      if (countEl) countEl.textContent = `${count} / 3`;

      const pillEl = document.getElementById('seals-pill');
      if (pillEl) pillEl.classList.toggle('is-complete', count >= 3);

      const vaultLocked = document.getElementById('secret-vault-locked');
      const vaultOpen = document.getElementById('secret-vault-unlocked');
      if (vaultLocked && vaultOpen) {
        vaultLocked.classList.toggle('is-hidden', count >= 3);
        vaultOpen.classList.toggle('is-hidden', count < 3);
      }
    },

    _showToast(text) {
      const toast = document.getElementById('library-toast');
      if (!toast) return;
      toast.textContent = text;
      toast.classList.add('is-visible');
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        toast.classList.remove('is-visible');
      }, 4200);
    }
  };

  global.MidnightLibrary = global.MidnightLibrary || {};
  global.MidnightLibrary.Secrets = Secrets;
})(window);
