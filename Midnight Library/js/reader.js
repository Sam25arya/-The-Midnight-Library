/**
 * The Midnight Library — Interactive Story Reader
 * Book-cover presentation, page-turn transitions, progress tracking, bookmarking, and branching endings.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'midnight_library_bookmark_v1';

  const Reader = {
    modal: null,
    coverStage: null,
    pagesStage: null,
    currentBook: null,
    chapterIndex: 0,
    chosenEndingId: null,
    isOpen: false,
    onBookmarkChange: null,

    init(options) {
      this.onBookmarkChange = (options && options.onBookmarkChange) || null;
      this.modal = document.getElementById('story-reader-modal');
      if (!this.modal) return;

      this.coverStage = document.getElementById('reader-cover-stage');
      this.pagesStage = document.getElementById('reader-pages-stage');

      document.getElementById('reader-close').addEventListener('click', () => this.close());
      this.modal.addEventListener('click', (e) => {
        if (e.target === this.modal) this.close();
      });
      document.addEventListener('keydown', (e) => {
        if (!this.isOpen) return;
        if (e.key === 'Escape') this.close();
        if (e.key === 'ArrowRight') this.nextChapter();
        if (e.key === 'ArrowLeft') this.prevChapter();
      });

      document.getElementById('reader-open-book-btn').addEventListener('click', () => this.enterPages());
      document.getElementById('reader-prev-btn').addEventListener('click', () => this.prevChapter());
      document.getElementById('reader-next-btn').addEventListener('click', () => this.nextChapter());
      document.getElementById('reader-bookmark-btn').addEventListener('click', () => this.toggleBookmark());
      document.getElementById('reader-choices').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-choice-id]');
        if (!btn) return;
        this.selectChoice(btn.dataset.choiceId);
      });
    },

    openBook(bookId, startChapter, endingId) {
      const books = (global.MidnightLibrary && global.MidnightLibrary.Data && global.MidnightLibrary.Data.BOOKS) || {};
      const book = books[bookId];
      if (!book || !this.modal) return;

      this.currentBook = book;
      this.chapterIndex = typeof startChapter === 'number' ? startChapter : 0;
      this.chosenEndingId = endingId || null;
      this.isOpen = true;

      // Populate Cover Stage
      document.getElementById('reader-cover-img').src = book.coverImage;
      document.getElementById('reader-cover-img').alt = book.title + ' book cover';
      document.getElementById('reader-cover-wing').textContent = book.wingName + ' · ' + book.genre;
      document.getElementById('reader-cover-title').textContent = book.title;
      document.getElementById('reader-cover-author').textContent = 'By ' + book.author;
      document.getElementById('reader-cover-blurb').textContent = book.blurb;

      this.modal.classList.add('is-open');
      this.modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';

      if (typeof startChapter === 'number' && startChapter > 0) {
        this.enterPages(true);
      } else {
        this.coverStage.classList.remove('is-hidden', 'is-turning');
        this.pagesStage.classList.add('is-hidden');
      }

      this._syncBookmarkButton();
    },

    enterPages(skipFlip) {
      if (!this.coverStage || !this.pagesStage) return;
      if (skipFlip) {
        this.coverStage.classList.add('is-hidden');
        this.pagesStage.classList.remove('is-hidden');
        this._renderPage();
        return;
      }
      this.coverStage.classList.add('is-turning');
      setTimeout(() => {
        this.coverStage.classList.add('is-hidden');
        this.coverStage.classList.remove('is-turning');
        this.pagesStage.classList.remove('is-hidden');
        this._renderPage('forward');
      }, 340);
    },

    _renderPage(direction) {
      if (!this.currentBook) return;
      const book = this.currentBook;
      const totalChapters = book.chapters.length + 1; // +1 for ending page
      const isEnding = this.chapterIndex >= book.chapters.length;

      const sheet = document.getElementById('reader-page-sheet');
      if (direction && sheet) {
        sheet.classList.remove('turn-forward', 'turn-back');
        void sheet.offsetWidth;
        sheet.classList.add(direction === 'back' ? 'turn-back' : 'turn-forward');
      }

      document.getElementById('reader-book-mini-title').textContent = book.title;
      const thumb = document.getElementById('reader-mini-cover');
      if (thumb) {
        thumb.src = book.coverImage;
        thumb.alt = book.title;
      }

      const chapterEl = document.getElementById('reader-chapter-label');
      const headingEl = document.getElementById('reader-chapter-heading');
      const bodyEl = document.getElementById('reader-story-text');
      const choicesEl = document.getElementById('reader-choices');
      const prevBtn = document.getElementById('reader-prev-btn');
      const nextBtn = document.getElementById('reader-next-btn');

      if (!isEnding) {
        const ch = book.chapters[this.chapterIndex];
        chapterEl.textContent = ch.label;
        headingEl.textContent = ch.heading;
        bodyEl.innerHTML = this._formatParagraphs(ch.text);

        if (ch.isChoicePoint && ch.choices) {
          choicesEl.innerHTML =
            '<p class="choice-prompt">Your choice shapes the final chapter:</p>' +
            '<div class="choice-grid">' +
            ch.choices
              .map(
                (c) =>
                  `<button class="btn choice-btn ${this.chosenEndingId === c.id ? 'is-selected' : ''}" data-choice-id="${c.id}">
                    <span class="choice-label">${c.label}</span>
                    <small class="choice-hint">${c.hint}</small>
                  </button>`
              )
              .join('') +
            '</div>';
          nextBtn.style.display = this.chosenEndingId ? '' : 'none';
        } else {
          choicesEl.innerHTML = '';
          nextBtn.style.display = '';
        }
      } else {
        const endKey = this.chosenEndingId || Object.keys(book.endings)[0];
        const ending = book.endings[endKey];
        chapterEl.textContent = ending.label;
        headingEl.textContent = ending.heading;
        bodyEl.innerHTML =
          this._formatParagraphs(ending.text) +
          '<p class="story-fin">✦ THE END — <em>The Midnight Library remembers your path.</em> ✦</p>';
        choicesEl.innerHTML =
          '<div class="choice-grid"><button class="btn" id="reader-restart-btn">Read another wing ↗</button></div>';
        document.getElementById('reader-restart-btn').addEventListener('click', () => {
          this.close();
          const oracle = document.getElementById('oracle');
          if (oracle) oracle.scrollIntoView({ behavior: 'smooth' });
        });
        nextBtn.style.display = 'none';
      }

      prevBtn.disabled = this.chapterIndex === 0;
      const pct = Math.round(((this.chapterIndex + 1) / totalChapters) * 100);
      document.getElementById('reader-progress-fill').style.width = pct + '%';
      document.getElementById('reader-progress-text').textContent = `Page ${this.chapterIndex + 1} of ${totalChapters} · ${pct}%`;
      this._syncBookmarkButton();
    },

    _formatParagraphs(raw) {
      return raw
        .split('\n\n')
        .map((p) => {
          const formatted = p.replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
          return `<p>${formatted}</p>`;
        })
        .join('');
    },

    selectChoice(choiceId) {
      this.chosenEndingId = choiceId;
      this.chapterIndex = this.currentBook.chapters.length;
      this._renderPage('forward');
    },

    nextChapter() {
      if (!this.currentBook) return;
      const ch = this.currentBook.chapters[this.chapterIndex];
      if (ch && ch.isChoicePoint && !this.chosenEndingId) return;
      if (this.chapterIndex < this.currentBook.chapters.length) {
        this.chapterIndex++;
        this._renderPage('forward');
      }
    },

    prevChapter() {
      if (!this.currentBook || this.chapterIndex <= 0) return;
      this.chapterIndex--;
      this._renderPage('back');
    },

    getBookmark() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    },

    toggleBookmark() {
      if (!this.currentBook) return;
      const existing = this.getBookmark();
      const isSame = existing && existing.bookId === this.currentBook.id && existing.chapterIndex === this.chapterIndex;

      try {
        if (isSame) {
          localStorage.removeItem(STORAGE_KEY);
        } else {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
              bookId: this.currentBook.id,
              title: this.currentBook.title,
              chapterIndex: this.chapterIndex,
              chosenEndingId: this.chosenEndingId
            })
          );
        }
      } catch (e) {
        // Ignore storage errors in private browsing
      }
      this._syncBookmarkButton();
      if (this.onBookmarkChange) this.onBookmarkChange(this.getBookmark());
    },

    _syncBookmarkButton() {
      const btn = document.getElementById('reader-bookmark-btn');
      if (!btn || !this.currentBook) return;
      const bm = this.getBookmark();
      const active = bm && bm.bookId === this.currentBook.id && bm.chapterIndex === this.chapterIndex;
      btn.classList.toggle('is-bookmarked', Boolean(active));
      btn.textContent = active ? '★ Bookmarked' : '☆ Bookmark Page';
    },

    close() {
      if (!this.modal) return;
      this.isOpen = false;
      this.modal.classList.remove('is-open');
      this.modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  };

  global.MidnightLibrary = global.MidnightLibrary || {};
  global.MidnightLibrary.Reader = Reader;
})(window);
