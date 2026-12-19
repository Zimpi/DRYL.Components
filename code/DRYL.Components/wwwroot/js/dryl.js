// wwwroot/js/dryl.js — DRYL JS interop, namespaced under window.dryl.

window.dryl = window.dryl || {};

/* Shared prefers-reduced-motion check — used by dryl.motion and
   dryl.morph so both honour the user's setting identically. */
window.dryl.reduced = () =>
    !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/* --------------------------------------------------------------
 * Input echo guard — keeps fast typing intact on a slow circuit.
 *
 * A live-bound field renders as value="@Current" + @oninput, so every
 * keystroke makes a round trip and the server writes its own copy of
 * the text back into the element. Whatever was typed while that copy
 * was in flight gets overwritten — the character shows up, then
 * vanishes, and the next keystroke builds on the damaged text. Over a
 * real network "generiere mir folgende View" arrives as "geneilew".
 *
 * The fix: remember every value the element itself reported, and drop
 * a write that repeats one of them while newer local input exists —
 * that write is a late echo of an older keystroke and has nothing to
 * say. Anything else (a programmatic set, a clear-after-send, a
 * server-side correction) is not in the list and is applied as usual.
 *
 * Entries expire after ECHO_TTL so a late correction that happens to
 * match something typed a while ago still lands, and the list is
 * cleared whenever the server does write, and on blur.
 *
 * Opt in per element with data-dryl-input; the guard installs itself
 * on first focus, so nothing pays for it until a field is used.
 * -------------------------------------------------------------- */
window.dryl.inputs = (() => {
    const STATE = '__drylEchoGuard';
    const ECHO_TTL = 1500;  // ms a local value outranks the server's copy
    const MAX_PENDING = 64;

    function prune(state, now) {
        const p = state.pending;
        while (p.length && now - p[0].t > ECHO_TTL) p.shift();
        if (p.length > MAX_PENDING) p.splice(0, p.length - MAX_PENDING);
    }

    /* Every value the element locally held, in order — typed, or written by
       one of our own scripts (the input mask rewrites the field on each
       keystroke). Applied writes are recorded too: dropping the history
       there would let the next stale echo through, which is exactly how a
       masked field still lost digits. */
    function record(state, v) {
        const now = performance.now();
        const last = state.pending[state.pending.length - 1];
        if (last && last.v === v) last.t = now;
        else state.pending.push({ v: v, t: now });
        prune(state, now);
    }

    /* Shadow the element's own value property. Blazor assigns through
       this property (never setAttribute), so this is the one seam every
       server write has to pass. */
    function install(el) {
        if (!el || el[STATE]) return;
        const proto = (el instanceof HTMLTextAreaElement)
            ? HTMLTextAreaElement.prototype
            : HTMLInputElement.prototype;
        const own = Object.getOwnPropertyDescriptor(proto, 'value');
        if (!own || !own.get || !own.set) return;

        const state = { pending: [] };
        el[STATE] = state;

        Object.defineProperty(el, 'value', {
            configurable: true,
            get() { return own.get.call(this); },
            set(v) {
                prune(state, performance.now());

                // Already there — nothing to write, we have simply caught up.
                if (own.get.call(this) === v) { record(state, v); return; }

                const i = state.pending.findIndex(p => p.v === v);
                if (i >= 0 && i < state.pending.length - 1) {
                    // A value the field already held, with newer local input
                    // behind it: a stale echo. Drop it and everything older.
                    state.pending.splice(0, i + 1);
                    return;
                }

                own.set.call(this, v);
                record(state, v);
            }
        });
    }

    if (!window.__drylInputGuardBound) {
        window.__drylInputGuardBound = true;

        document.addEventListener('focusin', (e) => {
            const t = e.target;
            if (t instanceof Element && t.matches('[data-dryl-input]')) install(t);
        }, true);

        // Bubble phase on purpose: element-level handlers (the input mask
        // rewrites el.value) have already run, so what we record is exactly
        // what the server is about to receive.
        document.addEventListener('input', (e) => {
            const state = e.target && e.target[STATE];
            if (state) record(state, e.target.value);
        });

        document.addEventListener('focusout', (e) => {
            const state = e.target && e.target[STATE];
            if (state) state.pending.length = 0;
        }, true);
    }

    return { install };
})();

/* --------------------------------------------------------------
 * Storage — thin wrapper over localStorage used by DrylTable's
 * PersistStateKey. Returns null on any access failure (private
 * browsing, quota, disabled storage) so the C# side can fall back
 * to defaults without observing exceptions.
 * -------------------------------------------------------------- */
window.dryl.storage = {
    get(key) {
        try { return window.localStorage.getItem(key); }
        catch (_) { return null; }
    },
    set(key, value) {
        try { window.localStorage.setItem(key, value); }
        catch (_) { /* quota or disabled — silently ignore */ }
    },
    remove(key) {
        try { window.localStorage.removeItem(key); }
        catch (_) { /* ignore */ }
    }
};

/* --------------------------------------------------------------
 * Spotlight — track cursor on a card and expose the position via
 * CSS custom properties (--mx / --my). dryl.css picks them up to
 * render the spotlight glow.
 * -------------------------------------------------------------- */
window.dryl.spotlight = {
    track(el) {
        if (!el || el.__drylSpot) return;
        const onMove = (e) => {
            const r = el.getBoundingClientRect();
            el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            el.style.setProperty('--my', (e.clientY - r.top) + 'px');
        };
        el.addEventListener('mousemove', onMove);
        el.__drylSpot = onMove;
    },
    untrack(el) {
        if (!el || !el.__drylSpot) return;
        el.removeEventListener('mousemove', el.__drylSpot);
        delete el.__drylSpot;
    }
};

/* --------------------------------------------------------------
 * Expansion — the pointer's side of DrylExpansion's seam (I42). The
 * click writes where the seam starts (--seam-x on the body) and the
 * mouse where the hover light sits (--spot-x on the header). Both are
 * delegated from the document, so a panel needs no interop of its own
 * and there is nothing to dispose. Blazor renders no style on either
 * element, so what is written here survives its renders.
 * -------------------------------------------------------------- */
window.dryl.expansion = (() => {
    const HEADER = '.expansion-header';
    let lit = null, frame = 0, x = 0;

    function headerFrom(e) {
        return e.target instanceof Element ? e.target.closest(HEADER) : null;
    }

    function move(e) {
        x = e.clientX;
        if (frame) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            if (!lit) return;
            lit.style.setProperty('--spot-x', (x - lit.getBoundingClientRect().left) + 'px');
            if (!lit.hasAttribute('data-spot')) lit.setAttribute('data-spot', '');
        });
    }

    function release() {
        if (!lit) return;
        lit.removeEventListener('pointermove', move);
        lit.removeEventListener('pointerleave', release);
        lit.removeAttribute('data-spot');
        lit = null;
    }

    function over(e) {
        if (e.pointerType !== 'mouse') return;
        const header = headerFrom(e);
        if (!header || header === lit) return;
        release();
        lit = header;
        lit.addEventListener('pointermove', move, { passive: true });
        lit.addEventListener('pointerleave', release);
    }

    // A click from the keyboard (detail 0) has no point: the seam starts in the middle.
    function click(e) {
        const header = headerFrom(e);
        const body = header?.nextElementSibling;
        if (!body) return;
        const left = body.getBoundingClientRect().left;
        body.style.setProperty('--seam-x', e.detail > 0 ? (e.clientX - left) + 'px' : '50%');
    }

    if (!window.__drylExpansionBound) {
        window.__drylExpansionBound = true;
        document.addEventListener('pointerover', over, { capture: true, passive: true });
        document.addEventListener('click', click, true);
    }

    return { release };
})();

/* --------------------------------------------------------------
 * Download — client-side file download via a Blob URL. Used by
 * DrylTable's CSV export. No npm: builds a Blob, clicks a transient
 * <a download>, then revokes the URL. The C# caller is responsible for
 * any BOM (DrylTable prepends a UTF-8 BOM so Excel reads it correctly).
 * -------------------------------------------------------------- */
window.dryl.download = {
    text(filename, content, mime) {
        const blob = new Blob([content], {
            type: (mime || 'text/plain') + ';charset=utf-8;'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename || 'download.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    },
    csv(filename, content) {
        this.text(filename || 'export.csv', content, 'text/csv');
    }
};

/* --------------------------------------------------------------
 * dryl.clipboard — copy text to the system clipboard.
 *   Prefers the async Clipboard API; falls back to a hidden
 *   <textarea> + execCommand for non-secure contexts. Returns a
 *   boolean so the caller can show copied/failed feedback.
 * -------------------------------------------------------------- */
window.dryl.clipboard = {
    async copy(text) {
        text = text ?? '';
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return true;
            }
        } catch { /* fall through to legacy path */ }

        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.top = '-9999px';
            ta.setAttribute('readonly', '');
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand('copy');
            document.body.removeChild(ta);
            return ok;
        } catch {
            return false;
        }
    }
};

/* --------------------------------------------------------------
 * Modal — body scroll lock, focus trap and ESC handling for
 * DrylDialog / DrylDialogProvider.
 *
 * Islands: a surface that floats above every dialog in the top layer
 * (DrylCanvasDock) and marks itself with data-dryl-modal-island stays
 * operable while a dialog is open — the mouse reaches it anyway, and
 * the keyboard reaches it through F6, the usual "next region" key.
 * F6 moves focus from the topmost dialog into the island and back to
 * where it left the dialog; Tab stays inside whichever of the two holds
 * focus, so the page behind the dialog is never reachable. Escape keeps
 * belonging to the dialog. Without an open dialog nothing here runs and
 * F6 is the browser's.
 * -------------------------------------------------------------- */
window.dryl.modal = (() => {
    const FOCUSABLE =
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), ' +
        'select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    let openCount = 0;
    const stack = [];   // attached layers, topmost last

    function islands() {
        return Array.from(document.querySelectorAll('[data-dryl-modal-island]'))
            .filter(el => el.getClientRects().length > 0);
    }

    // Where focus lands in an island: its text field if it has one (the dock is a
    // command bar — you go there to type), else its first focusable element.
    function islandTarget(island) {
        const items = focusable(island);
        return items.find(el => el.matches('textarea, input')) || items[0] || null;
    }

    function cycle(root, e) {
        const items = focusable(root);
        if (items.length === 0) return;
        const first = items[0], last = items[items.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
    }

    function onDocumentKeyDown(e) {
        if (stack.length === 0 || (e.key !== 'F6' && e.key !== 'Tab')) return;
        const top = stack[stack.length - 1];
        const state = top.__drylModal;
        const active = document.activeElement;
        const island = islands().find(i => i.contains(active));

        if (e.key === 'Tab') {
            // The dialog's own trap handles Tab inside the dialog; an island keeps its
            // own Tab ring, so Tab never walks out onto the page behind the dialog.
            if (island && state && state.trapFocus) cycle(island, e);
            return;
        }

        if (island) {
            const back = state && state.lastInside && state.lastInside.isConnected
                && top.contains(state.lastInside)
                ? state.lastInside
                : (focusable(top)[0] || top);
            e.preventDefault();
            back.focus();
            return;
        }

        const target = islands().map(islandTarget).find(Boolean);
        if (!target) return;   // nothing to jump to: F6 stays the browser's
        e.preventDefault();
        if (state && top.contains(active)) state.lastInside = active;
        target.focus();
    }

    function lockScroll() {
        if (openCount === 0) document.body.classList.add('dryl-scroll-locked');
        openCount++;
    }

    function unlockScroll() {
        openCount = Math.max(0, openCount - 1);
        if (openCount === 0) document.body.classList.remove('dryl-scroll-locked');
    }

    function focusable(root) {
        if (!root) return [];
        return Array.from(root.querySelectorAll(FOCUSABLE))
            .filter(el => el.offsetParent !== null || el === document.activeElement);
    }

    function attach(el, dotnetRef, options) {
        if (!el || el.__drylModal) return;

        const opts = options || {};
        const closeOnEscape = opts.closeOnEscape !== false;
        const trapFocus = opts.trapFocus !== false;
        const previouslyFocused = document.activeElement;

        const onKeyDown = (e) => {
            if (e.key === 'Escape' && closeOnEscape) {
                e.preventDefault();
                dotnetRef.invokeMethodAsync('OnEscape');
                return;
            }
            if (e.key === 'Tab' && trapFocus) {
                const items = focusable(el);
                if (items.length === 0) {
                    e.preventDefault();
                    return;
                }
                const first = items[0];
                const last = items[items.length - 1];
                const active = document.activeElement;
                if (e.shiftKey && (active === first || !el.contains(active))) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && (active === last || !el.contains(active))) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };

        el.addEventListener('keydown', onKeyDown);

        const state = { onKeyDown, previouslyFocused, focusTimer: 0, trapFocus, lastInside: null };
        el.__drylModal = state;
        if (stack.push(el) === 1) document.addEventListener('keydown', onDocumentKeyDown, true);
        // A detached or replaced attachment must not take focus on the next turn.
        state.focusTimer = setTimeout(() => {
            state.focusTimer = 0;
            if (el.__drylModal !== state || !el.isConnected) return;
            const items = focusable(el);
            if (items.length > 0) items[0].focus();
            else el.focus();
        }, 0);

        lockScroll();
    }

    function detach(el) {
        if (!el || !el.__drylModal) return;
        const { onKeyDown, previouslyFocused, focusTimer } = el.__drylModal;
        clearTimeout(focusTimer);
        el.removeEventListener('keydown', onKeyDown);
        delete el.__drylModal;
        const at = stack.indexOf(el);
        if (at >= 0) stack.splice(at, 1);
        if (stack.length === 0) document.removeEventListener('keydown', onDocumentKeyDown, true);
        unlockScroll();
        // Only hand focus back if it is still inside this dialog (or was lost
        // to the body) — a follow-up dialog may already own it, and stealing
        // it back would break that dialog's focus trap.
        const active = document.activeElement;
        // Focus in an island (the dock) is not ours: the user is working there — typing
        // while the assistant closes the map — and must not be yanked out of it.
        const focusIsOurs = !active || active === document.body || el.contains(active);
        if (focusIsOurs && previouslyFocused && typeof previouslyFocused.focus === 'function') {
            try { previouslyFocused.focus(); } catch (_) { /* element gone */ }
        }
    }

    return { attach, detach };
})();

/* --------------------------------------------------------------
 * Panel focus — shared by every dryl.popover consumer that wants the
 * focus inside its panel while it is open (dryl.menu, dryl.datepicker,
 * dryl.timepicker).
 *
 * Not on window: a lexical top-level const is visible to the modules in
 * this file and to nothing else, so this stays private and adds no API.
 *
 * into(panel, apply) — on open this runs BEFORE the panel is focusable:
 *   a consumer's OnAfterRenderAsync fires before its child DrylPopover's
 *   (Blazor runs parent before child), so the panel is still
 *   visibility:hidden — the .is-open[data-dryl-positioned] gate in
 *   DrylPopover.razor.css only opens once dryl.popover.open has placed
 *   it. focus() on a hidden element is silently a no-op, which left the
 *   panel open with focus still on the trigger and Escape (handled on
 *   the panel) never reaching the component. So: try, and if focus did
 *   not take, leave a one-shot request on the node for dryl.popover.open
 *   to apply at the moment it reveals the panel. The decision to focus
 *   stays with the consumer; only the timing belongs to the portal —
 *   other consumers (select, autocomplete) deliberately keep focus on
 *   their trigger and never leave a request.
 *   Whether focus landed is read back from the document rather than from
 *   the panel's styles, which keeps this honest about every reason a
 *   focus() can be a no-op, not just the one we know about.
 *
 * restore(panel, input) — the counterpart on close: focus lives in the
 *   panel now, and the panel is about to go away.
 * -------------------------------------------------------------- */
const drylPanelFocus = (() => {
    function into(panel, apply) {
        if (!panel) return;
        const attempt = () => {
            apply(panel);
            return panel.contains(document.activeElement);
        };
        if (!attempt()) panel.__drylPendingFocus = attempt;
    }

    // By the time this runs the panel is already hidden (Blazor dropped
    // .is-open in the render that closed it), so the browser has usually
    // moved focus to <body> — accept that, and the still-in-panel case.
    // Anything else means focus sits somewhere the user put it, and taking
    // it back would be a steal, so leave it. Reports whether it moved, so
    // the caller can drop a suppression it no longer needs.
    function restore(panel, input) {
        if (!input) return false;
        const active = document.activeElement;
        // Already there — a focus() would be a no-op and fire no focus event, so
        // reporting "moved" here would leave the caller's one-shot suppression
        // armed against the user's next, genuine focus.
        if (active === input) return false;
        const ours = !active || active === document.body
                     || (panel && panel.contains(active));
        if (!ours) return false;
        try { input.focus(); } catch (_) { return false; }
        return document.activeElement === input;
    }

    return { into, restore };
})();

/* --------------------------------------------------------------
 * Panel keys — the key policy for a focused popover panel, in the one
 * place that can see which element a key came from. Private, like
 * drylPanelFocus above, and used by dryl.datepicker and dryl.timepicker.
 *
 * Blazor's own @onkeydown:preventDefault cannot do this job: it takes a
 * value rendered *before* the key, so it is one render behind (measured —
 * off for the first key after opening, on for the key after an arrow). And
 * a .NET handler bound to the panel never learns which descendant was
 * focused, because KeyboardEventArgs carries no target. Both of the bugs
 * this exists for come straight out of those two facts:
 *
 *   - Enter/Space on a month chevron ran the calendar's "select the
 *     focused day" case, so paging a month committed a date and closed
 *     the picker. Here the target is visible: when a key lands on a
 *     control that activates on Enter/Space, the event is stopped at the
 *     panel and never reaches the .NET handler — the control's own click
 *     is the whole action. The panel's handler then only sees the keys
 *     that belong to the panel itself.
 *   - Tab left the panel entirely (portaled to <body>, so "the next tab
 *     stop" is the far end of the page) and stranded it open. Tab now
 *     cycles inside the panel. Escape stays the way out, on the panel and
 *     on the picker's input.
 *
 * navKeys: suppress the browser default for the arrows, Home/End and
 * paging. Both panels pass true, for the same reason from two directions:
 * the calendar consumes those keys itself and must not scroll the page as
 * well, and the time panel consumes none of them but would otherwise
 * scroll the page out from under an open dialog — its columns are
 * descendants of the focused panel, so they never receive that scroll.
 *
 * The listener is not removed: it holds nothing but the panel node it
 * lives on, so it dies with that node when Blazor discards the component.
 * -------------------------------------------------------------- */
const drylPanelKeys = (() => {
    const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]';
    const NAV = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
                 'Home', 'End', 'PageUp', 'PageDown'];
    // Elements that turn Enter/Space into a click of their own.
    const ACTIVATES = 'button, a[href], input, select, textarea';

    function tabbables(panel) {
        return Array.from(panel.querySelectorAll(FOCUSABLE)).filter(el =>
            !el.disabled && el.tabIndex >= 0 && el.getClientRects().length > 0);
    }

    function cycleTab(panel, e) {
        const items = tabbables(panel);
        if (!items.length) return;
        e.preventDefault();
        const i = items.indexOf(document.activeElement);
        const next = e.shiftKey
            ? items[(i <= 0 ? items.length : i) - 1]
            : items[(i + 1) % items.length];
        next?.focus();
    }

    function install(panel, navKeys) {
        if (!panel) return;

        // Two owners install this on the same node: DrylPopover, for any panel
        // whose role is dialog, and the pickers, which also need the navigation
        // keys swallowed. Refusing the second caller outright would make the
        // behaviour depend on which of them ran first — today the pickers win,
        // but only because a parent's OnAfterRenderAsync runs before its
        // child's, which is a guarantee about Blazor and not about this. So the
        // flag lives on the node and a later caller can raise it; nobody can
        // lower it, because a panel that needs the keys swallowed still does.
        if (panel.__drylPanelKeys) {
            if (navKeys) panel.__drylPanelKeysNav = true;
            return;
        }
        panel.__drylPanelKeysNav = !!navKeys;

        const onKey = (e) => {
            if (e.key === 'Tab') {
                cycleTab(panel, e);
                return;
            }
            if ((e.key === 'Enter' || e.key === ' ')
                && e.target !== panel && e.target.closest?.(ACTIVATES)) {
                // Let the control activate itself; keep the panel out of it.
                e.stopPropagation();
                return;
            }
            // Only the keys the panel really consumes lose their default —
            // never a bare modifier or a browser shortcut such as Ctrl+F,
            // which an unconditional preventDefault used to swallow.
            if (panel.__drylPanelKeysNav && !e.ctrlKey && !e.metaKey && !e.altKey
                && NAV.includes(e.key)) {
                e.preventDefault();
            }
        };
        panel.addEventListener('keydown', onKey);
        panel.__drylPanelKeys = onKey;
    }

    // Paired with install (CODE-05). dryl.popover calls this when it tears a
    // portal down, which is the only moment at which every owner of this
    // listener is done with the panel: both pickers re-install on each open.
    function uninstall(panel) {
        if (!panel || !panel.__drylPanelKeys) return;
        panel.removeEventListener('keydown', panel.__drylPanelKeys);
        delete panel.__drylPanelKeys;
        delete panel.__drylPanelKeysNav;
    }

    return { install, uninstall };
})();

/* --------------------------------------------------------------
 * Menu — click-outside detection and keyboard navigation for
 * DrylMenu. The .NET component owns open/close state; JS only
 * handles the DOM-level concerns (event listening, focus).
 * -------------------------------------------------------------- */
window.dryl.menu = (() => {
    const ITEMS = '[role="menuitem"]:not([disabled]):not([aria-disabled="true"])';

    function attach(anchor, dotnetRef) {
        if (!anchor || anchor.__drylMenu) return;

        // Capture-phase listener: fires before any child click handlers.
        const onDocClick = (e) => {
            if (!anchor.contains(e.target)) {
                dotnetRef.invokeMethodAsync('Close');
            }
        };

        document.addEventListener('pointerdown', onDocClick, true);
        anchor.__drylMenu = { onDocClick };
    }

    function detach(anchor) {
        if (!anchor || !anchor.__drylMenu) return;
        const { onDocClick } = anchor.__drylMenu;
        document.removeEventListener('pointerdown', onDocClick, true);
        delete anchor.__drylMenu;
    }

    // First item if there is one, else the panel itself. The hidden-panel
    // timing is handled by drylPanelFocus.into (see there).
    function focusPanel(panel) {
        drylPanelFocus.into(panel, p => {
            const first = p.querySelector(ITEMS);
            if (first) first.focus();
            else p.focus();
        });
    }

    function navigate(panel, direction) {
        if (!panel) return;
        const items = Array.from(panel.querySelectorAll(ITEMS));
        if (!items.length) return;
        const idx = items.indexOf(document.activeElement);
        let next;
        if (direction === 'first') {
            next = items[0];
        } else if (direction === 'last') {
            next = items[items.length - 1];
        } else if (direction === 'down') {
            next = items[idx < 0 ? 0 : Math.min(idx + 1, items.length - 1)];
        } else {
            next = items[idx < 0 ? items.length - 1 : Math.max(idx - 1, 0)];
        }
        next?.focus();
    }

    function focusTrigger(anchor) {
        if (!anchor) return;
        const sel = '.menu-trigger button:not([disabled]), .menu-trigger a, .menu-trigger [tabindex],'
                  + '.popover-trigger button:not([disabled]), .popover-trigger a, .popover-trigger [tabindex]';
        const btn = anchor.querySelector(sel);
        btn?.focus();
    }

    return { attach, detach, focusPanel, navigate, focusTrigger };
})();

/* --------------------------------------------------------------
 * Popover — portals an anchored panel to <body> and positions it
 * with position:fixed, so it escapes any ancestor that would clip
 * or re-anchor it: an overflow:hidden card, or the containing block
 * created by a backdrop-filter / transform on a glass surface.
 *
 *   open(anchor, panel, dotnetRef, opts)  — portal, position, listen
 *   close(anchor, panel)                  — restore the panel, clean up; a
 *                                           panel whose anchor has left the
 *                                           page fades out and is removed
 *   releaseFocus(anchor)                  — hand focus back to whatever had
 *                                           it before the panel took it, but
 *                                           only while focus is still inside
 *                                           the panel
 *   claimTrigger(anchor, role, open)      — put aria-haspopup / aria-expanded
 *                                           on the trigger, additively
 *
 * Blazor still owns the panel node. open() moves it with
 * document.body.appendChild and close() puts it back with
 * anchor.appendChild — no placeholder is left behind, and none is
 * needed: the panel wrapper is rendered whether the popover is open
 * or closed, so Blazor never structurally removes the node while JS
 * is holding it. What is conditional is only the panel's content.
 *
 * opts: { placement, matchWidth, closeOnOutside, role }
 *   placement — 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'
 *   role      — the panel's ARIA role, used for the trigger's aria-haspopup
 * -------------------------------------------------------------- */
window.dryl.popover = (() => {
    const GAP  = 4;   // matches --sp-1: gap between trigger and panel
    const EDGE = 4;   // min viewport inset when clamping
    const state = new WeakMap(); // anchor -> { panel, onScroll, onResize, onDocClick, trigger }
    const anchors = new WeakMap(); // portaled panel -> anchor, for a close that arrives after the anchor is gone

    // Re-inserting a node into the DOM resets scrollTop/scrollLeft on it and on
    // every scrollable descendant. So a portal built out of appendChild alone
    // does not move the panel — it moves the panel minus whatever scroll
    // position its content was holding, and says nothing about having done so.
    //
    // Measured on 2026-08-20 at /components/timepicker: DrylTimePicker scrolls
    // its hour and minute columns to the selected value from its own
    // OnAfterRenderAsync, which runs before ours, so the scroll lands while the
    // panel is still under the anchor. It succeeded — the columns went to 310
    // and 854 — and then open()'s appendChild put both back to 0, so a picker
    // bound to 14:30 opened showing 00 / 00 with the value it holds two hundred
    // pixels out of sight. Note what this is NOT: the panel is hidden at that
    // moment, and hidden was the cause of the sibling focus bug, but a hidden
    // element keeps its layout box and scrollIntoView works on it perfectly
    // well. Nothing was ineffective here; the portal threw the result away.
    //
    // Carrying the state across the move fixes the class rather than the call
    // site, which is why it lives here and not in a second parked-callback
    // channel next to __drylPendingFocus: that mechanism exists because focus()
    // genuinely cannot work before the reveal, and none of that applies to a
    // scroll that already worked.
    function moveKeepingScroll(panel, move) {
        const carried = [];
        for (const el of [panel, ...panel.querySelectorAll('*')]) {
            // Reading is the cheapest scrollable test there is, and a zero is
            // not worth carrying — restoring it would be a no-op on a node the
            // move already zeroed.
            if (el.scrollTop || el.scrollLeft) carried.push([el, el.scrollTop, el.scrollLeft]);
        }
        move();
        for (const [el, top, left] of carried) {
            el.scrollTop = top;
            el.scrollLeft = left;
        }
    }

    /* Trigger ARIA state ------------------------------------------------
     * A trigger that opens a panel must announce it (aria-haspopup) and
     * report whether it is open (aria-expanded). Components that build their
     * own trigger markup — DrylSelect, DrylMultiSelect, both pickers,
     * DrylNotifications — already write both themselves. The ones composed
     * from plain buttons (DrylMenu, and therefore DrylSplitButton's caret)
     * cannot: the open state lives in DrylMenu, out of reach of the trigger
     * fragment's own render context.
     *
     * So the popover does it, strictly additively — and additively PER
     * ATTRIBUTE, because the two are orthogonal promises: naming a popup type
     * says what this control opens, reporting an open state says what it is
     * doing right now, and a consumer can make either promise without the
     * other. The library's own ThemeSwitcher on the docs site is exactly that
     * case: it writes aria-haspopup="dialog" and no aria-expanded. So each
     * attribute is claimed only where it is absent, each claim is marked on
     * the node separately, and only a claimed attribute is ever written again.
     * A consumer that keeps its own aria-expanded — as DrylSelect, both
     * pickers and DrylNotifications do — never has it touched, and nothing
     * here writes against Blazor's attribute diffing.
     *
     * The element is found by this module's OWN rule (see ariaTarget below),
     * deliberately not with the selector dryl.menu.focusTrigger uses. Two
     * differences, both about what ARIA describes rather than what focus
     * needs: a DISABLED button is
     * included, because aria-haspopup describes the control, not its momentary
     * operability — a disabled caret still is the thing that opens the menu,
     * and excluding it would leave it permanently silent, since a disabled
     * trigger can never be opened to be claimed later. And tabindex="-1" is
     * excluded, because that is the programmatic-focus marker decorative nodes
     * carry; a <span tabindex="-1"> ahead of the real button would otherwise
     * take the attributes instead of it. focusTrigger's own selector is left
     * alone: which element focus should return to is a different question.
     *
     * claimTrigger runs at the popover's FIRST RENDER, not only on open.
     * aria-haspopup exists for the state before the panel is opened: it is
     * what tells a screen-reader user that this button unfolds something. An
     * attribute that appeared only after the first open would announce the
     * fact at the moment the user had already discovered it — and it would
     * leave DrylMenu out of step with DrylSelect and the pickers, which carry
     * theirs from the first render. Opening re-claims (a trigger rebuilt in
     * the meantime is a fresh node with no attributes and no owner marks), so
     * the two entry points are one function called twice, not two rules. */
    const OWNS_HASPOPUP = '__drylTriggerHasPopup';
    const OWNS_EXPANDED = '__drylTriggerExpanded';
    const ARIA_CANDIDATE = 'button, a, [tabindex]:not([tabindex="-1"])';
    // Only roles aria-haspopup actually defines. An unknown or absent panel
    // role means we stay silent rather than claim a popup type that is not true.
    const HASPOPUP_ROLES = ['menu', 'listbox', 'tree', 'grid', 'dialog'];

    /* Which element inside the trigger is THE trigger.
     *
     * Two rules, in order. An element that already carries aria-haspopup has
     * named itself the trigger, and it wins outright — that is how DrylSelect's
     * and DrylMultiSelect's own containers are recognised even when they are
     * disabled and have dropped their tabindex. Otherwise the SHALLOWEST
     * candidate wins, because a control nested deeper is a part of the trigger
     * rather than the trigger: a multiselect's chip has a remove button inside
     * the trigger container, and a plain document-order query hands the
     * attributes to that button as soon as the container itself stops matching.
     * (Measured on /components/multiselect: the disabled example's anchor
     * resolves to .chip-remove that way. Nothing is written there today, but
     * the wrong node was being selected.) */
    function ariaTarget(anchor) {
        const scope = anchor.querySelector('.popover-trigger, .menu-trigger') || anchor;
        const named = scope.querySelector('[aria-haspopup]');
        if (named) return named;
        let best = null, bestDepth = Infinity;
        for (const el of scope.querySelectorAll(ARIA_CANDIDATE)) {
            let depth = 0;
            for (let n = el; n && n !== scope; n = n.parentElement) depth++;
            if (depth < bestDepth) { best = el; bestDepth = depth; }
        }
        return best;
    }

    function claimTrigger(anchor, role, open) {
        if (!anchor || HASPOPUP_ROLES.indexOf(role) < 0) return null;
        const el = ariaTarget(anchor);
        if (!el) return null;
        // Two independent claims — see the note above.
        if (!el[OWNS_HASPOPUP] && !el.hasAttribute('aria-haspopup')) {
            el[OWNS_HASPOPUP] = true;
            el.setAttribute('aria-haspopup', role);
        }
        if (!el[OWNS_EXPANDED] && !el.hasAttribute('aria-expanded')) {
            el[OWNS_EXPANDED] = true;
        }
        if (el[OWNS_EXPANDED]) el.setAttribute('aria-expanded', open ? 'true' : 'false');
        return el;
    }

    function releaseTrigger(el) {
        // aria-haspopup stays — the trigger still opens a panel while closed.
        if (el && el[OWNS_EXPANDED]) el.setAttribute('aria-expanded', 'false');
    }

    function place(anchor, panel, placement, matchWidth) {
        const a = anchor.getBoundingClientRect();
        if (matchWidth) panel.style.width = a.width + 'px';

        // Measure in the final (body) context, after any width is applied.
        const ph = panel.offsetHeight;
        const pw = panel.offsetWidth;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const onTop = placement.startsWith('top');

        let top  = onTop ? (a.top - ph - GAP) : (a.bottom + GAP);
        let left = placement.endsWith('end') ? (a.right - pw) : a.left;

        // Flip to the opposite side only if the preferred side overflows
        // the viewport and the opposite side has room.
        if (onTop && top < EDGE && (a.bottom + GAP + ph) <= vh) {
            top = a.bottom + GAP;
        } else if (!onTop && (top + ph) > (vh - EDGE) && (a.top - GAP - ph) >= EDGE) {
            top = a.top - ph - GAP;
        }

        // Keep the panel inside the viewport horizontally.
        left = Math.max(EDGE, Math.min(left, vw - pw - EDGE));

        panel.style.top  = top + 'px';
        panel.style.left = left + 'px';

        writeMorphStart(anchor, panel, top, left, ph, top >= a.bottom);
    }

    /* The start shape of the morph (I30): the trigger's rectangle and radius as
     * a clip inset of the panel, plus the translate that lays the panel over
     * the trigger. DrylPopover.razor.css reads both in popover-morph-in and
     * popover-morph-out; nothing animates the properties themselves.
     *
     * Right and bottom are written against 100% rather than the panel's size,
     * and the translate only from the trigger's height and the gap, so a panel
     * whose content grows after it opened — a filter, the next month — still
     * leaves into the trigger it came from without being re-measured.
     *
     * Measured on the trigger slot, not the anchor: the anchor is the
     * consumer's to lay out, and a block-level one is as wide as its column
     * while the button in it is not (measured on /components/popover). */
    function writeMorphStart(anchor, panel, top, left, ph, below) {
        const slot = anchor.querySelector('.popover-trigger') || anchor;
        const a = slot.getBoundingClientRect();
        const x = a.left - left;
        const w = a.width;
        const h = a.height;
        const dy = below ? a.top - top : a.bottom - (top + ph);
        const r = triggerRadius(slot);
        const inset = below
            ? `inset(0px calc(100% - ${x + w}px) calc(100% - ${h}px) ${x}px round ${r}px)`
            : `inset(calc(100% - ${h}px) calc(100% - ${x + w}px) 0px ${x}px round ${r}px)`;
        panel.style.setProperty('--popover-morph-from', inset);
        panel.style.setProperty('--popover-morph-y', dy + 'px');
    }

    /* The trigger's corner radius. The trigger slot holds the consumer's own
     * control, sometimes wrapped (DrylMenu's .menu-trigger), so walk down the
     * single-child chain that fills the slot and take the first real radius. */
    function triggerRadius(slot) {
        let el = slot;
        for (let i = 0; el && i < 4; i++, el = el.firstElementChild) {
            const r = parseFloat(getComputedStyle(el).borderTopLeftRadius);
            if (r > 0) return r;
        }
        return 0;
    }

    function open(anchor, panel, dotnetRef, opts) {
        if (!anchor || !panel || state.has(anchor)) return;
        opts = opts || {};
        const placement      = opts.placement || 'bottom-start';
        const matchWidth     = !!opts.matchWidth;
        const closeOnOutside = opts.closeOnOutside !== false;

        // Portal to <body> so the panel escapes any ancestor overflow or
        // backdrop-filter/transform containing block (e.g. a glass card).
        // Blazor still owns this node — it lives in the always-rendered panel
        // wrapper and is never structurally removed, so moving it is safe.
        //
        // Hardening, not a fix for anything currently broken: re-parenting a
        // node blurs whatever was focused inside it, so carry that focus across
        // the move. No consumer hits this today (the panel is still hidden, and
        // therefore unfocusable, until the reveal below), but one that focuses
        // into its panel before the portal runs would otherwise lose it in
        // silence. Keep it — it is not the pending-focus mechanism below.
        // Only the capture belongs here: it has to read activeElement before
        // the move. The restore waits until after the reveal, further down.
        const focused = document.activeElement;
        const refocus = focused && panel.contains(focused);

        // Remember where focus was before the panel took it, so close() can
        // hand it back. Captured here, before anything moves: by the time the
        // panel is revealed a consumer may already have pulled focus into it.
        // A focus that was already inside the panel is not a return address.
        const returnFocus = (focused && focused !== document.body && !refocus) ? focused : null;

        moveKeepingScroll(panel, () => document.body.appendChild(panel));

        const reposition = () => place(anchor, panel, placement, matchWidth);
        reposition();
        // Reveal only now that it is correctly placed (see the two-key
        // .is-open[data-dryl-positioned] gate in DrylPopover.razor.css).
        //
        // An ATTRIBUTE and not a class, and the distinction is load-bearing:
        // Blazor renders this element's `class`, and every render rewrites the
        // whole attribute from its own render tree. A class added here survives
        // only until Blazor next touches class on this node — which it does the
        // moment the popover starts its exit animation, silently dropping the
        // second visibility key and with it the animation that needed it.
        // Blazor renders no data-* attribute on the panel, so this one is ours.
        panel.setAttribute('data-dryl-positioned', '');

        // Marks the length of the morph on the panel and on the anchor, so the
        // content fade and the trigger squeeze play on the open alone — content
        // rendered later must not replay them. Cleared when the morph ends (the
        // event bubbles from the consumer's surface when that is what morphs),
        // and in close() for a morph cut short. Reduced motion: no morph.
        let onMorphEnd = null;
        if (!window.dryl.reduced()) {
            panel.setAttribute('data-dryl-morphing', '');
            anchor.setAttribute('data-dryl-morphing', '');
            onMorphEnd = (e) => {
                if (!String(e.animationName).startsWith('popover-morph-in')) return;
                panel.removeAttribute('data-dryl-morphing');
                anchor.removeAttribute('data-dryl-morphing');
            };
            panel.addEventListener('animationend', onMorphEnd);
            panel.addEventListener('animationcancel', onMorphEnd);
        }

        // A panel that announces itself as a dialog is a container the user is
        // meant to work inside, and a portaled panel sits at the very end of
        // <body> — so Tab out of it lands at the far end of the page with the
        // panel still open. Cycle Tab within it instead. navKeys stays false:
        // this is about the tab order alone, and a generic dialog panel has no
        // claim on the arrows, Home/End or paging (the pickers ask for those
        // separately, on this same node). Only `dialog`: `menu` and `listbox`
        // panels belong to components that already answer Tab themselves, and
        // DrylMenu closes on it — two answers on one key is worse than one gap.
        //
        // The install above is only the second half. It binds to the PANEL, so
        // it sees nothing until focus is already inside — and the popover moves
        // focus nowhere on its own, so for a panel nobody focused into, Tab is
        // pressed on the TRIGGER and the panel is not in the way at all. That
        // was the finding: measured, Tab from the trigger walked straight on to
        // the page's next control with the panel still open behind it. So the
        // anchor gets the entry half: Tab moves into the panel, and the cycle
        // above keeps it there. In JS rather than in Blazor's
        // @onkeydown:preventDefault, which is applied with the NEXT render and
        // is therefore off for the first key after opening — the latch bug the
        // date picker was built on and had to be rebuilt without.
        let onAnchorTab = null;
        if (opts.role === 'dialog') {
            drylPanelKeys.install(panel, false);
            onAnchorTab = (e) => {
                if (e.key !== 'Tab' || e.shiftKey) return;   // back out the way they came
                if (panel.contains(e.target)) return;        // already inside; the panel's own cycle has it
                const first = panel.querySelector('a[href], button, input, select, textarea, [tabindex]');
                if (!first) return;
                e.preventDefault();
                first.focus();
            };
            anchor.addEventListener('keydown', onAnchorTab);
        }

        // Both focus moves belong AFTER the line above, because that is what
        // makes the panel focusable — restoring beside the appendChild would
        // call focus() on a still-hidden element, which is silently a no-op and
        // is the very failure this whole mechanism exists to avoid.
        //
        // Restore the carried-over focus first (see the hardening note above),
        // so that an explicit pending request still wins if there is one.
        if (refocus) focused.focus();

        // A consumer that asked to focus into the panel while it was still
        // hidden (DrylMenu, whose OnAfterRenderAsync runs before ours) parked
        // the request on the node; honour it now. One-shot: cleared before
        // running, and again in close() for the request that is never reached
        // because the popover closed.
        const pendingFocus = panel.__drylPendingFocus;
        if (pendingFocus) {
            delete panel.__drylPendingFocus;
            pendingFocus();
        }

        // Menus and option lists get the gliding ink (I38). After the focus
        // above, so the ink starts on the row that already has it.
        window.dryl.motion?.glideScan(panel);

        // Capture-phase scroll catches scrolling in any ancestor container.
        const onScroll = () => reposition();
        const onResize = () => reposition();
        window.addEventListener('scroll', onScroll, true);
        window.addEventListener('resize', onResize);

        let onDocClick = null;
        if (closeOnOutside) {
            // Outside = neither the trigger anchor nor the portaled panel.
            onDocClick = (e) => {
                if (!anchor.contains(e.target) && !panel.contains(e.target)) {
                    dotnetRef.invokeMethodAsync('Close');
                }
            };
            document.addEventListener('pointerdown', onDocClick, true);
        }

        anchors.set(panel, anchor);
        state.set(anchor, { panel, onScroll, onResize, onDocClick, onAnchorTab, onMorphEnd, returnFocus,
                            trigger: claimTrigger(anchor, opts.role, true) });
    }

    /* Hand focus back to whatever had it when the popover opened — but only
     * while focus is still inside the panel. That guard is the whole design: a
     * user who clicked or tabbed somewhere else has already decided where focus
     * belongs, and taking it back would overrule them. It is also what keeps
     * this from fighting the consumers that restore focus themselves — by the
     * time they are done, focus has left the panel and this does nothing.
     * One-shot: the address is cleared whether or not it was usable. */
    function releaseFocus(anchor) {
        const s = state.get(anchor);
        if (!s) return;
        const target = s.returnFocus;
        s.returnFocus = null;
        if (!target) return;
        const active = document.activeElement;
        if (!active || !s.panel.contains(active)) return;
        if (!target.isConnected) return;
        target.focus();
    }

    function close(anchor, panel) {
        // A disposed popover closes after Blazor has taken its markup off the
        // page, and Blazor resolves an ElementReference by querying the
        // document: the anchor arrives as null. The panel is still findable,
        // because the portal moved it out of the markup that was removed.
        anchor = anchor || anchors.get(panel);
        const s = state.get(anchor);
        if (!s) return;
        window.removeEventListener('scroll', s.onScroll, true);
        window.removeEventListener('resize', s.onResize);
        if (s.onDocClick) document.removeEventListener('pointerdown', s.onDocClick, true);
        if (s.onAnchorTab) anchor.removeEventListener('keydown', s.onAnchorTab);

        releaseTrigger(s.trigger);

        // Drop any focus request that open() never got to apply, so it cannot
        // fire later against a stale panel.
        delete s.panel.__drylPendingFocus;

        // Paired with the install in open() (CODE-05). Here rather than at the
        // start of the exit, because the panel is still on screen and still
        // keyboard-reachable while it fades.
        drylPanelKeys.uninstall(s.panel);
        window.dryl.motion?.glideRelease(s.panel);

        // Last resort for the focus return. The normal path is releaseFocus,
        // called from C# the moment the close is requested, so the user is not
        // left holding focus on a panel that is fading away. This catch-all is
        // for the closes that never go through it — a disposed component, a
        // portal torn down without a close request — where focus would
        // otherwise be dropped on <body> as the node is moved.
        releaseFocus(anchor);

        // Return the panel to its original slot (it is the anchor's last child)
        // and clear the styles/marker applied while portaled.
        // Without an anchor on the page there is no slot to return to.
        if (s.onMorphEnd) {
            s.panel.removeEventListener('animationend', s.onMorphEnd);
            s.panel.removeEventListener('animationcancel', s.onMorphEnd);
        }
        s.panel.removeAttribute('data-dryl-morphing');
        anchor.removeAttribute('data-dryl-morphing');
        anchors.delete(s.panel);
        if (!anchor.isConnected) {
            state.delete(anchor);
            leave(s.panel);
            return;
        }
        s.panel.removeAttribute('data-dryl-positioned');
        s.panel.style.top = '';
        s.panel.style.left = '';
        s.panel.style.width = '';
        s.panel.style.removeProperty('--popover-morph-from');
        s.panel.style.removeProperty('--popover-morph-y');
        // Symmetric with open() on purpose: this move resets the content's
        // scroll just as thoroughly, and a popover whose content the user
        // scrolled and then closed should re-open where they left it rather
        // than at the top. See moveKeepingScroll.
        moveKeepingScroll(s.panel, () => anchor.appendChild(s.panel));

        state.delete(anchor);
    }

    /* Take a panel off the page whose component is gone. It plays the same exit
     * as any other close — or the rest of it, if it was already leaving — and
     * cannot be reached meanwhile: nothing answers its events any more. */
    function leave(panel) {
        panel.inert = true;
        panel.classList.add('is-exiting');
        const exits = panel.getAnimations({ subtree: true })
            .filter(a => String(a.animationName).startsWith('popover-morph-out'));
        Promise.allSettled(exits.map(a => a.finished)).then(() => panel.remove());
    }

    return { open, close, releaseFocus, claimTrigger };
})();

/* --------------------------------------------------------------
 * Toast — auto-dismiss timer, entry, leave (DrylToastProvider).
 *
 * Timer: setTimeout rather than CSS animationend, so that Blazor re-renders
 * (which may patch the .toast-progress element) cannot reset it. The hover
 * pause is handled explicitly via mouseenter/mouseleave on the stable slot
 * element, in lockstep with the CSS animation-play-state pause of the bar.
 *
 * Motion runs as Web Animations on the existing tokens (--dur-*, --ease-out,
 * --ease-spring, and --ease-viscous for the shape morphs):
 *
 *   attach(slot, ref, origin) — takes the toast over and brings it in, and
 *     answers how it came:
 *       'origin'  — out of the origin element: the toast starts in that
 *                   element's shape and place and morphs into its own;
 *       'bell'    — no origin: out of the first visible [data-dryl-inbox]
 *                   (a service-driven DrylNotifications bell) as a capsule
 *                   around the icon, which flies in and unfolds;
 *       'capsule' — no origin and no bell: the capsule unfolds in place.
 *     Until attach sets data-dryl-entered on the slot the toast is hidden
 *     (dryl.css), so the entry never starts from a flash of the final toast.
 *   leave(slot, intoInbox) — plays the exit and closes the space the toast
 *     held so its neighbours glide; resolves 'inbox' when the toast folded
 *     into a capsule and flew into the bell, 'plain' when it shrank and
 *     faded where it stood.
 *   detach(slot) — drops the timer and listeners.
 *
 *   OnExpired — fired by setTimeout after the duration.
 * -------------------------------------------------------------- */
window.dryl.toast = (() => {
    const root = () => getComputedStyle(document.documentElement);
    function tokenMs(name, fallback) {
        const raw = root().getPropertyValue(name).trim();
        const ms = raw.endsWith('ms') ? parseFloat(raw) : raw.endsWith('s') ? parseFloat(raw) * 1000 : NaN;
        return isFinite(ms) && ms > 0 ? ms : fallback;
    }
    const easing = (name, fallback) => root().getPropertyValue(name).trim() || fallback;
    const motion = () => ({
        fast:    tokenMs('--dur-fast', 140),
        med:     tokenMs('--dur-med', 240),
        slow:    tokenMs('--dur-slow', 420),
        choreo:  tokenMs('--dur-choreo', 900),
        out:     easing('--ease-out', 'cubic-bezier(0.16, 1, 0.3, 1)'),
        spring:  easing('--ease-spring', 'cubic-bezier(0.34, 1.56, 0.64, 1)'),
        viscous: easing('--ease-viscous', 'cubic-bezier(0.45, 0.05, 0.15, 1)')
    });
    const reduced = () => window.dryl.reduced();

    // An element counts only while it is laid out and at least partly on screen.
    function onScreen(el) {
        if (!el || el.nodeType !== 1 || !el.isConnected) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 &&
            r.top < window.innerHeight && r.left < window.innerWidth;
    }
    function findBell() {
        for (const el of document.querySelectorAll('[data-dryl-inbox]')) {
            if (onScreen(el)) return el;
        }
        return null;
    }

    const radius = el => parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    const full = toast => `inset(0px 0px 0px 0px round ${radius(toast)}px)`;
    // The capsule: a circle around the icon chip (or the toast's first square
    // when it has no icon), in the toast's own coordinates.
    function capsule(toast) {
        const t = toast.getBoundingClientRect();
        const chip = toast.querySelector('.toast-icon-chip');
        let cx, cy, r;
        if (chip) {
            const c = chip.getBoundingClientRect();
            cx = c.left - t.left + c.width / 2;
            cy = c.top - t.top + c.height / 2;
            r = Math.max(c.width, c.height) / 2 + 7;
        } else {
            r = Math.min(t.height, 44) / 2;
            cx = cy = r;
        }
        const clip = `inset(${cy - r}px ${Math.max(0, t.width - cx - r)}px ${Math.max(0, t.height - cy - r)}px ${cx - r}px round ${r}px)`;
        return { cx, cy, clip };
    }
    const parts = toast => toast.querySelectorAll('.toast-content, .toast-close, .toast-progress');
    // Fade-ins hold only before they start (fill: backwards), so a hidden
    // progress bar (.is-hidden) is back under CSS control once they finish.
    function fadeIn(toast, delay, m) {
        parts(toast).forEach(p => p.animate([{ opacity: 0 }, { opacity: 1 }],
            { duration: m.med, delay, easing: m.out, fill: 'backwards' }));
    }
    function fadeOut(toast, m) {
        parts(toast).forEach(p => p.animate([{ opacity: 1 }, { opacity: 0 }],
            { duration: m.fast, easing: m.out, fill: 'forwards' }));
    }
    function nudge(bell, m) {
        bell.animate([
            { transform: 'none' },
            { transform: 'scale(0.86)', offset: 0.3 },
            { transform: 'scale(1.1)', offset: 0.6 },
            { transform: 'none' }
        ], { duration: m.slow, easing: m.out });
    }

    function fromOrigin(toast, origin, m) {
        const F = toast.getBoundingClientRect();
        const B = origin.getBoundingClientRect();
        const dx = B.left - F.left, dy = B.top - F.top;
        const start = `inset(0px ${Math.max(0, F.width - B.width)}px ${Math.max(0, F.height - B.height)}px 0px round ${radius(origin)}px)`;
        toast.animate([
            { transform: `translate(${dx}px, ${dy}px)`, clipPath: start, opacity: 0.5 },
            { transform: `translate(${dx * 0.15}px, ${dy * 0.35}px)`, clipPath: start, opacity: 1, offset: 0.45 },
            { transform: 'none', clipPath: full(toast), opacity: 1 }
        ], { duration: m.choreo, easing: m.viscous });
        fadeIn(toast, m.choreo * 0.6, m);
    }

    // One continuous flight under a single curve — the waypoint bends the
    // path but never stops it — then the capsule unfolds while it lands.
    function fromBell(toast, bell, m) {
        const cap = capsule(toast);
        const F = toast.getBoundingClientRect(), B = bell.getBoundingClientRect();
        const dx = (B.left + B.width / 2) - (F.left + cap.cx);
        const dy = (B.top + B.height / 2) - (F.top + cap.cy);
        toast.style.transformOrigin = `${cap.cx}px ${cap.cy}px`;
        nudge(bell, m);
        toast.animate([
            { transform: `translate(${dx}px, ${dy}px) scale(0.3)`, opacity: 0 },
            { transform: `translate(${dx * 0.3}px, ${dy * 0.55}px) scale(0.8)`, opacity: 1, offset: 0.4 },
            { transform: 'none', opacity: 1 }
        ], { duration: m.choreo, easing: m.out });
        const unfoldAt = m.choreo * 0.55;
        toast.animate([{ clipPath: cap.clip }, { clipPath: full(toast) }],
            { duration: m.slow, delay: unfoldAt, easing: m.spring, fill: 'backwards' });
        fadeIn(toast, unfoldAt + m.fast, m);
    }

    function fromCapsule(slot, toast, m) {
        const cap = capsule(toast);
        const host = slot.closest('.toast-host');
        const has = c => !!host && host.classList.contains(c);
        const center = has('is-top-center') || has('is-bottom-center');
        const left = has('is-top-left') || has('is-bottom-left');
        const from = center
            ? `translateY(${has('is-top-center') ? -24 : 24}px) scale(0.5)`
            : `translateX(${left ? -64 : 64}px) scale(0.5)`;
        toast.style.transformOrigin = `${cap.cx}px ${cap.cy}px`;
        toast.animate([
            { clipPath: cap.clip, transform: from, opacity: 0, easing: m.out },
            { clipPath: cap.clip, transform: 'none', opacity: 1, offset: 0.34, easing: m.spring },
            { clipPath: full(toast), transform: 'none', opacity: 1 }
        ], { duration: m.choreo });
        fadeIn(toast, m.choreo * 0.42, m);
    }

    function enter(slot, toast, origin) {
        const bell = onScreen(origin) ? null : findBell();
        const kind = onScreen(origin) ? 'origin' : bell ? 'bell' : 'capsule';
        slot.setAttribute('data-dryl-entered', '');
        const m = motion();
        if (reduced()) {
            toast.animate([{ opacity: 0 }, { opacity: 1 }], { duration: m.med, easing: m.out });
        } else if (kind === 'origin') {
            fromOrigin(toast, origin, m);
        } else if (kind === 'bell') {
            fromBell(toast, bell, m);
        } else {
            fromCapsule(slot, toast, m);
        }
        return kind;
    }

    function attach(slot, dotnetRef, origin) {
        if (!slot || slot.__drylToast) return null;
        const toast = slot.querySelector('.toast');
        if (!toast) return null;

        const state = {};
        slot.__drylToast = state;

        // Read the duration from the progress element's inline style.
        const progress = toast.querySelector('.toast-progress');
        let remaining  = 0;
        let startedAt  = 0;
        let timerId    = null;

        if (progress) {
            const m = (progress.getAttribute('style') || '')
                .match(/animation-duration:\s*([\d.]+)ms/);
            if (m) remaining = parseFloat(m[1]);
        }

        function startTimer() {
            if (remaining <= 0 || timerId !== null) return;
            startedAt = Date.now();
            timerId   = setTimeout(() => {
                timerId = null;
                if (slot.__drylToast !== state) return; // detached meanwhile
                Promise.resolve(dotnetRef.invokeMethodAsync('OnExpired')).catch(() => {});
            }, remaining);
        }

        function pauseTimer() {
            if (timerId === null) return;
            clearTimeout(timerId);
            timerId   = null;
            remaining = Math.max(0, remaining - (Date.now() - startedAt));
        }

        // Hover listeners on the stable slot element (not .toast, which can be patched).
        let onMouseEnter = () => {};
        let onMouseLeave = () => {};
        if (remaining > 0) {
            onMouseEnter = pauseTimer;
            onMouseLeave = startTimer;
            slot.addEventListener('mouseenter', onMouseEnter);
            slot.addEventListener('mouseleave', onMouseLeave);
            startTimer();
        }

        state.onMouseEnter = onMouseEnter;
        state.onMouseLeave = onMouseLeave;
        state.cancel = () => { clearTimeout(timerId); timerId = null; };

        return enter(slot, toast, origin);
    }

    // The space the toast held closes, so the neighbours glide into it. The
    // gap its flex parent puts beside it closes too, via a negative margin.
    function closeSpace(slot, m) {
        const host = slot.parentElement;
        const hasSibling = !!(slot.previousElementSibling || slot.nextElementSibling);
        const gap = host && hasSibling ? parseFloat(getComputedStyle(host).rowGap) || 0 : 0;
        const h = slot.getBoundingClientRect().height;
        slot.style.overflow = 'hidden';
        return slot.animate([
            { height: `${h}px`, marginBottom: '0px' },
            { height: '0px', marginBottom: `${-gap}px` }
        ], { duration: m.med, easing: m.out, fill: 'forwards' }).finished;
    }

    // Fold into the capsule, then fly it into the bell, which answers with a nudge.
    async function intoBell(toast, bell, m) {
        const cap = capsule(toast);
        toast.style.transformOrigin = `${cap.cx}px ${cap.cy}px`;
        fadeOut(toast, m);
        await toast.animate([{ clipPath: full(toast) }, { clipPath: cap.clip }],
            { duration: m.slow, easing: m.viscous, fill: 'forwards' }).finished;
        const F = toast.getBoundingClientRect(), B = bell.getBoundingClientRect();
        const dx = (B.left + B.width / 2) - (F.left + cap.cx);
        const dy = (B.top + B.height / 2) - (F.top + cap.cy);
        await toast.animate([
            { transform: 'none', opacity: 1 },
            { transform: `translate(${dx * 0.25}px, ${dy * 0.6}px) scale(0.75)`, opacity: 1, offset: 0.5 },
            { transform: `translate(${dx}px, ${dy}px) scale(0.3)`, opacity: 0 }
        ], { duration: m.slow, easing: m.viscous, fill: 'forwards' }).finished;
        nudge(bell, m);
    }

    async function leave(slot, intoInbox) {
        slot?.__drylToast?.cancel();
        const toast = slot?.querySelector('.toast');
        const bell = intoInbox ? findBell() : null;
        const outcome = bell ? 'inbox' : 'plain';
        if (!toast || !slot.isConnected) return outcome;
        const m = motion();
        try {
            if (reduced()) {
                await toast.animate([{ opacity: 1 }, { opacity: 0 }],
                    { duration: m.med, easing: m.out, fill: 'forwards' }).finished;
                return outcome;
            }
            if (bell) {
                await intoBell(toast, bell, m);
            } else {
                await toast.animate([
                    { opacity: 1, transform: 'none', filter: 'blur(0)' },
                    { opacity: 0, transform: 'scale(0.92) translateY(-6px)', filter: 'blur(3px)' }
                ], { duration: m.med, easing: m.out, fill: 'forwards' }).finished;
            }
            await closeSpace(slot, m);
        } catch (_) { /* an animation was cancelled — the toast is leaving anyway */ }
        return outcome;
    }

    function detach(slot) {
        if (!slot || !slot.__drylToast) return;
        const { onMouseEnter, onMouseLeave, cancel } = slot.__drylToast;
        cancel();
        slot.removeEventListener('mouseenter', onMouseEnter);
        slot.removeEventListener('mouseleave', onMouseLeave);
        delete slot.__drylToast;
    }

    return { attach, leave, detach };
})();

// ── Autocomplete helpers ──────────────────────────────────────────────────────
window.dryl.autocomplete = {
    scrollOptionIntoView(listbox, index) {
        if (!listbox) return;
        const items = listbox.querySelectorAll('[role="option"]');
        if (items[index]) items[index].scrollIntoView({ block: 'nearest' });
    }
};

// ── DatePicker helpers ────────────────────────────────────────────────────────
window.dryl.datepicker = {
    // Focus the given day cell. Until this went through drylPanelFocus.into the
    // call found its button and still did nothing, because the panel was not yet
    // revealed — and with focus left on the input, the panel's keydown handler
    // (Escape, arrows, Home/End, PageUp/PageDown, Enter) never got a key.
    focusDay(panel, dayNumber) {
        // navKeys: the calendar consumes the arrows, Home/End and paging.
        drylPanelKeys.install(panel, true);
        drylPanelFocus.into(panel, p => {
            const btn = p.querySelector(`[data-day="${dayNumber}"]`);
            if (btn) btn.focus();
            else p.focus();
        });
    },

    // Hand focus back to the input when the panel closes; returns whether it
    // actually moved (see drylPanelFocus.restore).
    restoreFocus(panel, input) {
        return drylPanelFocus.restore(panel, input);
    }
};

/* --------------------------------------------------------------
 * CommandPalette — global Ctrl+K hotkey + result list scrolling.
 *
 * attachGlobal(dotnetRef) — registers a document-level keydown
 *   listener for Ctrl+K (or Cmd+K on macOS). When triggered outside
 *   an input or textarea, calls dotnetRef.invokeMethodAsync('OnGlobalOpen').
 *   Uses a WeakMap so multiple DrylCommandPalette instances can
 *   coexist without duplicate or leaked listeners.
 *
 * detachGlobal(dotnetRef) — removes the listener for this ref.
 *
 * focusInput(inputEl) — focuses the search <input> via rAF so the
 *   browser has finished painting the overlay before focus is set.
 *
 * scrollItemIntoView(listEl, itemId) — scrolls the result row with
 *   the given id to the nearest visible edge.
 * -------------------------------------------------------------- */
window.dryl.commandpalette = (() => {
    const _listeners = new WeakMap();

    function attachGlobal(dotnetRef) {
        if (!dotnetRef || _listeners.has(dotnetRef)) return;
        const fn = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                const tag = document.activeElement?.tagName?.toLowerCase();
                if (tag === 'input' || tag === 'textarea') return;
                e.preventDefault();
                dotnetRef.invokeMethodAsync('OnGlobalOpen');
            }
        };
        document.addEventListener('keydown', fn);
        _listeners.set(dotnetRef, fn);
    }

    function detachGlobal(dotnetRef) {
        if (!dotnetRef) return;
        const fn = _listeners.get(dotnetRef);
        if (fn) {
            document.removeEventListener('keydown', fn);
            _listeners.delete(dotnetRef);
        }
    }

    function focusInput(inputEl) {
        if (!inputEl) return;
        requestAnimationFrame(() => { try { inputEl.focus(); } catch (_) {} });
    }

    function scrollItemIntoView(listEl, itemId) {
        if (!listEl || !itemId) return;
        listEl.querySelector(`#${CSS.escape(itemId)}`)?.scrollIntoView({ block: 'nearest' });
    }

    // Move the overlay to <body> so it is always in the root stacking context,
    // regardless of where <DrylCommandPalette> is placed in the DOM tree. The
    // backdrop sits in a DrylPresence wrapper (.cmd-layer) that plays the exit;
    // the wrapper is what moves, so the exit still has its element. Blazor
    // tracks elements by reference (not parent position), so it can still diff
    // and remove the element correctly after re-parenting.
    function portal(el) {
        if (!el) return;
        const node = el.parentElement?.classList.contains('cmd-layer') ? el.parentElement : el;
        if (node.parentNode === document.body) return;
        document.body.appendChild(node);
    }

    // Per open: Tab / Shift+Tab in the search field move between result groups
    // (Blazor cannot prevent the default conditionally, and the modal's focus trap
    // would otherwise take the key), ↑ / ↓ no longer jump the caret, and the end
    // of a leaving row's exit animation is reported so the row can be dropped.
    // Returns whether reduced motion is on: then rows leave at once.
    function attach(backdrop, input, dotnetRef) {
        if (input && !input.__drylCmdKeys) {
            const onKey = (e) => {
                if (e.key === 'Tab' && !e.altKey && !e.ctrlKey && !e.metaKey
                    && input.hasAttribute('data-cmd-groups')) {
                    e.preventDefault();
                    e.stopPropagation();
                    dotnetRef.invokeMethodAsync('OnGroupKey', e.shiftKey).catch(() => {});
                } else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !e.altKey) {
                    e.preventDefault();
                }
            };
            input.addEventListener('keydown', onKey);
            input.__drylCmdKeys = onKey;
        }
        if (backdrop && !backdrop.__drylCmdRows) {
            const onEnd = (e) => {
                if (!String(e.animationName).startsWith('cmd-row-out')) return;
                const key = e.target?.closest?.('[data-cmd-key]')?.getAttribute('data-cmd-key');
                if (key == null) return;
                dotnetRef.invokeMethodAsync('OnRowLeft', key).catch(() => {});
            };
            backdrop.addEventListener('animationend', onEnd);
            backdrop.addEventListener('animationcancel', onEnd);
            backdrop.__drylCmdRows = onEnd;
        }
        return window.dryl.reduced();
    }

    return { attachGlobal, detachGlobal, focusInput, scrollItemIntoView, portal, attach };
})();

// ── File Upload — drag-over visual feedback ──────────────────────────────────
window.dryl.fileupload = (() => {
    const _map = new WeakMap();

    function attach(el, dotnetRef) {
        if (!el) return;
        let counter = 0;

        function onDragEnter(e) {
            e.preventDefault();
            counter++;
            if (counter === 1) dotnetRef.invokeMethodAsync('SetDragActive', true);
        }
        function onDragLeave(e) {
            e.preventDefault();
            counter = Math.max(0, counter - 1);
            if (counter === 0) dotnetRef.invokeMethodAsync('SetDragActive', false);
        }
        function onDragOver(e) { e.preventDefault(); }
        function onDrop(e) {
            e.preventDefault();
            counter = 0;
            dotnetRef.invokeMethodAsync('SetDragActive', false);
        }

        el.addEventListener('dragenter', onDragEnter);
        el.addEventListener('dragleave', onDragLeave);
        el.addEventListener('dragover',  onDragOver);
        el.addEventListener('drop',      onDrop);

        _map.set(el, { onDragEnter, onDragLeave, onDragOver, onDrop });
    }

    function detach(el) {
        if (!el) return;
        const handlers = _map.get(el);
        if (!handlers) return;
        el.removeEventListener('dragenter', handlers.onDragEnter);
        el.removeEventListener('dragleave', handlers.onDragLeave);
        el.removeEventListener('dragover',  handlers.onDragOver);
        el.removeEventListener('drop',      handlers.onDrop);
        _map.delete(el);
    }

    return { attach, detach };
})();

// ── OTP — digit-box focus management and paste distribution ──────────────────
window.dryl.otp = (() => {
    const _map = new WeakMap();

    function getInputs(container) {
        return container ? Array.from(container.querySelectorAll('input')) : [];
    }

    function focusNext(container, idx) {
        const inputs = getInputs(container);
        if (idx + 1 < inputs.length) inputs[idx + 1].focus();
    }

    function focusPrev(container, idx) {
        const inputs = getInputs(container);
        if (idx > 0) inputs[idx - 1].focus();
    }

    function attach(container, dotnetRef) {
        if (!container) return;
        detach(container);

        const onPaste = (e) => {
            e.preventDefault();
            const text = (e.clipboardData || window.clipboardData).getData('text') || '';
            const inputs = getInputs(container);
            const digits = text.replace(/\D/g, '').split('').slice(0, inputs.length);
            // Fill inputs in the DOM immediately for visual feedback
            inputs.forEach((inp, i) => { inp.value = digits[i] ?? ''; });
            // Focus the first unfilled box (or last if all filled)
            const focusIdx = Math.min(digits.length, inputs.length - 1);
            inputs[focusIdx]?.focus();
            // Notify Blazor
            dotnetRef.invokeMethodAsync('SetDigits', digits);
        };

        /* Caret movement stays in the browser. Asking the server where to
           focus costs a full round trip, and until the answer arrives every
           further digit lands in the box the user has already left — a code
           typed at any speed came out as "16" over a slow connection. */
        const onInput = (e) => {
            const el = e.target;
            if (!(el instanceof HTMLInputElement) || el.value === '') return;
            const inputs = getInputs(container);
            const i = inputs.indexOf(el);
            if (i >= 0 && i + 1 < inputs.length) inputs[i + 1].focus();
        };

        const onKeyDown = (e) => {
            const el = e.target;
            if (!(el instanceof HTMLInputElement)) return;
            const inputs = getInputs(container);
            const i = inputs.indexOf(el);
            if (i < 0) return;

            if (e.key === 'Backspace' && el.value === '' && i > 0) {
                inputs[i - 1].focus();
            } else if (e.key === 'ArrowLeft' && i > 0) {
                e.preventDefault();
                inputs[i - 1].focus();
            } else if (e.key === 'ArrowRight' && i + 1 < inputs.length) {
                e.preventDefault();
                inputs[i + 1].focus();
            }
        };

        container.addEventListener('paste', onPaste);
        container.addEventListener('input', onInput);
        container.addEventListener('keydown', onKeyDown);
        _map.set(container, { onPaste, onInput, onKeyDown });
    }

    function detach(container) {
        if (!container) return;
        const h = _map.get(container);
        if (!h) return;
        container.removeEventListener('paste', h.onPaste);
        container.removeEventListener('input', h.onInput);
        container.removeEventListener('keydown', h.onKeyDown);
        _map.delete(container);
    }

    return { attach, detach, focusNext, focusPrev };
})();

// ── TimePicker — click-outside and scroll-to-active ──────────────────────────
window.dryl.timepicker = (() => {
    const _map = new WeakMap();

    function attach(anchor, dotnetRef) {
        if (!anchor) return;
        detach(anchor);

        const onClick = (e) => {
            if (!anchor.contains(e.target))
                dotnetRef.invokeMethodAsync('Close');
        };

        // Use setTimeout so the click that opened the panel is not immediately
        // caught by this listener.
        const timerId = setTimeout(() => {
            document.addEventListener('click', onClick, { capture: true });
        }, 0);

        _map.set(anchor, { onClick, timerId });
    }

    function detach(anchor) {
        if (!anchor) return;
        const h = _map.get(anchor);
        if (!h) return;
        clearTimeout(h.timerId);
        document.removeEventListener('click', h.onClick, { capture: true });
        _map.delete(anchor);
    }

    function scrollToActive(panel) {
        if (!panel) return;
        panel.querySelectorAll('.time-col').forEach(col => {
            const selected = col.querySelector('.is-selected');
            if (selected) selected.scrollIntoView({ block: 'nearest' });
        });
    }

    // Focus .time-panel — the popover's own panel node is what the caller
    // hands us, but the keydown handler (Escape, Enter) sits on .time-panel
    // inside it, and a key pressed on an ancestor never reaches it. Measured:
    // focusing the wrapper leaves Escape just as dead as focusing the input did.
    //
    // Deliberately not a cell: the columns have no notion of a current cell —
    // no roving tabindex, no arrow navigation, and .is-selected marks the
    // pending value, not a focus position. Focusing one cell out of sixty would
    // announce it as the user's place in a list they cannot navigate, and would
    // scroll its column to wherever that cell happens to sit.
    function focusPanel(panel) {
        // navKeys: the arrows and paging keys reach no column from here — the
        // columns are descendants of the focused .time-panel, not ancestors, so
        // the browser scrolls the nearest scrollable ancestor instead, which is
        // the document the portaled panel now hangs in. Measured: ArrowDown
        // scrolled the page 0 -> 40 and PageDown 0 -> 655 while both .time-col
        // scrollTops stayed 0, dragging the page out from under an open dialog.
        // So the keys are swallowed and do nothing, which is the right answer
        // for a role="dialog". Actually navigating the columns with the arrows
        // would be new behaviour and belongs in an idea and a spec, not in a
        // bugfix — it is left undone on purpose, not forgotten.
        drylPanelKeys.install(panel, true);
        drylPanelFocus.into(panel, p => (p.querySelector('.time-panel') || p).focus());
    }

    // Hand focus back to the input when the panel closes; returns whether it
    // actually moved (see drylPanelFocus.restore).
    function restoreFocus(panel, input) {
        return drylPanelFocus.restore(panel, input);
    }

    return { attach, detach, scrollToActive, focusPanel, restoreFocus };
})();

// ── InputMask — format-on-input with cursor preservation ─────────────────────
window.dryl.inputmask = (() => {
    const _map = new WeakMap();

    // Strip value down to only the raw data chars (digits / letters) that
    // correspond to placeholder positions (#, A) in the pattern.
    function stripToData(value, pattern) {
        let data = '';
        let pi = 0;
        for (const c of value) {
            // Advance to next placeholder position
            while (pi < pattern.length && pattern[pi] !== '#' && pattern[pi] !== 'A') pi++;
            if (pi >= pattern.length) break;
            if (pattern[pi] === '#' && /\d/.test(c))            { data += c;             pi++; }
            else if (pattern[pi] === 'A' && /[a-zA-Z]/.test(c)) { data += c.toUpperCase(); pi++; }
            // Non-matching char: skip in value without advancing pi
        }
        return data;
    }

    // Re-apply the mask pattern to a clean data string.
    // Literal separators are inserted only when followed by more data.
    function applyMask(data, pattern) {
        let out = '';
        let di = 0;
        for (let pi = 0; pi < pattern.length && di < data.length; pi++) {
            const pc = pattern[pi];
            if (pc === '#') {
                out += data[di++];
            } else if (pc === 'A') {
                out += data[di++].toUpperCase();
            } else {
                // Literal separator: include only when there's more data to follow
                if (di < data.length) out += pc;
                else break;
            }
        }
        return out;
    }

    function process(el, pattern, dotnetRef) {
        const data = stripToData(el.value, pattern);
        const masked = applyMask(data, pattern);
        if (el.value !== masked) {
            el.value = masked;
        }
        // Place cursor after the last typed data char in the masked string
        el.setSelectionRange(masked.length, masked.length);
        dotnetRef.invokeMethodAsync('OnMaskedValue', masked);
    }

    function attach(el, pattern, dotnetRef) {
        if (!el || !pattern) return;
        detach(el);

        const onInput = () => process(el, pattern, dotnetRef);

        const onPaste = (e) => {
            e.preventDefault();
            const pasted = (e.clipboardData || window.clipboardData).getData('text') || '';
            const combined = el.value.slice(0, el.selectionStart) + pasted + el.value.slice(el.selectionEnd);
            const data = stripToData(combined, pattern);
            const masked = applyMask(data, pattern);
            el.value = masked;
            el.setSelectionRange(masked.length, masked.length);
            dotnetRef.invokeMethodAsync('OnMaskedValue', masked);
        };

        el.addEventListener('input', onInput);
        el.addEventListener('paste', onPaste);
        _map.set(el, { onInput, onPaste });
    }

    function detach(el) {
        if (!el) return;
        const h = _map.get(el);
        if (!h) return;
        el.removeEventListener('input', h.onInput);
        el.removeEventListener('paste', h.onPaste);
        _map.delete(el);
    }

    return { attach, detach };
})();

/* ──────────────────────────────────────────────────────────
 * dryl.mdeditor — DrylMarkdownEditor's editing script.
 *   attach(root)   wires the source's shortcuts and list continuation and
 *                  the toolbar's presses and arrow keys. Presses are handled
 *                  here, in the browser — a formatting command never waits
 *                  for a server round trip.
 *   detach(root)   removes every listener attach() added.
 *   sync(root)     keeps exactly one enabled toolbar button in the tab order.
 *   run(root, cmd) applies one command to the source's selection.
 *   transform(value, start, end, cmd) / enter(value, caret)
 *                  the pure text edits behind run() and the Enter key. Both
 *                  return { start, end, text, selStart, selEnd } — replace
 *                  [start, end) with text, then select [selStart, selEnd) —
 *                  or null when there is nothing to do.
 *
 * An edit goes through the browser's own text insertion, so Ctrl+Z takes it
 * back like typed text, and it reaches @bind-Value as a native input event.
 * ────────────────────────────────────────────────────────── */
window.dryl.mdeditor = (() => {
    const _map = new WeakMap();
    const MARKS = { bold: '**', italic: '_', strike: '~~', code: '`' };
    const KEYS = { b: 'bold', i: 'italic', k: 'link', e: 'code' };
    const FENCE = '```';
    const TASK = /^(\s*)[-*+] \[[ xX]\] ?/;
    const BULLET = /^(\s*)[-*+] /;
    const ORDERED = /^(\s*)\d+[.)] /;
    const QUOTE = /^(\s*)> ?/;
    const HEADING = /^(#{1,6})(?:[ \t]+|$)/;
    const ITEM = /^(\s*)(?:([-*+]) (\[[ xX]\](?: |$))?|(\d+)([.)]) |(>) ?)/;
    const RULE = /^\s*([-*_])(?:\s*\1){2,}\s*$/;   // a thematic break, not a list item
    const BUTTON = 'button[data-mde-cmd]';

    const blank = (line) => line.trim() === '';

    // The whole lines a selection touches. A selection that ends right after a
    // line break does not reach into the next line.
    function lineBounds(value, start, end) {
        const ls = value.lastIndexOf('\n', start - 1) + 1;
        const anchor = end > start && value[end - 1] === '\n' ? end - 1 : end;
        let le = value.indexOf('\n', anchor);
        if (le < 0) le = value.length;
        return [ls, le];
    }

    function inline(value, s, e, mark) {
        const m = mark.length;
        // Marks around the selection — take them off. Other marks may sit in
        // between ("**_x_**" with x selected is bold), so look past those.
        for (let a = s, b = e; ;) {
            if (a >= m && value.slice(a - m, a) === mark && value.slice(b, b + m) === mark)
                return { start: a - m, end: b + m, text: value.slice(a, b), selStart: s - m, selEnd: e - m };
            const other = Object.values(MARKS).find(o => o !== mark && a >= o.length
                && value.slice(a - o.length, a) === o && value.slice(b, b + o.length) === o);
            if (!other) break;
            a -= other.length;
            b += other.length;
        }
        const sel = value.slice(s, e);
        // Marks at the selection's own ends — take them off, if they are one pair.
        if (sel.length > 2 * m && sel.startsWith(mark) && sel.endsWith(mark)) {
            const text = sel.slice(m, -m);
            // "**a** and **b**" is two spans; there is no single pair to remove.
            if (text.includes(mark)) return null;
            return { start: s, end: e, text, selStart: s, selEnd: s + text.length };
        }
        // Put them on. Whitespace at the ends stays outside: "** x **" is not bold.
        const lead = blank(sel) ? 0 : sel.length - sel.trimStart().length;
        const trail = blank(sel) ? 0 : sel.length - sel.trimEnd().length;
        const core = sel.slice(lead, sel.length - trail);
        const text = sel.slice(0, lead) + mark + core + mark + sel.slice(sel.length - trail);
        const selStart = s + lead + m;
        return { start: s, end: e, text, selStart, selEnd: selStart + core.length };
    }

    function fence(value, s, e) {
        if (value[e - 1] === '\n' && e - 1 > s) e -= 1;
        const open = FENCE + '\n', close = '\n' + FENCE;
        if (s >= open.length && value.slice(s - open.length, s) === open && value.slice(e, e + close.length) === close)
            return { start: s - open.length, end: e + close.length, text: value.slice(s, e),
                     selStart: s - open.length, selEnd: e - open.length };
        const before = s > 0 && value[s - 1] !== '\n' ? '\n' : '';
        const after = e < value.length && value[e] !== '\n' ? '\n' : '';
        const sel = value.slice(s, e);
        const selStart = s + before.length + open.length;
        return { start: s, end: e, text: before + open + sel + close + after, selStart, selEnd: selStart + sel.length };
    }

    function link(value, s, e) {
        const sel = value.slice(s, e);
        const text = '[' + sel + '](url)';
        // Nothing selected: the text is what gets typed first.
        if (!sel) return { start: s, end: e, text, selStart: s + 1, selEnd: s + 1 };
        const url = s + sel.length + 3;
        return { start: s, end: e, text, selStart: url, selEnd: url + 3 };
    }

    // A line without any list marker: [indent, rest].
    function unlisted(line) {
        const m = TASK.exec(line) || BULLET.exec(line) || ORDERED.exec(line);
        return m ? [m[1], line.slice(m[0].length)] : [/^\s*/.exec(line)[0], line.trimStart()];
    }

    function lines(value, s, e, command) {
        const [ls, le] = lineBounds(value, s, e);
        const src = value.slice(ls, le).split('\n');
        // Blank lines inside a selection are left alone — unless there is nothing else.
        const live = src.some(l => !blank(l)) ? (l) => !blank(l) : () => true;
        const all = (re) => src.filter(live).every(l => re.test(l));
        let out;
        switch (command) {
            case 'heading': {
                const current = (HEADING.exec(src.find(live)) || ['', ''])[1].length;
                const next = current >= 3 ? 0 : current + 1;
                out = src.map(l => live(l) ? (next ? '#'.repeat(next) + ' ' : '') + l.replace(HEADING, '') : l);
                break;
            }
            case 'bullet': {
                const on = src.filter(live).every(l => BULLET.test(l) && !TASK.test(l));
                out = src.map(l => {
                    if (!live(l)) return l;
                    if (on) return l.replace(BULLET, '$1');
                    const [indent, rest] = unlisted(l);
                    return indent + '- ' + rest;
                });
                break;
            }
            case 'ordered': {
                const on = all(ORDERED);
                let n = 0;
                out = src.map(l => {
                    if (!live(l)) return l;
                    if (on) return l.replace(ORDERED, '$1');
                    const [indent, rest] = unlisted(l);
                    return indent + (++n) + '. ' + rest;
                });
                break;
            }
            case 'task': {
                const on = all(TASK);
                out = src.map(l => {
                    if (!live(l)) return l;
                    if (on) return l.replace(TASK, '$1');
                    const [indent, rest] = unlisted(l);
                    return indent + '- [ ] ' + rest;
                });
                break;
            }
            case 'quote': {
                const on = all(QUOTE);
                // A quote is one block: the blank lines inside it are quoted too.
                out = src.map(l => on ? l.replace(QUOTE, '$1') : (blank(l) && src.length > 1 ? '>' : '> ' + l));
                break;
            }
            default:
                return null;
        }
        const text = out.join('\n');
        if (s !== e) return { start: ls, end: le, text, selStart: ls, selEnd: ls + text.length };
        // A caret stays on the character it was on; inside a marker it moves behind the new one.
        const was = src[0], now = out[0];
        let tail = 0;
        while (tail < was.length && tail < now.length && was[was.length - 1 - tail] === now[now.length - 1 - tail]) tail++;
        const col = s - ls;
        const caret = ls + (col <= was.length - tail ? now.length - tail : now.length - (was.length - col));
        return { start: ls, end: le, text, selStart: caret, selEnd: caret };
    }

    function transform(value, start, end, command) {
        value = value || '';
        const s = Math.max(0, Math.min(start ?? 0, value.length));
        const e = Math.max(s, Math.min(end ?? s, value.length));
        switch (command) {
            case 'bold':
            case 'italic':
            case 'strike':
                return inline(value, s, e, MARKS[command]);
            case 'code':
                return value.slice(s, e).includes('\n') ? fence(value, s, e) : inline(value, s, e, MARKS.code);
            case 'link':
                return link(value, s, e);
            default:
                return lines(value, s, e, command);
        }
    }

    // Enter inside a list, a task list or a quote: the next item starts with the
    // same marker, and an item left empty ends the list instead.
    function enter(value, caret) {
        value = value || '';
        const ls = value.lastIndexOf('\n', caret - 1) + 1;
        let le = value.indexOf('\n', caret);
        if (le < 0) le = value.length;
        const line = value.slice(ls, le);
        const m = RULE.test(line) ? null : ITEM.exec(line);
        if (!m || caret - ls < m[0].length) return null;
        if (blank(line.slice(m[0].length)))
            return { start: ls, end: le, text: '', selStart: ls, selEnd: ls };
        const marker = m[2] ? m[2] + ' ' + (m[3] ? '[ ] ' : '')
            : m[4] ? (parseInt(m[4], 10) + 1) + m[5] + ' '
            : '> ';
        const text = '\n' + m[1] + marker;
        return { start: caret, end: caret, text, selStart: caret + text.length, selEnd: caret + text.length };
    }

    function apply(el, edit) {
        if (!edit) return false;
        const before = el.value;
        // The browser would cut an insertion at maxlength and leave half a mark behind.
        if (el.maxLength >= 0 && before.length - (edit.end - edit.start) + edit.text.length > el.maxLength) return false;
        el.focus();
        if (before.slice(edit.start, edit.end) !== edit.text) {
            el.setSelectionRange(edit.start, edit.end);
            // execCommand is the one path that keeps the edit on the undo stack.
            let done = false;
            try {
                done = edit.text === ''
                    ? document.execCommand('delete')
                    : document.execCommand('insertText', false, edit.text);
            } catch { done = false; }
            if (!done || el.value === before) {
                el.setRangeText(edit.text, edit.start, edit.end, 'end');
                el.dispatchEvent(new Event('input', { bubbles: true }));
            }
        }
        el.setSelectionRange(edit.selStart, edit.selEnd);
        return true;
    }

    function run(root, command) {
        const h = _map.get(root);
        const el = h ? h.el : root && root.querySelector('[data-mde-source]');
        if (!el || el.disabled || el.readOnly || root.dataset.mdeView === 'preview') return false;
        return apply(el, transform(el.value, el.selectionStart, el.selectionEnd, command));
    }

    function sync(root) {
        const h = _map.get(root);
        if (!h) return;
        const list = h.buttons();
        const live = list.filter(b => !b.disabled);
        const stop = (live.includes(h.stop) && h.stop) || live.find(b => b.tabIndex === 0) || live[0];
        for (const b of list) b.tabIndex = b === stop ? 0 : -1;
        // A selection nobody can see must not steer anything: a wrapper such as
        // DrylAiField would rewrite only that range while the user reads the whole text.
        if (root.dataset.mdeView === 'preview' && h.el.selectionStart !== h.el.selectionEnd)
            h.el.setSelectionRange(h.el.selectionEnd, h.el.selectionEnd);
    }

    function attach(root) {
        if (!root) return;
        detach(root);
        const el = root.querySelector('[data-mde-source]');
        const bar = root.querySelector('[data-mde-toolbar]');
        if (!el || !bar) return;

        // On Apple platforms Ctrl+B and Ctrl+E move the caret; only Cmd is a shortcut there.
        const apple = typeof navigator !== 'undefined'
            && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || '');
        const buttons = () => [...bar.querySelectorAll(BUTTON)];
        const button = (e) => {
            const b = e.target && e.target.closest ? e.target.closest(BUTTON) : null;
            return b && bar.contains(b) ? b : null;
        };

        // The button that last had focus is the toolbar's tab stop, and stays it
        // across a spell in which every button was disabled.
        const stop = (b) => {
            const h = _map.get(root);
            if (h) h.stop = b;
            for (const x of buttons()) x.tabIndex = x === b ? 0 : -1;
        };

        const onKey = (e) => {
            if (e.isComposing || e.altKey) return;
            const mod = apple ? (e.metaKey && !e.ctrlKey) : (e.ctrlKey && !e.metaKey);
            if (mod) {
                // e.code covers layouts whose letters are not Latin.
                const command = e.shiftKey ? null
                    : KEYS[(e.key || '').toLowerCase()] || KEYS[(/^Key([A-Z])$/.exec(e.code || '') || [])[1]?.toLowerCase()];
                // The key is the editor's even while a command is refused (a read-only
                // source during an AI run): Ctrl+K must not open the browser's search bar.
                if (command) { e.preventDefault(); run(root, command); }
                return;
            }
            if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.metaKey) return;
            if (el.readOnly || el.selectionStart !== el.selectionEnd) return;
            const edit = enter(el.value, el.selectionStart);
            if (edit) { e.preventDefault(); apply(el, edit); }
        };
        const onClick = (e) => {
            const b = button(e);
            if (b && !b.disabled) run(root, b.dataset.mdeCmd);
        };
        // A press must not take the caret, and its selection, out of the source.
        const onDown = (e) => { if (button(e)) e.preventDefault(); };
        const onBarKey = (e) => {
            const list = buttons().filter(b => !b.disabled);
            const i = list.indexOf(button(e));
            if (i < 0) return;
            const j = e.key === 'ArrowRight' ? (i + 1) % list.length
                : e.key === 'ArrowLeft' ? (i - 1 + list.length) % list.length
                : e.key === 'Home' ? 0
                : e.key === 'End' ? list.length - 1
                : -1;
            if (j < 0) return;
            e.preventDefault();
            stop(list[j]);
            list[j].focus();
        };
        const onFocus = (e) => {
            const b = button(e);
            if (b) stop(b);
        };

        el.addEventListener('keydown', onKey);
        bar.addEventListener('click', onClick);
        bar.addEventListener('mousedown', onDown);
        bar.addEventListener('keydown', onBarKey);
        bar.addEventListener('focusin', onFocus);
        _map.set(root, { el, bar, buttons, onKey, onClick, onDown, onBarKey, onFocus });
        sync(root);
    }

    function detach(root) {
        if (!root) return;
        const h = _map.get(root);
        if (!h) return;
        h.el.removeEventListener('keydown', h.onKey);
        h.bar.removeEventListener('click', h.onClick);
        h.bar.removeEventListener('mousedown', h.onDown);
        h.bar.removeEventListener('keydown', h.onBarKey);
        h.bar.removeEventListener('focusin', h.onFocus);
        _map.delete(root);
    }

    return { attach, detach, sync, run, transform, enter };
})();

/* ──────────────────────────────────────────────────────────
 * dryl.chat — DrylChat scroll + composer helpers.
 *   scrollToEnd(el)             pins a scroll region to the bottom.
 *   attachComposer(el, ref)     Enter sends (Shift+Enter = newline),
 *                               textarea auto-grows on input.
 *   detachComposer(el)          cleans up listeners.
 * ────────────────────────────────────────────────────────── */
window.dryl.chat = (() => {
    const _map = new WeakMap();

    function scrollToEnd(el) {
        if (el) el.scrollTop = el.scrollHeight;
    }

    // A hidden element has no layout: scrollHeight is 0. Writing that back would pin the
    // textarea to zero height and it would stay there until the first keystroke — which is
    // exactly what a composer inside a not-yet-shown popover or a collapsed panel does on
    // attach. Leave the CSS height untouched instead (rows="1" is the right fallback) and
    // report back that the measurement did not happen.
    function autoGrow(el) {
        const prev = el.style.height;
        el.style.height = 'auto';
        const h = el.scrollHeight;
        if (h > 0) {
            el.style.height = h + 'px';
            return true;
        }
        el.style.height = prev;
        return false;
    }

    function attachComposer(el, dotnetRef) {
        if (!el) return;
        detachComposer(el);

        const onKeyDown = (e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
                e.preventDefault();
                dotnetRef.invokeMethodAsync('SubmitFromJs');
            }
        };
        const onInput = () => autoGrow(el);

        el.addEventListener('keydown', onKeyDown);
        el.addEventListener('input', onInput);
        const handlers = { onKeyDown, onInput, observer: null };
        _map.set(el, handlers);

        // Attached while hidden — measure once the host reveals it, so a pre-filled draft
        // still gets its real height without waiting for a keystroke.
        if (!autoGrow(el) && typeof ResizeObserver !== 'undefined') {
            handlers.observer = new ResizeObserver(() => {
                if (autoGrow(el)) {
                    handlers.observer.disconnect();
                    handlers.observer = null;
                }
            });
            handlers.observer.observe(el);
        }
    }

    function detachComposer(el) {
        if (!el) return;
        const h = _map.get(el);
        if (!h) return;
        el.removeEventListener('keydown', h.onKeyDown);
        el.removeEventListener('input', h.onInput);
        if (h.observer) h.observer.disconnect();
        _map.delete(el);
    }

    function resize(el) {
        if (el) autoGrow(el);
    }

    return { scrollToEnd, attachComposer, detachComposer, resize };
})();

/* ──────────────────────────────────────────────────────────
 * dryl.keynav — shared navigation-key helper.
 *   Prevents the default page-scroll for the navigation keys so a
 *   Blazor @onkeydown handler can move roving focus / a highlight.
 *   Tab, Enter and Escape are left untouched so focus can still
 *   leave the widget and activation/dismissal work normally.
 *   Used by DrylTreeView (alias dryl.tree) and DrylSelect.
 *   An optional key list replaces the default set for one element:
 *   DrylMultiSelect's search field passes ['ArrowUp', 'ArrowDown',
 *   'Enter'], so its caret keys stay native and Enter never submits
 *   a surrounding form.
 * ────────────────────────────────────────────────────────── */
window.dryl.keynav = (() => {
    const _map = new WeakMap();
    const navKeys = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End']);

    function attach(el, keys) {
        if (!el) return;
        detach(el);
        const set = Array.isArray(keys) ? new Set(keys) : navKeys;
        const onKey = (e) => { if (set.has(e.key)) e.preventDefault(); };
        el.addEventListener('keydown', onKey);
        _map.set(el, { onKey });
    }

    function detach(el) {
        if (!el) return;
        const h = _map.get(el);
        if (!h) return;
        el.removeEventListener('keydown', h.onKey);
        _map.delete(el);
    }

    return { attach, detach };
})();

/* dryl.tree — backwards-compatible alias of dryl.keynav (DrylTreeView). */
window.dryl.tree = window.dryl.keynav;

/* ──────────────────────────────────────────────────────────
 * Reconnect modal — who paused the circuit.
 *   The framework's `components-reconnect-state-changed` event says whether a
 *   pause came from the server (`remote`) or from the browser itself (.NET 11
 *   auto-pause on a hidden tab). Its state class does not, so the answer is
 *   mirrored onto the element as data-pause-origin; DrylReconnectModal's
 *   stylesheet keeps the overlay hidden for "client". The event does not
 *   bubble, hence the capture listener.
 * ────────────────────────────────────────────────────────── */
document.addEventListener('components-reconnect-state-changed', (e) => {
    const el = e.target, d = e.detail || {};
    if (!el || !el.setAttribute) return;
    if (d.state === 'paused') el.setAttribute('data-pause-origin', d.remote ? 'server' : 'client');
    else el.removeAttribute('data-pause-origin');
}, true);

/* ──────────────────────────────────────────────────────────
 * dryl.table — small helpers for DrylTable.
 *   focusGrip(root, index): after a keyboard row-move, restore focus to the
 *   reorder grip handle now sitting at the row's new position so repeated
 *   Alt+Arrow presses keep working. Deferred to the next frame so the moved
 *   DOM node exists before we focus it.
 * ────────────────────────────────────────────────────────── */
window.dryl.table = {
    focusGrip(root, index) {
        if (!root) return;
        requestAnimationFrame(() => {
            const btn = root.querySelector('.tbl-grip[data-grip-index="' + index + '"]');
            if (btn) { try { btn.focus(); } catch (_) { /* element gone */ } }
        });
    },
    // focusFirstEditor(root): after a cell/row enters inline-edit mode, move focus to the
    // first form control inside the editing row so the user can type immediately and so
    // Enter/Escape (handled on the row) reach the keyboard. Deferred a frame so the editor
    // template has been rendered into the DOM before we try to focus it.
    focusFirstEditor(root) {
        if (!root) return;
        requestAnimationFrame(() => {
            const row = root.querySelector('tr.tbl-row--editing');
            if (!row) return;
            const editor = row.querySelector(
                '.tbl-td-editing input, .tbl-td-editing select, .tbl-td-editing textarea, ' +
                '.tbl-td-editing [tabindex]:not([tabindex="-1"])');
            if (editor) {
                try {
                    editor.focus();
                    if (typeof editor.select === 'function') editor.select();
                } catch (_) { /* element gone */ }
            }
        });
    },

    // focusHeader(root, key): restore focus to a column header's clickable region after a
    // keyboard column-move so repeated Alt+Arrow presses keep working.
    focusHeader(root, key) {
        if (!root) return;
        const sel = (window.CSS && CSS.escape) ? CSS.escape(key) : key;
        requestAnimationFrame(() => {
            const th = root.querySelector('th[data-col-key="' + sel + '"]');
            const target = th && (th.querySelector('.tbl-th-clickable') || th);
            if (target) { try { target.focus(); } catch (_) { /* element gone */ } }
        });
    },

    // initColumnResize(root, dotnet): one delegated pointerdown listener on the stable table root.
    // When it lands on a .tbl-col-resize grip we live-resize the owning <th> (and its body cells,
    // matched by data-col-key) until pointerup, then report the final width back to .NET so it can
    // store + persist it. No Blazor re-render happens mid-drag, so JS owns the width until release.
    initColumnResize(root, dotnet) {
        if (!root) return;
        window.dryl.table.disposeColumnResize(root);
        root.__drylResizeAttached = true;

        const state = { cancel: null, disposed: false };
        const esc = (k) => (window.CSS && CSS.escape) ? CSS.escape(k) : k;

        const onDown = (e) => {
            if (state.disposed || !root.isConnected || e.button !== 0) return;
            const grip = e.target.closest && e.target.closest('.tbl-col-resize');
            if (!grip || !root.contains(grip)) return;
            const th = grip.closest('th');
            if (!th) return;
            const key = grip.getAttribute('data-col-key');
            if (key === null) return;
            state.cancel?.();

            const table = th.closest('table');
            const cells = [th, ...(table ? table.querySelectorAll('td[data-col-key="' + esc(key) + '"]') : [])];
            const widths = cells.map(cell => ({
                cell, value: cell.style.getPropertyValue('width'), priority: cell.style.getPropertyPriority('width')
            }));
            const startX = e.clientX, startW = th.offsetWidth, pointerId = e.pointerId;
            let lastW = startW, finished = false;

            const finish = (commit) => {
                if (finished) return;
                finished = true;
                state.cancel = null;
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                window.removeEventListener('pointercancel', onCancel);
                window.removeEventListener('keydown', onKey);
                grip.removeEventListener('lostpointercapture', onCancel);
                try { grip.releasePointerCapture(pointerId); } catch (_) { /* capture already lost */ }
                root.classList.remove('tbl-resizing');

                if (!commit || state.disposed || !root.isConnected || !root.contains(th)) {
                    for (const { cell, value, priority } of widths) {
                        if (value) cell.style.setProperty('width', value, priority);
                        else cell.style.removeProperty('width');
                    }
                    return;
                }
                if (dotnet && lastW > 0) {
                    try { dotnet.invokeMethodAsync('OnColumnResized', key, lastW)?.catch(() => { }); }
                    catch (_) { /* circuit gone */ }
                }
            };
            const onMove = (ev) => {
                if (finished || ev.pointerId !== pointerId) return;
                if (state.disposed || !root.isConnected || !root.contains(th)) { finish(false); return; }
                lastW = Math.max(48, startW + (ev.clientX - startX));
                for (const cell of cells) cell.style.width = lastW + 'px';
            };
            const onUp = (ev) => { if (ev.pointerId === pointerId) finish(true); };
            const onCancel = (ev) => { if (ev.pointerId === pointerId) finish(false); };
            const onKey = (ev) => { if (ev.key === 'Escape') finish(false); };

            state.cancel = () => finish(false);
            root.classList.add('tbl-resizing');
            try { grip.setPointerCapture(pointerId); } catch (_) { /* stale pointer */ }
            e.preventDefault();
            e.stopPropagation();
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
            window.addEventListener('pointercancel', onCancel);
            window.addEventListener('keydown', onKey);
            grip.addEventListener('lostpointercapture', onCancel);
        };

        root.__drylResizeCancel = () => { state.disposed = true; state.cancel?.(); };
        root.__drylResizeDown = onDown;
        root.addEventListener('pointerdown', onDown);
    },

    disposeColumnResize(root) {
        if (!root || !root.__drylResizeAttached) return;
        root.__drylResizeCancel?.();
        if (root.__drylResizeDown) root.removeEventListener('pointerdown', root.__drylResizeDown);
        root.__drylResizeAttached = false;
        root.__drylResizeDown = null;
        root.__drylResizeCancel = null;
    },

    // isCompact(el): whether the table that owns `el` is currently shown as a record list.
    // The stylesheet makes that switch on its own (a container query sets --tblc-on on the
    // root's children); this only reads the result.
    isCompact(el) {
        if (!el) return false;
        try { return getComputedStyle(el).getPropertyValue('--tblc-on').trim() === '1'; }
        catch (_) { return false; }
    },

    // initCompactTap(root): while the table is compact, a tap on a record unfolds it. One
    // delegated click listener on the stable root forwards the tap to the record's own unfold
    // control, so the state stays in .NET and the wide table is untouched. The root carries
    // data-compact-tap only while no OnRowClick is set — with one, a tap belongs to the consumer.
    initCompactTap(root) {
        if (!root || root.__drylCompactTap) return;
        const onClick = (e) => {
            if (!root.isConnected || root.getAttribute('data-compact-tap') !== 'true') return;
            const target = e.target;
            if (!target || !target.closest) return;
            const row = target.closest('tr.tbl-rec');
            if (!row || row.closest('.tbl-root') !== root) return;
            if (row.classList.contains('tbl-row--editing')) return;
            if (target.closest('button, a, input, select, textarea, label, summary, [role="button"], [contenteditable="true"]')) return;
            if (!window.dryl.table.isCompact(row)) return;
            const btn = row.querySelector(':scope > .tbl-col-expand > .tbl-expand-btn');
            if (btn) btn.click();
        };
        root.__drylCompactTap = onClick;
        root.addEventListener('click', onClick);
    },

    disposeCompactTap(root) {
        if (!root || !root.__drylCompactTap) return;
        root.removeEventListener('click', root.__drylCompactTap);
        root.__drylCompactTap = null;
    },

    // layoutPinned(root): measure cumulative widths of pinned columns and set the sticky left/right
    // offset on the matching header + body cells (by column index, which lines up because thead and
    // tbody share the same leading/trailing structural columns). Re-run after every render; pure
    // horizontal scrolling is CSS-only and doesn't re-render, so the offsets stay put while scrolling.
    layoutPinned(root) {
        if (!root) return;
        requestAnimationFrame(() => {
            const table = root.querySelector('table.tbl');
            if (!table) return;
            const headRow = table.querySelector('thead tr');
            if (!headRow) return;
            const ths = Array.from(headRow.children);

            const lefts = {}, rights = {};
            let leftAcc = 0;
            for (let i = 0; i < ths.length; i++) {
                if (ths[i].dataset.pin === 'start') { lefts[i] = leftAcc; leftAcc += ths[i].offsetWidth; }
            }
            let rightAcc = 0;
            for (let i = ths.length - 1; i >= 0; i--) {
                if (ths[i].dataset.pin === 'end') { rights[i] = rightAcc; rightAcc += ths[i].offsetWidth; }
            }

            const applyRow = (cells) => {
                for (let i = 0; i < cells.length; i++) {
                    if (lefts[i] !== undefined) cells[i].style.left = lefts[i] + 'px';
                    else if (rights[i] !== undefined) cells[i].style.right = rights[i] + 'px';
                }
            };
            applyRow(ths);
            table.querySelectorAll('tbody tr').forEach(tr => {
                const cells = Array.from(tr.children);
                if (cells.length === ths.length) applyRow(cells); // skip colspan (empty/group/detail) rows
            });
        });
    }
};

/* ──────────────────────────────────────────────────────────
 * dryl.motion — the shared motion layer.
 *
 * Three concerns, all reduced-motion aware (a user who prefers
 * reduced motion gets the end state with no animation):
 *
 *   Presence (exit) — onExit/clearExit defer a node's removal until
 *     its CSS exit animation finishes, generalising the toast pattern
 *     so DrylPresence can animate-out any single child.
 *
 *   Indicator glide — moveIndicator measures the active child in a
 *     container and positions a shared [data-dryl-ink] element; CSS
 *     transitions it on --ease-spring. Used by DrylTabs whose tabs are
 *     variable-width (DrylSegmentedControl glides in pure CSS instead,
 *     because its segments are equal-width).
 *
 *   Reveal — observe/unobserve drive an IntersectionObserver that adds
 *     .is-revealed when an element scrolls into view, with optional
 *     per-child stagger. Carries DrylReveal.
 *
 *   FLIP glide — autoFlip/stopAutoFlip watch a root's [data-cid]
 *     descendants and, whenever a mutation moves one, invert the
 *     position delta into a transform then let it transition back to
 *     identity (First-Last-Invert-Play). Compositor-only (transform),
 *     reduced-motion aware. Powers DrylAiCanvas artifact reflows.
 * ────────────────────────────────────────────────────────── */
window.dryl.motion = (() => {
    const _exit   = new WeakMap(); // wrapper el -> owned exit registration
    const _ind    = new WeakMap(); // container  -> { ro }
    const _reveal = new WeakMap(); // wrapper el -> { io }
    const _flip   = new WeakMap(); // root el    -> MutationObserver

    const reduced = () => window.dryl.reduced();

    /* ---- Presence: exit lifecycle ----------------------------------
     * onExit(el, ref, opts) fires OnExitFinished when an exit animation ends.
     *   opts.name — animationName prefix to match (default 'presence-out').
     *   opts.self — if true (default) only el's own animation counts; set false
     *               to also accept an animation that bubbles up from a child
     *               (used by DrylDialog, whose dialogOut runs on the inner
     *               .dialog and bubbles to the backdrop el we listen on).
     * ---------------------------------------------------------------- */
    function onExit(el, dotnetRef, opts) {
        if (!el || el.nodeType !== 1 || _exit.has(el)) return;
        opts = opts || {};
        const name = opts.name || 'presence-out';
        const self = opts.self !== false;
        const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
        const state = { frame: 0, timer: 0, handler: null, media, change: null };
        const current = () => _exit.get(el) === state;
        const finish = () => {
            if (!current()) return;
            clearExit(el);
            try { Promise.resolve(dotnetRef.invokeMethodAsync('OnExitFinished')).catch(() => {}); }
            catch (_) { /* circuit gone */ }
        };
        state.handler = (e) => {
            if (self && e.target !== el) return;
            if (!String(e.animationName).startsWith(name)) return;
            finish();
        };
        state.change = () => { if (media.matches) finish(); };
        _exit.set(el, state);
        el.addEventListener('animationend', state.handler);
        el.addEventListener('animationcancel', state.handler);
        media?.addEventListener('change', state.change);

        // Inspect after the rendered exit class has reached style resolution. A
        // missing/cancelled animation has no animationend; a reduced-motion frame
        // still belongs to this registration and can be cancelled by clearExit.
        state.frame = requestAnimationFrame(() => {
            state.frame = 0;
            if (!current()) return;
            if (reduced() || !el.isConnected) { finish(); return; }
            const animations = (el.getAnimations?.({ subtree: !self }) ?? [])
                .filter(animation => String(animation.animationName).startsWith(name) &&
                    (!self || animation.effect?.target === el));
            if (!animations.length) { finish(); return; }
            let remaining = 0;
            for (const animation of animations) {
                // Cancellation rejects finished; both outcomes settle the exit.
                animation.finished.then(finish, finish);
                const end = animation.effect?.getComputedTiming().endTime;
                const time = Number(animation.currentTime ?? 0);
                if (Number.isFinite(end)) remaining = Math.max(remaining, end - time);
            }
            // A deadline from the actual animation also covers paused motion or
            // a dropped event. It introduces no separate CSS timing vocabulary.
            if (Number.isFinite(remaining)) state.timer = setTimeout(finish, Math.ceil(remaining));
        });
    }

    function clearExit(el) {
        if (!el) return;
        const state = _exit.get(el);
        if (!state) return;
        _exit.delete(el);
        el.removeEventListener('animationend', state.handler);
        el.removeEventListener('animationcancel', state.handler);
        state.media?.removeEventListener('change', state.change);
        cancelAnimationFrame(state.frame);
        clearTimeout(state.timer);
    }

    /* ---- Indicator glide ------------------------------------------- */
    function placeIndicator(container) {
        const ink    = container.querySelector('[data-dryl-ink]');
        if (!ink) return;
        const active = container.querySelector('[data-dryl-ink-active="true"]');
        if (!active) { ink.style.opacity = '0'; return; }
        const cr = container.getBoundingClientRect();
        const ar = active.getBoundingClientRect();
        ink.style.opacity   = '1';
        ink.style.width     = ar.width + 'px';
        ink.style.transform = 'translateX(' + (ar.left - cr.left + container.scrollLeft) + 'px)';
    }

    function moveIndicator(container) {
        // nodeType check: a Blazor ElementReference whose element has already left the DOM
        // (a bar inside DrylPresence, mid exit) marshals as a non-Element stub — feeding that
        // to ResizeObserver.observe throws and kills the circuit.
        if (!container || container.nodeType !== 1) return;
        const first = !_ind.has(container);
        if (first) {
            const ro = new ResizeObserver(() => placeIndicator(container));
            ro.observe(container);
            _ind.set(container, { ro });
        }
        placeIndicator(container);
        // Enable the CSS transition only after the first placement so the ink
        // does not slide in from x=0 on initial render.
        if (first) requestAnimationFrame(() => container.classList.add('is-ink-ready'));
    }

    function disposeIndicator(container) {
        const s = _ind.get(container);
        if (s) { s.ro.disconnect(); _ind.delete(container); }
    }

    /* ---- Sidebar glide (I29) ----------------------------------------
     * navGlide(drawer) lays the drawer's one .nav-ink under the active nav
     * row and lets it glide to the next. The ink lives in the scrolling
     * region (.sidebar-content, or the drawer itself without slots), so it
     * scrolls with the rows for free.
     *
     * NavLink owns the rows' `class`, so a class MutationObserver is the
     * signal for navigation and for a group opening or closing. It places
     * synchronously — before paint — or the new row would show its static
     * pill for one frame. While a group's height transition runs, or the
     * region resizes (the icon rail), the ink tracks frame by frame with its
     * own transform transition off ("track"); otherwise it springs ("glide").
     * All state lives in data-* attributes and inline style: Blazor rewrites
     * `class` on its next render.
     *
     * The same pass drives the hover light: one delegated pointermove per
     * drawer, mouse only, rAF-throttled, writing the pointer's offset into
     * --nav-spot-x/y on the row it is over.
     * ---------------------------------------------------------------- */
    const _nav = new WeakMap(); // drawer -> state
    const NAV_ROW = '.nav-item, .nav-section-link';

    // Prefix matching can leave a parent route active beside its child
    // ("components" and "components/button"); the longer href is the page.
    function navTarget(host) {
        let best = null, bestLen = -1;
        for (const el of host.querySelectorAll('.nav-item.active, .nav-section-link.active')) {
            const len = (el.getAttribute('href') || '').length;
            if (len > bestLen) { best = el; bestLen = len; }
        }
        return best;
    }

    // A row inside a scroller of its own would drift away from an ink that
    // scrolls with the host; such a row keeps its static active look.
    function inNestedScroller(el, host) {
        for (let n = el.parentElement; n && n !== host; n = n.parentElement) {
            const o = getComputedStyle(n).overflowY;
            if (o === 'auto' || o === 'scroll') return true;
        }
        return false;
    }

    function placeNav(s) {
        const { host, ink } = s;
        const target = navTarget(host);
        if (s.target && s.target !== target) s.target.removeAttribute('data-nav-ink-target');
        s.target = target;
        if (!target || inNestedScroller(target, host)) {
            target?.removeAttribute('data-nav-ink-target');
            ink.style.opacity = '0';
            return;
        }
        target.setAttribute('data-nav-ink-target', '');
        // In a closed group the ink fades where it is and comes back when the
        // group opens again.
        if (target.closest('.nav-children:not(.is-open)')) { ink.style.opacity = '0'; return; }
        const hr = host.getBoundingClientRect();
        const r  = target.getBoundingClientRect();
        ink.style.width     = r.width + 'px';
        ink.style.height    = r.height + 'px';
        ink.style.transform = 'translate(' + (r.left - hr.left + host.scrollLeft) + 'px,'
                                           + (r.top - hr.top + host.scrollTop) + 'px)';
        ink.style.opacity   = '1';
    }

    function navMode(s, mode) {
        if (s.host.getAttribute('data-nav-ink') !== mode) s.host.setAttribute('data-nav-ink', mode);
    }

    // Follow every frame while something resizes, then hand back to the spring
    // two quiet frames later.
    function navTrack(s) {
        navMode(s, 'track');
        placeNav(s);
        s.quiet = 0;
        if (s.frame) return;
        const tick = () => {
            placeNav(s);
            if (s.running.size || ++s.quiet < 2) { s.frame = requestAnimationFrame(tick); return; }
            s.frame = 0;
            navMode(s, 'glide');
        };
        s.frame = requestAnimationFrame(tick);
    }

    function navGlide(drawer) {
        if (!drawer || drawer.nodeType !== 1) return;
        const host = drawer.querySelector(':scope > .sidebar-content') || drawer;
        const ink  = host.querySelector(':scope > .nav-ink');
        const prev = _nav.get(drawer);
        if (prev && prev.host === host && prev.ink === ink) return;
        if (prev) disposeNavGlide(drawer);
        if (!ink) return;

        const s = { host, ink, target: null, running: new Set(), frame: 0, quiet: 0,
                    spotFrame: 0, spotRow: null, spotX: 0, spotY: 0 };

        s.mo = new MutationObserver(() => { if (!s.frame) placeNav(s); });
        s.mo.observe(host, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });

        s.ro = new ResizeObserver(() => navTrack(s));
        s.ro.observe(host);

        s.run = (e) => {
            if (e.propertyName !== 'grid-template-rows') return;
            s.running.add(e.target);
            navTrack(s);
        };
        s.end = (e) => {
            if (e.propertyName !== 'grid-template-rows') return;
            s.running.delete(e.target);
        };
        host.addEventListener('transitionrun', s.run);
        host.addEventListener('transitionend', s.end);
        host.addEventListener('transitioncancel', s.end);

        s.move = (e) => {
            if (e.pointerType !== 'mouse') return;
            const row = e.target.closest?.(NAV_ROW);
            if (!row || !drawer.contains(row)) return;
            s.spotRow = row; s.spotX = e.clientX; s.spotY = e.clientY;
            if (s.spotFrame) return;
            s.spotFrame = requestAnimationFrame(() => {
                s.spotFrame = 0;
                const r = s.spotRow.getBoundingClientRect();
                s.spotRow.style.setProperty('--nav-spot-x', (s.spotX - r.left) + 'px');
                s.spotRow.style.setProperty('--nav-spot-y', (s.spotY - r.top) + 'px');
                if (!s.spotRow.hasAttribute('data-nav-spot')) s.spotRow.setAttribute('data-nav-spot', '');
            });
        };
        drawer.addEventListener('pointermove', s.move, { passive: true });

        s.drawer = drawer;
        _nav.set(drawer, s);

        // First placement without motion, so the ink does not fly in from the
        // corner; the spring is armed a frame later. Late webfonts can still
        // nudge the rows, so place once more when they are in.
        navMode(s, 'place');
        placeNav(s);
        requestAnimationFrame(() => { if (_nav.get(drawer) === s && !s.frame) navMode(s, 'glide'); });
        document.fonts?.ready.then(() => { if (_nav.get(drawer) === s) placeNav(s); });
    }

    function disposeNavGlide(drawer) {
        const s = drawer && _nav.get(drawer);
        if (!s) return;
        _nav.delete(drawer);
        s.mo.disconnect();
        s.ro.disconnect();
        s.host.removeEventListener('transitionrun', s.run);
        s.host.removeEventListener('transitionend', s.end);
        s.host.removeEventListener('transitioncancel', s.end);
        drawer.removeEventListener('pointermove', s.move);
        cancelAnimationFrame(s.frame);
        cancelAnimationFrame(s.spotFrame);
        s.target?.removeAttribute('data-nav-ink-target');
        s.host.removeAttribute('data-nav-ink');
    }

    /* ---- List glide (I38) -------------------------------------------
     * The drawer's ink (I29) for menus and option lists. A host is a menu
     * panel ([role="menu"], rows [role="menuitem"]) or any element marked
     * data-dryl-glide="<row selector>" (the listbox of DrylSelect,
     * DrylMultiSelect and DrylAutocomplete, each column of DrylTimePicker).
     * dryl.popover calls glideScan(panel) once the panel is revealed and
     * glideRelease(panel) when it closes, so no component wires anything.
     *
     * The ink is the host's own ::before and the hover light its ::after —
     * pseudo-elements, because Blazor owns the host's children and a foreign
     * node between a menu and its menuitems breaks the role pair. JS writes
     * only data-glide* attributes and --glide-* custom properties on the
     * host; Blazor renders neither.
     *
     * The ink covers the row the user acted on last: the row under the mouse,
     * the focused row (DrylMenu's arrow keys move real focus) or the row the
     * component marks .is-highlighted (the listboxes' arrow keys). When the
     * mouse leaves it falls back to focus, then to the highlight, and fades
     * when there is neither. Geometry comes from the offsetParent chain, not
     * from getBoundingClientRect: the popover opens with a scale morph, and a
     * measured rect would bake that scale into the ink.
     * ---------------------------------------------------------------- */
    const _glide = new Map(); // host -> state
    const GLIDE_ENABLED = ':not([disabled]):not([aria-disabled="true"])';

    function glideRows(host) {
        const sel = host.getAttribute('data-dryl-glide') || '[role="menuitem"]';
        return sel + GLIDE_ENABLED;
    }

    function glideOffset(row, host) {
        let x = 0, y = 0;
        for (let n = row; n && n !== host; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
        return { x, y };
    }

    function glideUsable(s, row) {
        return !!row && row.isConnected && s.host.contains(row) && row.matches(s.rows) && row.offsetWidth > 0;
    }

    function glideFallback(s) {
        const active = document.activeElement;
        if (active && active !== s.host && s.host.contains(active)) {
            const row = active.closest?.(s.rows);
            if (glideUsable(s, row)) return row;
        }
        const hl = s.host.querySelector('.is-highlighted');
        return glideUsable(s, hl) ? hl : null;
    }

    function glideMode(s, mode) {
        if (s.host.getAttribute('data-glide') !== mode) s.host.setAttribute('data-glide', mode);
    }

    function glidePlace(s, animate) {
        const { host } = s;
        if (!glideUsable(s, s.active)) s.active = glideFallback(s);
        const row = s.active;
        if (!row) { host.removeAttribute('data-glide-on'); return; }
        const was = host.hasAttribute('data-glide-on');
        glideMode(s, animate && was && !reduced() ? 'glide' : 'place');
        const { x, y } = glideOffset(row, host);
        host.style.setProperty('--glide-x', x + 'px');
        host.style.setProperty('--glide-y', y + 'px');
        host.style.setProperty('--glide-w', row.offsetWidth + 'px');
        host.style.setProperty('--glide-h', row.offsetHeight + 'px');
        if (row.classList.contains('menu-item--danger')) host.setAttribute('data-glide-tone', 'danger');
        else host.removeAttribute('data-glide-tone');
        if (!was) host.setAttribute('data-glide-on', '');
        // A placement arms the spring a frame later, so the next move glides.
        if (host.getAttribute('data-glide') === 'place') {
            cancelAnimationFrame(s.arm);
            s.arm = requestAnimationFrame(() => { if (_glide.get(host) === s) glideMode(s, 'glide'); });
        }
    }

    function glideAttach(host) {
        if (_glide.has(host)) return;
        const s = { host, rows: glideRows(host), active: null, lastHl: null, arm: 0, frame: 0, px: 0, row: null };

        s.over = (e) => {
            if (e.pointerType !== 'mouse') return;
            const row = e.target.closest?.(s.rows);
            if (!row || !host.contains(row) || row === s.active) return;
            s.active = row;
            glidePlace(s, true);
        };
        s.move = (e) => {
            if (e.pointerType !== 'mouse') return;
            const row = e.target.closest?.(s.rows);
            if (!row || !host.contains(row)) return;
            // A mouse that moves again after the keyboard took the ink takes it
            // back, even without crossing into a child element (pointerover).
            if (row !== s.active && glideUsable(s, row)) { s.active = row; glidePlace(s, true); }
            s.row = row; s.px = e.clientX;
            if (s.frame) return;
            s.frame = requestAnimationFrame(() => {
                s.frame = 0;
                const r = s.row.getBoundingClientRect();
                const scale = s.row.offsetWidth ? r.width / s.row.offsetWidth : 1;
                host.style.setProperty('--glide-spot-x', ((s.px - r.left) / (scale || 1)) + 'px');
                if (!host.hasAttribute('data-glide-spot')) host.setAttribute('data-glide-spot', '');
            });
        };
        s.leave = (e) => {
            if (e.pointerType !== 'mouse') return;
            host.removeAttribute('data-glide-spot');
            s.active = glideFallback(s);
            glidePlace(s, true);
        };
        s.focus = (e) => {
            const row = e.target.closest?.(s.rows);
            if (!glideUsable(s, row) || row === s.active) return;
            s.active = row;
            glidePlace(s, true);
        };
        // Blazor moves .is-highlighted on the listboxes' arrow keys and
        // re-renders rows as an autocomplete query changes.
        s.mo = new MutationObserver(() => {
            const hl = host.querySelector('.is-highlighted');
            if (hl !== s.lastHl) { s.lastHl = hl; if (glideUsable(s, hl)) s.active = hl; }
            glidePlace(s, true);
        });
        // characterData: rows keyed by index are rewritten in place as a query
        // changes, which can change a row's height without any class change.
        s.mo.observe(host, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
        s.ro = new ResizeObserver(() => glidePlace(s, false));
        s.ro.observe(host);

        // A DrylMultiSelect row collapsing under a search (I51) moves every row
        // below it for the length of its track transition, and nothing above
        // fires while it does. Re-place every frame until each one has ended.
        s.tracks = 0;
        s.follow = 0;
        const isTrack = (e) => e.target !== host && e.propertyName === 'grid-template-rows';
        const followFrame = () => {
            s.follow = 0;
            if (_glide.get(host) !== s || s.tracks <= 0) return;
            glidePlace(s, false);
            s.follow = requestAnimationFrame(followFrame);
        };
        s.trackRun = (e) => {
            if (!isTrack(e)) return;
            s.tracks++;
            if (!s.follow) s.follow = requestAnimationFrame(followFrame);
        };
        s.trackEnd = (e) => {
            if (!isTrack(e)) return;
            s.tracks = Math.max(0, s.tracks - 1);
            if (s.tracks === 0) glidePlace(s, false);
        };

        host.addEventListener('transitionrun', s.trackRun);
        host.addEventListener('transitionend', s.trackEnd);
        host.addEventListener('transitioncancel', s.trackEnd);
        host.addEventListener('pointerover', s.over);
        host.addEventListener('pointermove', s.move, { passive: true });
        host.addEventListener('pointerleave', s.leave);
        host.addEventListener('focusin', s.focus);
        _glide.set(host, s);

        // data-glide from the start: it is what hands the rows' static fill
        // over to the ink, even before there is a row to cover.
        glideMode(s, 'place');
        s.lastHl = host.querySelector('.is-highlighted');
        s.active = glideFallback(s);
        glidePlace(s, false);
    }

    function glideDetach(host) {
        const s = _glide.get(host);
        if (!s) return;
        _glide.delete(host);
        s.mo.disconnect();
        s.ro.disconnect();
        host.removeEventListener('pointerover', s.over);
        host.removeEventListener('pointermove', s.move);
        host.removeEventListener('pointerleave', s.leave);
        host.removeEventListener('focusin', s.focus);
        host.removeEventListener('transitionrun', s.trackRun);
        host.removeEventListener('transitionend', s.trackEnd);
        host.removeEventListener('transitioncancel', s.trackEnd);
        cancelAnimationFrame(s.arm);
        cancelAnimationFrame(s.frame);
        cancelAnimationFrame(s.follow);
        for (const a of ['data-glide', 'data-glide-on', 'data-glide-tone', 'data-glide-spot']) host.removeAttribute(a);
        for (const p of ['--glide-x', '--glide-y', '--glide-w', '--glide-h', '--glide-spot-x']) host.style.removeProperty(p);
    }

    function glideHosts(panel) {
        const hosts = panel.matches('[role="menu"], [data-dryl-glide]') ? [panel] : [];
        return hosts.concat(Array.from(panel.querySelectorAll('[data-dryl-glide]')));
    }

    // Content can render after the reveal (DrylTimePicker's columns arrive
    // a render later), so the panel is watched for hosts until it closes.
    const _glidePanels = new Map(); // panel -> MutationObserver

    function glideScan(panel) {
        if (!panel || panel.nodeType !== 1) return;
        const scan = () => { for (const host of glideHosts(panel)) glideAttach(host); };
        scan();
        if (_glidePanels.has(panel)) return;
        const mo = new MutationObserver(scan);
        mo.observe(panel, { subtree: true, childList: true });
        _glidePanels.set(panel, mo);
    }

    function glideRelease(panel) {
        if (!panel || panel.nodeType !== 1) return;
        _glidePanels.get(panel)?.disconnect();
        _glidePanels.delete(panel);
        for (const host of [..._glide.keys()]) if (host === panel || panel.contains(host) || !host.isConnected) glideDetach(host);
    }

    /* ---- Tree glide (I41) --------------------------------------------
     * treeGlide(root) lays the ink under the selected row of a DrylTreeView
     * and runs the accent thread to it: one elbow per level, from the top of
     * each group on the way down to the row on the path. A selection inside a
     * closed folder hands the ink to the outermost closed folder, empty
     * (data-tree-ink-retreat), and the ink comes back when the folder opens.
     *
     * The rows' `class` is the signal, as in navGlide. When the selection or
     * the covered folder changes, the ink springs ("glide"); when a folder
     * moves a row the ink already covers, it follows frame by frame ("track").
     * Geometry comes from the offsetParent chain: a tree can sit in a popover
     * that opens with a scale morph, and a stagger moves the rows' contents
     * but never their boxes. All state lives in data-* attributes and inline
     * custom properties: Blazor rewrites `class` on its next render.
     * ---------------------------------------------------------------- */
    const _tree = new WeakMap(); // root -> state
    const TREE_ROW = '.tree-row';

    function treeTarget(host) {
        const selected = host.querySelector(TREE_ROW + '.is-selected');
        if (!selected) return null;
        let shown = selected;
        for (let fold = selected.closest('.tree-fold:not(.is-open)'); fold && host.contains(fold);
             fold = fold.parentElement?.closest('.tree-fold:not(.is-open)')) {
            shown = fold.parentElement.querySelector(':scope > ' + TREE_ROW);
        }
        return shown;
    }

    function treePath(s, target) {
        const groups = new Set(), rows = new Set();
        for (let row = target; row;) {
            const group = row.parentElement?.closest('.tree-group');
            if (!group || !s.host.contains(group)) break;
            groups.add(group);
            group.style.setProperty('--tree-thread', (row.offsetTop + row.offsetHeight / 2) + 'px');
            group.setAttribute('data-tree-path', '');
            row = group.closest('.tree-fold').parentElement.querySelector(':scope > ' + TREE_ROW);
            row.setAttribute('data-tree-path', '');
            rows.add(row);
        }
        for (const group of s.groups) {
            if (groups.has(group)) continue;
            group.removeAttribute('data-tree-path');
            group.style.setProperty('--tree-thread', '0px');
        }
        for (const row of s.rows) if (!rows.has(row)) row.removeAttribute('data-tree-path');
        s.groups = groups;
        s.rows = rows;
    }

    function treePlace(s) {
        const { host } = s;
        const target = s.target = treeTarget(host);
        if (!target) { host.removeAttribute('data-tree-ink-on'); treePath(s, null); return; }
        const { x, y } = glideOffset(target, host);
        host.style.setProperty('--tree-ink-x', x + 'px');
        host.style.setProperty('--tree-ink-y', y + 'px');
        host.style.setProperty('--tree-ink-w', target.offsetWidth + 'px');
        host.style.setProperty('--tree-ink-h', target.offsetHeight + 'px');
        host.setAttribute('data-tree-ink-on', '');
        if (target.classList.contains('is-selected')) host.removeAttribute('data-tree-ink-retreat');
        else host.setAttribute('data-tree-ink-retreat', '');
        treePath(s, target);
    }

    function treeMode(s, mode) {
        if (s.host.getAttribute('data-tree-ink') !== mode) s.host.setAttribute('data-tree-ink', mode);
    }

    function treeTrack(s) {
        treeMode(s, 'track');
        treePlace(s);
        s.quiet = 0;
        if (s.frame) return;
        const tick = () => {
            treePlace(s);
            if (s.running.size || ++s.quiet < 2) { s.frame = requestAnimationFrame(tick); return; }
            s.frame = 0;
            treeMode(s, 'glide');
        };
        s.frame = requestAnimationFrame(tick);
    }

    function treeGlide(root) {
        if (!root || root.nodeType !== 1 || _tree.has(root)) return;
        const s = { host: root, target: null, groups: new Set(), rows: new Set(), running: new Set(),
                    frame: 0, quiet: 0, arm: 0, hold: 0, holdNext: 0, width: root.offsetWidth,
                    spotFrame: 0, spotRow: null, spotX: 0, spotY: 0 };

        s.mo = new MutationObserver(() => {
            // A new target springs, and a fold's transition in the same change
            // must not hand it over to the frame-by-frame track.
            if (treeTarget(root) !== s.target) {
                cancelAnimationFrame(s.hold);
                cancelAnimationFrame(s.holdNext);
                s.hold = requestAnimationFrame(() => {
                    s.holdNext = requestAnimationFrame(() => { s.hold = 0; s.holdNext = 0; });
                });
                if (s.frame) { cancelAnimationFrame(s.frame); s.frame = 0; }
                treeMode(s, 'glide');
                treePlace(s);
            } else if (!s.frame) treePlace(s);
        });
        s.mo.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });

        s.ro = new ResizeObserver(() => {
            if (root.offsetWidth === s.width) return;
            s.width = root.offsetWidth;
            treeTrack(s);
        });
        s.ro.observe(root);

        s.run = (e) => {
            if (e.propertyName !== 'grid-template-rows') return;
            s.running.add(e.target);
            if (!s.hold) treeTrack(s);
        };
        s.end = (e) => {
            if (e.propertyName !== 'grid-template-rows') return;
            s.running.delete(e.target);
        };
        root.addEventListener('transitionrun', s.run);
        root.addEventListener('transitionend', s.end);
        root.addEventListener('transitioncancel', s.end);

        s.move = (e) => {
            if (e.pointerType !== 'mouse') return;
            const row = e.target.closest?.(TREE_ROW);
            if (!row || !root.contains(row)) return;
            s.spotRow = row; s.spotX = e.clientX; s.spotY = e.clientY;
            if (s.spotFrame) return;
            s.spotFrame = requestAnimationFrame(() => {
                s.spotFrame = 0;
                const r = s.spotRow.getBoundingClientRect();
                const scale = s.spotRow.offsetWidth ? r.width / s.spotRow.offsetWidth : 1;
                s.spotRow.style.setProperty('--tree-spot-x', ((s.spotX - r.left) / (scale || 1)) + 'px');
                s.spotRow.style.setProperty('--tree-spot-y', ((s.spotY - r.top) / (scale || 1)) + 'px');
                if (!s.spotRow.hasAttribute('data-tree-spot')) s.spotRow.setAttribute('data-tree-spot', '');
            });
        };
        root.addEventListener('pointermove', s.move, { passive: true });
        _tree.set(root, s);

        // First placement without motion; the spring is armed a frame later, and
        // late webfonts can still nudge the rows.
        treeMode(s, 'place');
        treePlace(s);
        s.arm = requestAnimationFrame(() => { if (_tree.get(root) === s && !s.frame) treeMode(s, 'glide'); });
        document.fonts?.ready.then(() => { if (_tree.get(root) === s) treePlace(s); });
    }

    function disposeTreeGlide(root) {
        const s = root && _tree.get(root);
        if (!s) return;
        _tree.delete(root);
        s.mo.disconnect();
        s.ro.disconnect();
        root.removeEventListener('transitionrun', s.run);
        root.removeEventListener('transitionend', s.end);
        root.removeEventListener('transitioncancel', s.end);
        root.removeEventListener('pointermove', s.move);
        for (const id of [s.frame, s.spotFrame, s.arm, s.hold, s.holdNext]) cancelAnimationFrame(id);
        for (const group of s.groups) { group.removeAttribute('data-tree-path'); group.style.removeProperty('--tree-thread'); }
        for (const row of s.rows) row.removeAttribute('data-tree-path');
        for (const a of ['data-tree-ink', 'data-tree-ink-on', 'data-tree-ink-retreat']) root.removeAttribute(a);
        for (const p of ['--tree-ink-x', '--tree-ink-y', '--tree-ink-w', '--tree-ink-h']) root.style.removeProperty(p);
    }

    /* ---- Reveal -----------------------------------------------------
     * A target counts as in view once `threshold` of it is visible OR it
     * fills `threshold` of the viewport. The ratio alone never fires on a
     * target taller than viewport / threshold — a long grid on a phone
     * stayed invisible however far you scrolled. Two observers carry the
     * two halves: one on the ratio, one on a root shrunk by `threshold`
     * from the bottom (any overlap there = the target reaches that far up).
     *
     * Stagger observes each direct child on its own, so a long list lands
     * row by row as it scrolls in, and the delay counts within the batch
     * that arrives together (capped), not from the top of the list. Shown
     * children carry [data-revealed] — an attribute Blazor does not own,
     * unlike `class`. Children added later are picked up by a
     * MutationObserver and come in the same way.
     * ---------------------------------------------------------------- */
    const REVEAL_STAGGER_CAP = 10; // a full screen of tiles still settles quickly

    function observe(el, dotnetRef, opts) {
        if (!el || el.nodeType !== 1 || _reveal.has(el)) return;
        opts = opts || {};
        const once      = opts.once !== false;
        const stagger   = !!opts.stagger;
        const threshold = Math.min(1, Math.max(0, typeof opts.threshold === 'number' ? opts.threshold : 0.15));

        // No observer support or reduced motion → show immediately, no animation.
        if (reduced() || !('IntersectionObserver' in window)) {
            el.classList.add('is-revealed');
            return;
        }

        const seen    = new WeakMap(); // target -> { ratio, reach }
        const pending = new Set();
        const state   = { observers: [], mo: null, frame: 0 };

        const show = (target, on) => {
            if (!stagger) { target.classList.toggle('is-revealed', on); return; }
            if (on) target.setAttribute('data-revealed', '');
            else    target.removeAttribute('data-revealed');
        };

        // Batch what arrives in one frame so it staggers in document order.
        const flush = () => {
            state.frame = 0;
            const batch = Array.from(pending).sort((a, b) =>
                a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
            pending.clear();
            batch.forEach((target, i) => {
                if (stagger) target.style.setProperty('--reveal-i', Math.min(i, REVEAL_STAGGER_CAP));
                show(target, true);
            });
        };

        const update = (key) => (entries) => {
            entries.forEach((entry) => {
                const target = entry.target;
                const s = seen.get(target) || { ratio: false, reach: false };
                s[key] = key === 'ratio'
                    ? entry.isIntersecting && entry.intersectionRatio >= threshold
                    : entry.isIntersecting;
                seen.set(target, s);

                if (s.ratio || s.reach) {
                    if (once) state.observers.forEach((io) => io.unobserve(target));
                    pending.add(target);
                    if (!state.frame) state.frame = requestAnimationFrame(flush);
                } else if (!once) {
                    pending.delete(target);
                    show(target, false);
                }
            });
        };

        state.observers = [
            new IntersectionObserver(update('ratio'), { threshold: [0, threshold] }),
            new IntersectionObserver(update('reach'), { rootMargin: `0px 0px -${threshold * 100}% 0px` })
        ];
        const watch   = (target) => state.observers.forEach((io) => io.observe(target));
        const unwatch = (target) => { state.observers.forEach((io) => io.unobserve(target)); pending.delete(target); };

        if (stagger) {
            Array.from(el.children).forEach(watch);
            state.mo = new MutationObserver((muts) => muts.forEach((m) => {
                m.addedNodes.forEach((n) => { if (n.nodeType === 1 && n.parentNode === el) watch(n); });
                m.removedNodes.forEach((n) => { if (n.nodeType === 1) unwatch(n); });
            }));
            state.mo.observe(el, { childList: true });
        } else {
            watch(el);
        }
        _reveal.set(el, state);
    }

    function unobserve(el) {
        const s = _reveal.get(el);
        if (!s) return;
        s.observers.forEach((io) => io.disconnect());
        s.mo?.disconnect();
        cancelAnimationFrame(s.frame);
        _reveal.delete(el);
    }

    /* ---- FLIP glide -------------------------------------------------
     * autoFlip(root) remembers the position of every [data-cid] descendant
     * (root-relative, scroll- and in-flight-transform-compensated); when a
     * STRUCTURAL mutation (a [data-cid] node added/removed/moved) changes
     * their layout, the delta is applied as an inverted transform and
     * released after one forced reflow, so the element glides
     * (transform-only) back to its new identity position over the fixed
     * --dur-med/--ease-spring vocabulary. Non-structural mutations (chart
     * SVG redraws, aura elements, tooltips) never replay the glide.
     * Reduced-motion users get the plain, unanimated reflow (no-op).
     * ---------------------------------------------------------------- */
    function autoFlip(root) {
        if (!root || _flip.has(root)) return;
        if (reduced()) return;

        // Baselines are stored relative to the node's nearest [data-cid] ancestor
        // (canvas nodes nest!). Local deltas mean: when a card glides, its children
        // ride along on the card's transform instead of each being inverted again
        // (a root-relative scheme double-moves every descendant of a moved node).
        // They are also scroll- and in-flight-transform-compensated, so neither
        // scrolling nor a half-finished enter/glide animation reads as movement.
        let rects = new Map();
        const anchorOf = (el) => {
            for (let n = el.parentElement; n && n !== root; n = n.parentElement)
                if (n.hasAttribute('data-cid')) return n;
            return root;
        };
        const measure = () => {
            const out = new Map();
            for (const el of root.querySelectorAll('[data-cid]')) {
                const anchor = anchorOf(el);
                const r = el.getBoundingClientRect();
                const rA = anchor.getBoundingClientRect();
                // Sum the transforms between el (inclusive) and its anchor
                // (exclusive) — our own glide plus any presence-enter wrapper —
                // so the stored position is the true layout slot, not the
                // visually interpolated mid-animation frame.
                let tx = 0, ty = 0;
                for (let n = el; n && n !== anchor; n = n.parentElement) {
                    const t = getComputedStyle(n).transform;
                    if (t && t !== 'none') { const m = new DOMMatrixReadOnly(t); tx += m.e; ty += m.f; }
                }
                out.set(el.getAttribute('data-cid'), {
                    el,
                    left: r.left - tx - rA.left + (anchor === root ? root.scrollLeft : 0),
                    top: r.top - ty - rA.top + (anchor === root ? root.scrollTop : 0),
                    tx, ty,
                });
            }
            return out;
        };
        let settle = 0;
        const play = () => {
            // Pass 1: measure everything BEFORE any style is written.
            const next = measure();
            // Pass 2: invert old-vs-next deltas. The glide starts from the node's
            // current visual position (layout delta + any in-flight offset) so an
            // interrupted glide continues seamlessly instead of restarting.
            const moved = [];
            for (const [cid, now] of next) {
                const prev = rects.get(cid);
                if (!prev) continue;
                const dx = prev.left + now.tx - now.left;
                const dy = prev.top + now.ty - now.top;
                if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
                now.el.style.transition = 'none';
                now.el.style.transform = `translate(${dx}px, ${dy}px)`;
                moved.push(now.el);
            }
            if (moved.length) {
                void root.offsetWidth; // commit the inverted transforms in one reflow…
                for (const el of moved) {
                    // …then release them, still pre-paint, so the transition
                    // provably starts from the inverted position (a rAF release
                    // races the style flush and can skip the glide entirely).
                    el.style.transition = 'transform var(--dur-med) var(--ease-spring)';
                    el.style.transform = '';
                    el.addEventListener('transitionend', () => { el.style.transition = ''; }, { once: true });
                }
            }
            rects = next;
            // Re-baseline once everything is at rest: a measurement taken while
            // an enter animation was mid-flight would otherwise stay poisoned
            // until the next structural change glides every node at once.
            clearTimeout(settle);
            settle = setTimeout(() => { rects = measure(); }, 600);
        };
        // Only structural changes to the artifact tree replay the glide — a chart
        // redrawing its SVG internals, an aura element or a tooltip must not
        // re-invert every node on the canvas (that constant replay reads as
        // flicker). Check the fragment root itself first: querySelector never
        // matches the root of an added/removed fragment.
        const structural = (muts) => {
            for (const m of muts) {
                for (const list of [m.addedNodes, m.removedNodes]) {
                    for (const n of list) {
                        if (n.nodeType === 1 && (n.matches('[data-cid]') || n.querySelector('[data-cid]')))
                            return true;
                    }
                }
            }
            return false;
        };
        const observer = new MutationObserver((muts) => { if (structural(muts)) play(); });
        observer.observe(root, { childList: true, subtree: true, attributes: false });
        rects = measure();
        _flip.set(root, { observer, dispose: () => clearTimeout(settle) });
    }

    function stopAutoFlip(root) {
        const s = root && _flip.get(root);
        if (s) { s.observer.disconnect(); s.dispose(); _flip.delete(root); }
    }

    /* ---- Count-up ---------------------------------------------------
     * countUp(el, text) tweens the FIRST number found in `text` from the
     * value the element last landed on (0 initially) up to the target,
     * writing prefix and suffix through unchanged. Carries DrylStat's
     * CountUp parameter.
     *
     * Two properties make this safe to point at Blazor-owned DOM:
     *   1. The final frame always writes `text` verbatim, so a misread
     *      grouping/decimal separator is at worst a cosmetic mid-tween
     *      frame — never a wrong end value.
     *   2. Blazor only patches a text node whose *virtual* value changed,
     *      so an unrelated re-render never fights the tween; the next real
     *      value change resets the target and the tween continues from
     *      wherever it had landed.
     *
     * Duration comes from --dur-slow (rule 2.1: no literals) and the
     * easing mirrors --ease-out. Reduced motion writes the text directly.
     * ---------------------------------------------------------------- */
    // Digits plus every separator a formatted number may carry: '.', ',', plain,
    // non-breaking and narrow no-break space (de-DE / fr-FR group with the latter two).
    const SEPS   = '.,\\u00A0\\u202F ';
    const NUMBER = new RegExp('-?\\d[\\d' + SEPS + ']*\\d|-?\\d');

    function slowMs() {
        const raw = getComputedStyle(document.documentElement).getPropertyValue('--dur-slow').trim();
        const ms = raw.endsWith('ms') ? parseFloat(raw) : raw.endsWith('s') ? parseFloat(raw) * 1000 : NaN;
        return isFinite(ms) && ms > 0 ? ms : 420;
    }

    // Split a number token into its separators so intermediate frames look like
    // the target: the last separator followed by 1–2 digits is the decimal point,
    // anything else is grouping.
    function shapeOf(token) {
        const m = token.match(/[.,](\d+)$/);
        const decimals = m && m[1].length <= 2 ? m[1].length : 0;
        const decSep = decimals ? token[token.length - decimals - 1] : '';
        const body = decimals ? token.slice(0, -decimals - 1) : token;
        const grp = (body.match(new RegExp('[' + SEPS + ']')) || [''])[0];
        return { decimals, decSep: decSep || '.', grp };
    }

    function toNumber(token, shape) {
        let s = token;
        if (shape.grp) s = s.split(shape.grp).join('');
        if (shape.decimals) s = s.slice(0, -shape.decimals - 1) + '.' + s.slice(-shape.decimals);
        return parseFloat(s);
    }

    function render(value, shape) {
        const neg = value < 0;
        const fixed = Math.abs(value).toFixed(shape.decimals);
        let [int, dec] = fixed.split('.');
        if (shape.grp) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, shape.grp);
        return (neg ? '-' : '') + int + (dec ? shape.decSep + dec : '');
    }

    function countUp(el, text) {
        if (!el) return;
        text = String(text ?? '');

        const prev = el.__drylCount;
        if (prev) { cancelAnimationFrame(prev.raf); el.__drylCount = null; }

        const token = text.match(NUMBER);
        if (!token || reduced()) { el.textContent = text; return; }

        const shape = shapeOf(token[0]);
        const to = toNumber(token[0], shape);
        const from = prev && isFinite(prev.value) ? prev.value : 0;
        if (!isFinite(to) || to === from) { el.textContent = text; el.__drylCount = { value: to, raf: 0 }; return; }

        const head = text.slice(0, token.index);
        const tail = text.slice(token.index + token[0].length);
        const dur = slowMs();
        const t0 = performance.now();

        const step = (now) => {
            if (!el.isConnected) { el.__drylCount = null; return; }
            const p = Math.min(1, (now - t0) / dur);
            // easeOutCubic — the JS mirror of --ease-out's decelerating shape.
            const eased = 1 - Math.pow(1 - p, 3);
            if (p < 1) {
                el.textContent = head + render(from + (to - from) * eased, shape) + tail;
                el.__drylCount.raf = requestAnimationFrame(step);
            } else {
                el.textContent = text;   // land on the exact string Blazor rendered
                el.__drylCount = { value: to, raf: 0 };
            }
        };
        el.__drylCount = { value: to, raf: requestAnimationFrame(step) };
    }

    /* ---- Collapse: an in-flow element leaving its place -------------
     * collapse(el) plays a two-beat exit on an element that stays in the
     * flow — first it shrinks, blurs and fades where it stands, then the
     * space it held closes so its neighbours glide up rather than jump. The
     * returned promise settles when the space is closed; the element keeps
     * its collapsed end state (fill: forwards) until the caller unmounts it.
     * The gap its flex/grid parent puts between it and a sibling closes too,
     * via a negative margin, so nothing snaps on unmount.
     *
     * restore(el) plays the same exit backwards — for a host that answered a
     * dismiss request by keeping the element after all.
     *
     * Duration is --dur-choreo (a multi-step one-shot), easing --ease-in-out.
     * Reduced motion skips the movement and settles at once.
     * ---------------------------------------------------------------- */
    function tokenMs(name, fallback) {
        const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        const ms = raw.endsWith('ms') ? parseFloat(raw) : raw.endsWith('s') ? parseFloat(raw) * 1000 : NaN;
        return isFinite(ms) && ms > 0 ? ms : fallback;
    }

    function collapse(el) {
        if (!el || el.nodeType !== 1 || !el.isConnected || reduced()) return Promise.resolve();
        if (el.__drylCollapse) return el.__drylCollapse.finished.then(() => {}, () => {});

        const cs = getComputedStyle(el);
        const parent = el.parentElement;
        const pcs = parent ? getComputedStyle(parent) : null;
        const hasSibling = !!(el.previousElementSibling || el.nextElementSibling);
        let gap = 0;
        if (pcs && hasSibling) {
            const flexColumn = pcs.display.includes('flex') && pcs.flexDirection.startsWith('column');
            if (flexColumn || pcs.display.includes('grid')) gap = parseFloat(pcs.rowGap) || 0;
        }

        const h = el.getBoundingClientRect().height;
        const held = {
            height: h + 'px',
            paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom,
            borderTopWidth: cs.borderTopWidth, borderBottomWidth: cs.borderBottomWidth,
            marginBottom: cs.marginBottom
        };
        const gone = { opacity: 0, transform: 'scale(0.94) translateY(-4px)', filter: 'blur(6px)' };
        const easing = getComputedStyle(document.documentElement).getPropertyValue('--ease-in-out').trim() || 'ease-in-out';

        el.style.overflow = 'hidden';
        el.style.minHeight = '0';
        el.style.pointerEvents = 'none';
        const animation = el.animate([
            { offset: 0,    opacity: 1, transform: 'none', filter: 'blur(0)', ...held },
            { offset: 0.45, ...gone, ...held },
            { offset: 1,    ...gone,
              height: '0px', paddingTop: '0px', paddingBottom: '0px',
              borderTopWidth: '0px', borderBottomWidth: '0px',
              marginBottom: `calc(${cs.marginBottom} - ${gap}px)` }
        ], { duration: tokenMs('--dur-choreo', 900), easing, fill: 'forwards' });
        el.__drylCollapse = animation;
        return animation.finished.then(() => {}, () => {});
    }

    function restore(el) {
        const animation = el?.__drylCollapse;
        if (!animation) return;
        el.__drylCollapse = null;
        const clear = () => {
            animation.cancel();
            el.style.overflow = el.style.minHeight = el.style.pointerEvents = '';
        };
        if (reduced()) { clear(); return; }
        animation.onfinish = clear;
        animation.reverse();
    }

    return { onExit, clearExit, moveIndicator, disposeIndicator, navGlide, disposeNavGlide, glideScan, glideRelease, treeGlide, disposeTreeGlide, observe, unobserve, autoFlip, stopAutoFlip, countUp, collapse, restore };
})();

/* ──────────────────────────────────────────────────────────
 * dryl.proposal — aims the accept wave of AiState.Proposed (I20).
 *
 * When a human accepts a proposal, the host moves the surface from
 * Proposed to Generated and DrylAuraElements renders .ai-aura-wave.
 * The wave should start where the human acted. Rather than measure
 * the wave after Blazor rendered it (a round trip late, so it would
 * start somewhere and jump), the start point is written onto the
 * surface at input time, as --ai-wave-x / --ai-wave-y; the wave reads
 * them from its first frame. No interop call, nothing per component.
 *
 *   pointer-down inside a .ai-aura.ai-proposed surface → its point
 *   Enter / Space with focus inside one          → the focused
 *                                                   element's centre
 *   anything else                                 → no stamp: centre
 *
 * Every pointer-down and key press first clears the previous stamp,
 * so a click inside a card followed by an "accept all" elsewhere does
 * not start the card's wave at the old click. A stamp whose wave is
 * still in flight (.ai-from-proposed) is kept until the next clear,
 * so clicking elsewhere mid-wave does not make the wave jump.
 * ────────────────────────────────────────────────────────── */
window.dryl.proposal = (() => {
    const stamped = new Set();

    function clear() {
        for (const host of stamped) {
            if (host.isConnected && host.classList.contains('ai-from-proposed')) continue;
            host.style.removeProperty('--ai-wave-x');
            host.style.removeProperty('--ai-wave-y');
            stamped.delete(host);
        }
    }

    function stamp(host, x, y) {
        const r = host.getBoundingClientRect();
        // The wave is positioned against the padding box, so leave the border out.
        host.style.setProperty('--ai-wave-x', `${x - r.left - (host.clientLeft || 0)}px`);
        host.style.setProperty('--ai-wave-y', `${y - r.top - (host.clientTop || 0)}px`);
        stamped.add(host);
    }

    const hostOf = node => (node && node.closest ? node.closest('.ai-aura.ai-proposed') : null);

    function onPointerDown(e) {
        clear();
        const host = hostOf(e.target);
        if (host) stamp(host, e.clientX, e.clientY);
    }

    function onKeyDown(e) {
        clear();
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const focused = document.activeElement;
        const host = hostOf(focused);
        if (!host) return;
        const r = focused.getBoundingClientRect();
        stamp(host, r.left + r.width / 2, r.top + r.height / 2);
    }

    let installed = false;
    function install(doc) {
        if (installed || !doc) return;
        installed = true;
        doc.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
        doc.addEventListener('keydown', onKeyDown, { capture: true, passive: true });
    }
    if (typeof document !== 'undefined') install(document);

    return { install, onPointerDown, onKeyDown, stamped };
})();

/* ──────────────────────────────────────────────────────────
 * dryl.morph — FLIP, the engine behind DrylMorph, DrylRouteTransition,
 *   the dialog handoff, table row reordering and the canvas.
 *
 * First / Last / Invert / Play. capture() measures every morph target
 * where it currently sits; the caller then mutates state and waits for
 * Blazor to render; play() measures again and animates each target from
 * where it was to where it now is.
 *
 * Why not the View Transition API: it replaces the live page with
 * snapshots for the duration of a transition and swaps back at the end,
 * which is visible across the whole viewport — text antialiasing shifts,
 * backdrop-filter surfaces recomposite — even when one card changed. FLIP
 * leaves the page live and animates exactly the elements that moved.
 *
 * Targets announce themselves with [data-dryl-morph="{name}"] rather than
 * being registered from .NET: a Blazor ElementReference cannot be passed
 * inside a nested object, and the DOM already knows where everything is.
 * ────────────────────────────────────────────────────────── */
window.dryl.morph = (() => {
    // name -> { x, y, w, h, ghost } captured before the mutation. `ghost` is a
    // detached clone of the element as it looked then: Blazor has thrown the
    // real node away by the time the morph plays, and a morph that reads as one
    // object needs the old face to hand over to the new one.
    let first = new Map();
    let layer = null;
    let live = 0;

    // Attributes a clone must not keep: a duplicate id, a `popover` that would
    // make the clone display:none outside the top layer, and the morph markers
    // themselves — a ghost that answered targets() would be measured as if it
    // were the element it stands in for.
    const SCRUB = ['id', 'popover', 'data-dryl-morph', 'data-dryl-morph-depth', 'inert'];

    // Inherited type a clone loses by hanging off <body> instead of its own
    // parent chain. Carried over so the ghost is the same shape it was.
    const INHERITED = ['font-family', 'font-size', 'font-weight', 'font-style',
                       'line-height', 'letter-spacing', 'text-align', 'color', 'direction'];

    // Above this, a clone stops being cheap. Such a target still morphs — it
    // just moves and scales as one piece instead of handing over to a ghost.
    const MAX_GHOST_NODES = 400;

    function targets() {
        return document.querySelectorAll('[data-dryl-morph]');
    }

    function scrub(node) {
        for (const a of SCRUB) node.removeAttribute(a);
        for (const child of node.children) scrub(child);
    }

    function snapshot(el, rect) {
        if (el.getElementsByTagName('*').length > MAX_GHOST_NODES) return null;
        const ghost = el.cloneNode(true);
        scrub(ghost);
        const cs = getComputedStyle(el);
        for (const p of INHERITED) ghost.style.setProperty(p, cs.getPropertyValue(p));
        ghost.classList.add('dryl-morph-ghost');
        // Forced, not merely set: the clone keeps the classes it was measured
        // with, and those may size it against a parent it no longer has.
        for (const [prop, value] of [['width', rect.width + 'px'], ['height', rect.height + 'px'],
                                     ['min-width', '0'], ['min-height', '0'],
                                     ['max-width', 'none'], ['max-height', 'none']])
            ghost.style.setProperty(prop, value, 'important');
        return ghost;
    }

    // The ghosts live in the top layer, because what they stand in for may have
    // been there too (a dialog, the canvas), and nothing below the top layer can
    // be drawn over it. A browser without the Popover API keeps them in flow at
    // position: fixed, which is where everything else already sits.
    function ghostLayer() {
        if (!layer || !layer.isConnected) {
            layer = document.createElement('div');
            layer.className = 'dryl-morph-ghosts';
            layer.setAttribute('popover', 'manual');
            layer.setAttribute('aria-hidden', 'true');
            document.body.appendChild(layer);
        }
        // Re-opened every time: the top layer stacks by order of opening, and
        // what a ghost stands in for (a dialog handing over to the next one)
        // may well have been opened after the holder was.
        try { layer.hidePopover && layer.hidePopover(); } catch (_) { /* not open */ }
        try { layer.showPopover && layer.showPopover(); } catch (_) { /* no Popover API */ }
        return layer;
    }

    function release(ghost) {
        ghost.remove();
        if (--live <= 0) {
            live = 0;
            if (layer) { try { layer.hidePopover && layer.hidePopover(); } catch (_) { /* already closed */ } }
        }
    }

    function capture() {
        first = new Map();
        // Read every rect before writing anything: interleaving reads and
        // writes would force a layout pass per target.
        const seen = [];
        for (const el of targets()) {
            const name = el.getAttribute('data-dryl-morph');
            if (!name) continue;
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) continue;
            seen.push({ name, el, r });
        }
        for (const s of seen) {
            first.set(s.name, {
                x: s.r.x, y: s.r.y, w: s.r.width, h: s.r.height,
                ghost: snapshot(s.el, s.r)
            });
        }
    }

    function clear() { first = new Map(); }

    // capture() now, play() from inside the render that changes `root`.
    //
    // On Blazor Server the render and the play() call are separate messages:
    // the new state reaches the DOM, gets painted at its final size, and only a
    // round trip later does play() put it back where it came from — a frame of
    // the finished state, gone again, then the movement. A MutationObserver
    // callback is a microtask, so playing from there inverts the new state
    // before the browser has painted it once. Only a mutation that brings in a
    // captured target counts: an unrelated status line updating in the meantime
    // must not spend the morph.
    let armed = null;

    function disarm() {
        if (!armed) return;
        armed.observer.disconnect();
        clearTimeout(armed.timer);
        armed = null;
    }

    // `root` null watches the whole document — what IDrylMorph does, since its
    // targets can be anywhere. A render that brings in no target (a class change
    // that only resizes) never fires the observer; the caller's own play()
    // after the render covers that, and is a no-op once arm() has played.
    function arm(root, durationMs, enterMs) {
        disarm();
        root = root || document.body;
        capture();
        if (!first.size) return;
        const names = new Set(first.keys());
        const brings = (node) => node.nodeType === 1 && (
            names.has(node.getAttribute('data-dryl-morph'))
            || [...node.querySelectorAll('[data-dryl-morph]')].some(n => names.has(n.getAttribute('data-dryl-morph'))));
        // A target can also change in place — the canvas going fullscreen is a
        // class on the same element — so a changed class on a captured target
        // counts as well.
        const restyles = (r) => r.type === 'attributes' && r.target.nodeType === 1
            && names.has(r.target.getAttribute('data-dryl-morph'));
        const observer = new MutationObserver((records) => {
            if (!records.some(r => restyles(r) || [...r.addedNodes].some(brings))) return;
            disarm();
            // A target that has just been given a popover only reaches its real
            // geometry in the top layer, and its own showPopover() call is a
            // round trip away. Promoted here, the morph measures where it is
            // going instead of jumping there halfway through; the later call
            // then finds it open, which dryl.topLayer.show already tolerates.
            for (const el of targets()) {
                if (!names.has(el.getAttribute('data-dryl-morph')) || !el.hasAttribute('popover')) continue;
                try { if (!el.matches(':popover-open')) el.showPopover(); } catch (_) { /* no Popover API */ }
            }
            play(durationMs, enterMs);
        });
        observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
        // Stop watching after a while. The capture stays: a navigation may take
        // longer than this, and the caller's own play() still finds it then.
        const timer = setTimeout(disarm, 2000);
        armed = { observer, timer };
    }

    function play(durationMs, enterMs) {
        const captured = first;
        first = new Map();
        if (!captured.size || window.dryl.reduced()) return;

        const cs = getComputedStyle(document.documentElement);
        const easing = cs.getPropertyValue('--ease-viscous').trim() || 'ease';

        // Measure everything first, then animate — same reason as above.
        const jobs = [];
        for (const el of targets()) {
            const name = el.getAttribute('data-dryl-morph');
            if (!name) continue;
            // Settle before measuring, not after: a rect is taken through
            // whatever transform is on the element, so an enter animation still
            // holding the element at scale(0.96) would have every target
            // measured 4% too small — and the morph would then start too large
            // and shrink into place. It also keeps the morph the only
            // choreography on the element; two curves on one box read as a
            // stutter, which is what a chained dialog was showing.
            settle(el);
            const to = el.getBoundingClientRect();
            if (!to.width || !to.height) continue;
            jobs.push({ el, name, to, from: captured.get(name) || null,
                        depth: el.hasAttribute('data-dryl-morph-depth') });
        }

        for (const j of jobs) {
            // A target inside another target is carried by it. Animating it as
            // well would be a second movement on top of the first, and a second
            // face of content that is already being handed over.
            if (jobs.some(o => o !== j && o.el.contains(j.el))) continue;

            if (!j.from) { enter(j.el, enterMs, easing); continue; }

            const dx = j.from.x - j.to.x;
            const dy = j.from.y - j.to.y;
            const sx = j.from.w / j.to.width;
            const sy = j.from.h / j.to.height;
            if (!isFinite(sx) || !isFinite(sy) || sx <= 0 || sy <= 0) continue;

            const moved = Math.abs(dx) >= 1 || Math.abs(dy) >= 1;
            const resized = Math.abs(sx - 1) > 0.02 || Math.abs(sy - 1) > 0.02;

            // Did not actually move or resize — leave it alone rather than
            // animate a no-op, which would still cost a compositor layer.
            if (!moved && !resized) continue;

            const frames = [
                { transformOrigin: 'top left', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
                { transformOrigin: 'top left', transform: 'none' }
            ];
            if (j.depth) {
                // The DepthGlass tier: the surface passes through translucency
                // and blur on the way and arrives clear.
                frames[0].filter = 'blur(6px) saturate(1.35)';
                frames[1].filter = 'blur(0) saturate(1)';
            }
            j.el.animate(frames, { duration: durationMs, easing, fill: 'both' });

            // A move with no change of size needs nothing else: the element is
            // the same size at both ends, so it simply travels. That is the
            // cheap path a table row reorder takes.
            const ghost = resized ? j.from.ghost : null;
            if (!ghost) continue;

            // The shape grows from the old box into the new one, and the two
            // faces cross over inside it: the old one rides the same curve
            // outwards while the new one settles in. That crossing is what makes
            // it read as one object changing size rather than two views swapping.
            ghostLayer().appendChild(ghost);
            live++;
            // A clone entering the document runs its own enter animation from
            // the top, however far through the original was. The ghost is a
            // face, not an arrival.
            settle(ghost, true);

            const gFrames = [
                { transformOrigin: 'top left', transform: `translate(${j.from.x}px, ${j.from.y}px)` },
                { transformOrigin: 'top left',
                  transform: `translate(${j.to.x}px, ${j.to.y}px) scale(${j.to.width / j.from.w}, ${j.to.height / j.from.h})` }
            ];
            if (j.depth) {
                gFrames[0].filter = 'blur(0) saturate(1)';
                gFrames[1].filter = 'blur(6px) saturate(1.35)';
            }
            ghost.animate(gFrames, { duration: durationMs, easing, fill: 'both' });

            // The two faces overlap rather than meet in the middle. Fading one
            // out as the other fades in sounds symmetrical and looks like a
            // hole: two half-transparent surfaces over the same ground let the
            // ground through, and the whole panel dims for a beat. So the old
            // face holds while the new one is already arriving, and only leaves
            // once the new one is solid.
            const out = ghost.animate([
                { opacity: 1, offset: 0 },
                { opacity: 1, offset: 0.4 },
                { opacity: 0, offset: 1 }
            ], { duration: Math.round(durationMs * 0.6), easing, fill: 'both' });
            const done = () => release(ghost);
            out.finished.then(done, done);

            j.el.animate([{ opacity: 0 }, { opacity: 1 }], {
                duration: Math.round(durationMs * 0.45), easing, fill: 'backwards'
            });
        }
    }

    // Put any animation already running on `el` into its finished state: wound
    // forward to where it was going, rather than switched off, which would only
    // make it start again from the beginning once the morph lets go. Throws for
    // an infinite animation, which is exactly one that is not an enter and must
    // be left alone.
    function settle(el, subtree) {
        for (const a of el.getAnimations(subtree ? { subtree: true } : undefined)) {
            try { a.finish(); } catch (_) { /* infinite — not ours to end */ }
        }
    }

    // A target with no counterpart is arriving rather than moving.
    function enter(el, ms, easing) {
        if (!ms) return;
        el.animate([
            { opacity: 0, transform: 'translateY(4px)' },
            { opacity: 1, transform: 'none' }
        ], { duration: ms, easing, fill: 'both' });
    }

    return { capture, play, clear, arm };
})();

/* ──────────────────────────────────────────────────────────
 * dryl.depthglass — pointer-driven depth for DrylDepthGlass and the
 *   optional Depth warp on DrylCard. Tracks the pointer over the
 *   surface and exposes it as CSS custom properties the stylesheet
 *   turns into a 3D tilt (--tx/--ty) and a travelling specular
 *   highlight (--mx/--my). All motion is CSS; JS only writes the
 *   variables, so there is no per-frame Blazor cost. The CSS side is
 *   gated on prefers-reduced-motion.
 * ────────────────────────────────────────────────────────── */
/* ──────────────────────────────────────────────────────────
 * dryl.topLayer — promote an element to the browser's top layer.
 *
 * `position: fixed` is measured against the nearest ancestor with a
 * transform, filter, backdrop-filter or containment — and in a real app
 * that is almost always something: a page fade-in wrapper, a glass card,
 * a tilting surface. A "fullscreen" overlay built on fixed positioning
 * therefore quietly fills a card instead of the viewport.
 *
 * The top layer has no containing block at all, so an element promoted
 * into it really does span the viewport. The caller renders
 * popover="manual" on the element and calls show/hide from OnAfterRender.
 *
 * Progressive by construction: a browser without the Popover API ignores
 * the unknown attribute and these calls no-op, leaving the element in
 * flow with whatever `position: fixed` gets it — today's behaviour.
 * ────────────────────────────────────────────────────────── */
window.dryl.topLayer = {
    show(el) {
        // Throws if the element is already open or has no popover attribute yet —
        // both are benign races with Blazor's render/interop ordering.
        try { el && el.showPopover && el.showPopover(); } catch (_) { /* already open */ }
    },
    hide(el) {
        try { el && el.hidePopover && el.hidePopover(); } catch (_) { /* already closed */ }
    },
};

window.dryl.depthglass = {
    track(el) {
        if (!el || el.__drylDg) return;
        const onMove = (e) => {
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) return;
            const px = (e.clientX - r.left) / r.width;   // 0..1
            const py = (e.clientY - r.top) / r.height;   // 0..1
            el.style.setProperty('--mx', (px * 100) + '%');
            el.style.setProperty('--my', (py * 100) + '%');
            el.style.setProperty('--tx', (px - 0.5).toFixed(3)); // -0.5..0.5
            el.style.setProperty('--ty', (py - 0.5).toFixed(3));
        };
        const onLeave = () => {
            el.style.setProperty('--tx', '0');
            el.style.setProperty('--ty', '0');
        };
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerleave', onLeave);
        el.__drylDg = { onMove, onLeave };
    },
    untrack(el) {
        if (!el || !el.__drylDg) return;
        el.removeEventListener('pointermove', el.__drylDg.onMove);
        el.removeEventListener('pointerleave', el.__drylDg.onLeave);
        delete el.__drylDg;
    }
};

/* --------------------------------------------------------------
 * Theme — apply DRYL theme seed variables to the document root.
 * Called by DrylThemeProvider on runtime theme changes; the
 * registered @property color seeds + :root transition make the
 * derived color-mix chain glide. `vars` is "--k:v;--k:v;".
 * -------------------------------------------------------------- */
window.dryl.theme = {
    // Every var a DrylTheme may emit. Cleared before each apply so optional
    // overrides from the previous theme (AI accent, semantics, chart slots)
    // fall back to their dryl.css defaults instead of lingering.
    managed: ['--accent-a', '--accent-b', '--ai-a', '--ai-b',
              '--success', '--warning', '--danger', '--info',
              '--chart-1', '--chart-2', '--chart-3', '--chart-4', '--chart-5', '--chart-6'],
    apply(vars) {
        const root = document.documentElement;
        this.managed.forEach(k => root.style.removeProperty(k));
        (vars || '').split(';').forEach(pair => {
            const i = pair.indexOf(':');
            if (i > 0) {
                root.style.setProperty(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
            }
        });
    },
    /* Explicit color-mode forcing. mode: 'light' | 'dark' | 'system'.
       'system' removes the attribute so the prefers-color-scheme media
       query in dryl.css takes over (live, no JS listener needed). */
    applyMode(mode, persist) {
        const root = document.documentElement;
        try {
            if (mode === 'light' || mode === 'dark') {
                root.setAttribute('data-dryl-mode', mode);
                if (persist) localStorage.setItem('dryl-color-mode', mode);
            } else {
                root.removeAttribute('data-dryl-mode');
                if (persist) localStorage.removeItem('dryl-color-mode');
            }
        } catch { /* storage unavailable (private mode etc.) — attribute still applied */ }
    },
    /* The persisted explicit choice, or null when the user follows System. */
    storedMode() {
        try {
            const m = localStorage.getItem('dryl-color-mode');
            return (m === 'light' || m === 'dark') ? m : null;
        } catch { return null; }
    }
};

/* --------------------------------------------------------------
 * Tooltip — a single delegated, body-portaled bubble for every
 * DrylTooltip ([data-tt] wrapper). position:fixed on <body> escapes
 * any ancestor overflow/backdrop-filter clipping (glass cards, app
 * bars); the preferred placement flips when the viewport has no
 * room on that side. Purely decorative (aria-hidden) — triggers
 * carry their own aria-label. Opens after the wrap's data-tt-delay
 * (ms) unless a bubble is open or has only just closed; then the
 * one bubble glides to the new trigger instead of reopening.
 * -------------------------------------------------------------- */
window.dryl.tooltip = (() => {
    const PAD = 4;
    let bubble = null, text = null, measurer = null;
    let current = null;     // the wrap the bubble shows (or is waiting to show)
    let open = false;       // the bubble is visible
    let openTimer = 0;      // pending Delay
    let leaveTimer = 0;     // grace before a left bubble closes, so a neighbour can take it over
    let warmUntil = 0;      // until then a new trigger skips its Delay

    const root = () => getComputedStyle(document.documentElement);
    function tokenMs(name, fallback) {
        const raw = root().getPropertyValue(name).trim();
        const ms = raw.endsWith('ms') ? parseFloat(raw) : raw.endsWith('s') ? parseFloat(raw) * 1000 : NaN;
        return isFinite(ms) && ms >= 0 ? ms : fallback;
    }
    function tokenPx(name, fallback) {
        const px = parseFloat(root().getPropertyValue(name));
        return isFinite(px) ? px : fallback;
    }
    const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // The bubble: geometry on .tt-portal (it glides), the unfolding surface on
    // .tt-shape, the thread on .tt-stem. One per page, reused by every tooltip.
    function ensureBubble() {
        if (bubble && bubble.isConnected) return bubble;
        bubble = document.createElement('div');
        bubble.className = 'tt-portal tt-snap';
        bubble.setAttribute('aria-hidden', 'true');
        bubble.innerHTML = '<span class="tt-stem"></span><span class="tt-shape"><span class="tt-text"></span></span>';
        text = bubble.querySelector('.tt-text');
        measurer = document.createElement('span');
        measurer.className = 'tt-text tt-measure';
        measurer.setAttribute('aria-hidden', 'true');
        document.body.appendChild(bubble);
        document.body.appendChild(measurer);
        return bubble;
    }

    function geometry(wrap, label) {
        measurer.textContent = label;
        const bw = Math.ceil(measurer.offsetWidth), bh = Math.ceil(measurer.offsetHeight);
        const gap = tokenPx('--sp-3', 12);
        const tr = wrap.getBoundingClientRect();
        const vw = window.innerWidth, vh = window.innerHeight;
        let placement = wrap.getAttribute('data-tt-placement') || 'top';

        // Flip when the preferred side has no room.
        if (placement === 'top'    && tr.top - bh - gap < PAD)        placement = 'bottom';
        else if (placement === 'bottom' && tr.bottom + bh + gap > vh - PAD) placement = 'top';
        else if (placement === 'left'   && tr.left - bw - gap < PAD)        placement = 'right';
        else if (placement === 'right'  && tr.right + bw + gap > vw - PAD)  placement = 'left';

        const cx = tr.left + tr.width / 2, cy = tr.top + tr.height / 2;
        let top, left;
        switch (placement) {
            case 'bottom': top = tr.bottom + gap;   left = cx - bw / 2;          break;
            case 'left':   top = cy - bh / 2;       left = tr.left - bw - gap;   break;
            case 'right':  top = cy - bh / 2;       left = tr.right + gap;       break;
            default:       top = tr.top - bh - gap; left = cx - bw / 2;          break;
        }
        // Clamp into the viewport.
        left = Math.max(PAD, Math.min(left, vw - bw - PAD));
        top  = Math.max(PAD, Math.min(top, vh - bh - PAD));

        // The anchor: where the thread meets the bubble, on the edge facing the
        // trigger, aimed at the trigger's centre even when the bubble was clamped.
        const r = Math.min(bw, bh) / 2;
        const ax = placement === 'left' ? bw : placement === 'right' ? 0 : Math.max(r, Math.min(cx - left, bw - r));
        const ay = placement === 'top' ? bh : placement === 'bottom' ? 0 : Math.max(r, Math.min(cy - top, bh - r));
        return { placement, top, left, bw, bh, ax, ay, gap };
    }

    function apply(g) {
        const s = bubble.style;
        bubble.dataset.place = g.placement;
        s.width = g.bw + 'px';
        s.height = g.bh + 'px';
        s.transform = `translate3d(${g.left}px, ${g.top}px, 0)`;
        s.setProperty('--tt-ax', g.ax + 'px');
        s.setProperty('--tt-ay', g.ay + 'px');
        s.setProperty('--tt-gap', g.gap + 'px');
    }

    function place(wrap) {
        if (!wrap.isConnected) return hide();
        ensureBubble();
        const label = wrap.getAttribute('data-tt') || '';
        if (!label) return hide();
        const g = geometry(wrap, label);

        if (open) {
            // Glide: the open bubble travels to the new trigger and takes its
            // size there; the text cross-fades instead of the bubble reopening.
            bubble.classList.remove('tt-snap');
            apply(g);
            if (text.textContent !== label) {
                text.textContent = label;
                if (!reduced() && text.animate) {
                    text.animate([{ opacity: 0 }, { opacity: 1 }],
                        { duration: tokenMs('--dur-med', 240), easing: root().getPropertyValue('--ease-out').trim() || 'ease-out' });
                }
            }
            return;
        }

        // First open: place it closed and without transitions, then reveal on
        // the next frame so the thread grows and the bubble unfolds.
        bubble.classList.add('tt-snap');
        bubble.classList.remove('is-open');
        text.textContent = label;
        apply(g);
        void bubble.offsetWidth;
        bubble.classList.remove('tt-snap');
        open = true;
        requestAnimationFrame(() => {
            if (current === wrap && open && wrap.isConnected) bubble.classList.add('is-open');
        });
    }

    // A trigger inside a morph target that is still travelling has no place
    // to point at: its rect is the stretched FLIP geometry, not the button.
    // And it was not hovered — it slid under a cursor that stood still, which
    // is how a collapsing dock popped its button's bubble above the middle of
    // the old panel. The next real pointer movement shows it as usual.
    function inFlight(wrap) {
        const host = wrap.closest('[data-dryl-morph]');
        return !!host && host.getAnimations().some(a =>
            a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity);
    }

    function delayOf(wrap) {
        const ms = parseInt(wrap.getAttribute('data-tt-delay') || '0', 10);
        return isFinite(ms) && ms > 0 ? ms : 0;
    }

    function show(wrap) {
        clearTimeout(leaveTimer); leaveTimer = 0;
        if (current === wrap) return;
        if (inFlight(wrap)) { hide(); return; }
        clearTimeout(openTimer); openTimer = 0;
        current = wrap;
        const delay = delayOf(wrap);
        const warm = open || performance.now() < warmUntil;
        if (warm || delay === 0) { place(wrap); return; }
        // A scroll that ends under a resting pointer must not cancel the wait,
        // so the timer survives it — and opens only if the trigger is still
        // under the pointer or holds focus when it fires.
        openTimer = setTimeout(() => {
            openTimer = 0;
            if (current === wrap && (wrap.matches(':hover') || wrap.contains(document.activeElement))) place(wrap);
        }, delay);
    }

    // The pointer or focus left the current trigger: close after a short
    // grace, so a neighbour reached within it takes the open bubble over.
    function leave() {
        clearTimeout(openTimer); openTimer = 0;
        current = null;
        if (!open) return;
        clearTimeout(leaveTimer);
        leaveTimer = setTimeout(() => close(true), tokenMs('--dur-fast', 140));
    }

    function close(warm) {
        clearTimeout(openTimer); openTimer = 0;
        clearTimeout(leaveTimer); leaveTimer = 0;
        warmUntil = warm && open ? performance.now() + tokenMs('--delay-short', 200) : 0;
        current = null;
        open = false;
        if (bubble) bubble.classList.remove('is-open');
    }

    // Immediate and cold: the next trigger waits its Delay again.
    function hide() { close(false); }

    function wrapFrom(e) {
        return e.target instanceof Element ? e.target.closest('[data-tt]') : null;
    }

    if (!window.__drylTooltipBound) {
        window.__drylTooltipBound = true;
        document.addEventListener('pointerover', e => {
            const w = wrapFrom(e);
            if (w) show(w); else if (current) leave();
        }, true);
        // Leaving the current wrap — including the case where the trigger is
        // removed from the DOM mid-hover (Blazor re-render): a detached node
        // fires no pointerover, but pointerout does fire on the way out, and
        // the isConnected guard in place() covers programmatic removal.
        document.addEventListener('pointerout', e => {
            if (!current) return;
            const to = e.relatedTarget;
            if (!(to instanceof Element) || to.closest('[data-tt]') !== current) leave();
        }, true);
        document.addEventListener('focusin', e => {
            const w = wrapFrom(e);
            if (w) show(w);
        }, true);
        document.addEventListener('focusout', () => leave(), true);
        document.addEventListener('pointerdown', () => hide(), true);
        // An open bubble would stand at a stale position; a pending one is
        // placed from the trigger's rect when it fires, so it may keep waiting.
        window.addEventListener('scroll', () => { if (open) hide(); }, true);
        window.addEventListener('resize', () => { if (open) hide(); });
    }

    return { hide };
})();


/* --------------------------------------------------------------
 * dryl.calendar — the one thing DrylCalendar asks of the browser.
 *   scrollToTime(el, fraction) puts a time of day at the top of
 *   the scrolling time grid, once, when the grid is first shown.
 *   `fraction` is the time's position on the grid (0…1); every
 *   length comes from the rendered grid itself. Nothing is kept:
 *   no listener, no timer, no reference.
 * -------------------------------------------------------------- */
window.dryl.calendar = {
    scrollToTime(el, fraction) {
        if (!el || el.nodeType !== 1) return;
        const grid = el.querySelector('.cal-grid');
        if (!grid) return;
        const at = Math.min(Math.max(Number(fraction) || 0, 0), 1);
        // The sticky head covers the top of the scroller, and the grid starts
        // right below it — so the grid's own offset is the scroll offset.
        el.scrollTop = Math.round(grid.offsetHeight * at);
    },

    // focus(root, selector): after a keyboard change re-rendered the element that
    // had focus — the cursor moved to another row, an event moved to another day —
    // focus goes to its successor and it is scrolled into view. Best-effort.
    focus(root, selector) {
        if (!root || root.nodeType !== 1 || typeof selector !== 'string') return;
        let el = null;
        try { el = root.querySelector(selector); } catch (_) { return; }
        if (!el || typeof el.focus !== 'function') return;
        if (el.ownerDocument && el.ownerDocument.activeElement !== el) el.focus({ preventScroll: true });
        if (typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
};


/* --------------------------------------------------------------
 * dryl.calendar.edit — the pointer and touch bridge of an editable
 * DrylCalendar (stage two).
 *
 * One delegated pointerdown on the calendar's root runs every move,
 * resize and create in the browser: the preview, snapping to slots
 * and days, click-versus-drag, the touch hold, edge scrolling and the
 * conflict check. Nothing is sent per pointer move; a completed
 * gesture is reported once, through CompleteGesture on the component,
 * which checks it again against the same limits.
 *
 * The server renders what the bridge needs into data-cal-edit on the
 * root: the visible range, the grid, and every event and availability
 * span as minutes from the range's first midnight. `limits` and
 * `conflicts` below mirror CalendarEditing in C#.
 *
 * State the bridge writes lives in data-* attributes and in the
 * preview's own style, never in classes or text the renderer owns.
 * -------------------------------------------------------------- */
window.dryl.calendar.edit = (() => {
    const DAY = 1440;
    const states = new WeakMap();

    // ── Pure: the limits of a change and its conflicts ──────────────

    const mod = (a, n) => ((a % n) + n) % n;
    // An end at midnight is the end of the day before it: 24:00, not 00:00.
    const endOfDay = m => (mod(m, DAY) === 0 ? DAY : mod(m, DAY));

    const limits = {
        // A timed candidate {s, e} for an original {s, e}: within the range and
        // the day's grid, and still shorter than a day — or no further out than
        // the original already was.
        time(c, o, g) {
            if (c.e < c.s) return false;
            if ((c.e - c.s >= DAY) !== (o.e - o.s >= DAY)) return false;
            if (c.s < 0 && c.s < o.s) return false;
            if (c.e > g.days * DAY && c.e > o.e) return false;
            const sod = mod(c.s, DAY);
            if (sod < g.ds && sod < mod(o.s, DAY)) return false;
            const eod = endOfDay(c.e);
            if (eod > g.de && eod > endOfDay(o.e)) return false;
            return true;
        },
        // A bar's days {fd, ld} (ld exclusive) for an original's.
        days(c, o, g) {
            if (c.ld <= c.fd) return false;
            if (c.fd < 0 && c.fd < o.fd) return false;
            if (c.ld > g.days && c.ld > o.ld) return false;
            return true;
        }
    };

    function reassign(ids, from, to) {
        if (from === to) return ids.slice();
        const result = [];
        let placed = false;
        for (const id of ids) {
            if (from !== null && id === from) {
                if (to !== null && !ids.includes(to) && !placed) { result.push(to); placed = true; }
                continue;
            }
            result.push(id);
        }
        if (from === null && to !== null && !result.includes(to)) result.push(to);
        return result;
    }

    const overlaps = (s, e, os, oe) => s < oe && os < e;

    function outsideWorkingHours(t, work) {
        if (!work || work.length === 0) return false;
        for (let day = Math.floor(t.s / DAY); day * DAY < t.e; day++) {
            const mid = day * DAY, next = mid + DAY;
            const onDay = work.filter(w => w[0] < next && w[1] > mid).sort((a, b) => a[0] - b[0]);
            if (onDay.length === 0) continue;
            let cursor = Math.max(t.s, mid);
            const stop = Math.min(t.e, next);
            for (const w of onDay) {
                if (w[0] > cursor) return true;
                if (w[1] > cursor) cursor = w[1];
                if (cursor >= stop) break;
            }
            if (cursor < stop) return true;
        }
        return false;
    }

    // Whether event t ({id, s, e, p, tp}) has any conflict among `events` and the
    // availability `av` ({personId: {abs: [[s,e]], work: [[s,e]]}}).
    function hasConflict(t, events, av) {
        if (!t.tp) return false;
        for (const person of t.p) {
            for (const o of events) {
                if (o.id === t.id || !o.tp || !o.p.includes(person)) continue;
                if (overlaps(t.s, t.e, o.s, o.e)) return true;
            }
            const spans = av[person];
            if (!spans) continue;
            if ((spans.abs || []).some(a => a[1] > a[0] && overlaps(t.s, t.e, a[0], a[1]))) return true;
            if (outsideWorkingHours(t, spans.work)) return true;
        }
        return false;
    }

    // ── Reading the rendered grid ───────────────────────────────────

    function readData(root) {
        try { return JSON.parse(root.getAttribute('data-cal-edit') || 'null'); } catch (_) { return null; }
    }

    function dayIndex(data, iso) {
        const p = (iso || '').split('-').map(Number);
        const q = data.first.split('-').map(Number);
        if (p.length !== 3 || q.length !== 3) return 0;
        return Math.round((Date.UTC(p[0], p[1] - 1, p[2]) - Date.UTC(q[0], q[1] - 1, q[2])) / 86400000);
    }

    function cssMs(root, name, fallback) {
        const v = getComputedStyle(root).getPropertyValue(name).trim();
        if (v.endsWith('ms')) return parseFloat(v) || fallback;
        if (v.endsWith('s')) return (parseFloat(v) * 1000) || fallback;
        return fallback;
    }

    function cssPx(root, name, fallback) {
        const v = parseFloat(getComputedStyle(root).getPropertyValue(name));
        return Number.isFinite(v) && v > 0 ? v : fallback;
    }

    const visible = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };

    function nearest(items, x, y, axis) {
        let best = null, bestDistance = Infinity;
        for (const item of items) {
            const r = item.rect;
            const dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
            const dy = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0;
            const d = axis === 'x' ? dx : dx + dy;
            if (d < bestDistance) { best = item; bestDistance = d; }
        }
        return best;
    }

    function formatter(data) {
        try {
            return new Intl.DateTimeFormat(data.culture || undefined, {
                hour: data.h2 ? '2-digit' : 'numeric', minute: '2-digit', hour12: !!data.h12, timeZone: 'UTC'
            });
        } catch (_) {
            return { format: d => `${d.getUTCHours()}:${String(d.getUTCMinutes()).padStart(2, '0')}` };
        }
    }

    // ── The gesture ─────────────────────────────────────────────────

    function attach(root, dotnet) {
        if (!root || root.nodeType !== 1) return;
        detach(root);
        const state = { root, dotnet, gesture: null, held: false, disposed: false, releaseTimer: 0 };

        const onDown = e => {
            if (state.disposed || state.gesture || !root.isConnected) return;
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            const data = readData(root);
            if (!data) return;
            const g = begin(state, data, e);
            if (!g) return;
            state.gesture = g;
            g.listen();
        };

        // During a keyboard change the server marks the event data-key-editing;
        // Enter then drops the change and Space does nothing — neither may click
        // the button. Everything else, Tab included, keeps its default.
        const onKey = e => {
            if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof Element
                && e.target.closest('[data-key-editing]')) e.preventDefault();
        };

        root.addEventListener('pointerdown', onDown);
        root.addEventListener('keydown', onKey);
        state.off = () => {
            root.removeEventListener('pointerdown', onDown);
            root.removeEventListener('keydown', onKey);
        };
        states.set(root, state);
    }

    function detach(root) {
        const state = root && states.get(root);
        if (!state) return;
        state.disposed = true;
        state.gesture?.finish(false);
        state.off?.();
        clearPreview(state);
        states.delete(root);
    }

    // Called by the component after it rendered the event where the gesture put
    // it: the preview, kept up until then, gives way to the real box.
    function release(root) {
        const state = root && states.get(root);
        if (state) clearPreview(state);
    }

    function clearPreview(state) {
        const root = state.root;
        clearTimeout(state.releaseTimer);
        if (state.gesture && state.gesture.isActive()) return;
        state.held = false;
        root.querySelectorAll('[data-dragging]').forEach(el => el.removeAttribute('data-dragging'));
        root.querySelectorAll('[data-preview]').forEach(el => el.removeAttribute('data-preview'));
        root.querySelectorAll('[data-pv-conflict]').forEach(el => {
            if (!el.classList.contains('cal-preview')) el.removeAttribute('data-pv-conflict');
        });
        const preview = root.querySelector('.cal-preview');
        if (preview && !preview.classList.contains('is-active')) {
            preview.removeAttribute('data-active');
            preview.removeAttribute('style');
            for (const a of ['data-title', 'data-time', 'data-color', 'data-pv-conflict']) preview.removeAttribute(a);
        }
        root.removeAttribute('data-gesture');
    }

    // Works out what the press is on and returns a gesture for it, or null.
    function begin(state, data, e) {
        const root = state.root;
        const target = e.target instanceof Element ? e.target : null;
        if (!target || !root.contains(target)) return null;

        const handle = target.closest('.cal-resize');
        const button = target.closest('.cal-event');
        const editable = button && button.hasAttribute('data-editable') ? button : null;
        if (button && !editable) return null;                 // a ReadOnly or pending event: a click only
        if (!editable && target.closest('button, a, input, select, textarea, .cal-more, .cal-axis, .cal-allday-label')) return null;

        const time = target.closest('.cal-grid');
        const allday = target.closest('.cal-allday');
        const month = target.closest('.cal-month');
        if (!time && !allday && !month) return null;
        // The narrow month view selects a day on press and is not editable.
        if (month) {
            const pick = root.querySelector('.cal-cell-pick');
            if (pick && getComputedStyle(pick).display !== 'none') return null;
        }

        const surface = time ? 'time' : allday ? 'allday' : 'month';
        const ctx = {
            state, data, surface, pointerId: e.pointerId,
            touch: e.pointerType === 'touch',
            x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY,
            grid: time || allday || month,
            fmt: formatter(data)
        };

        if (editable) {
            const ev = data.ev.find(x => x.id === editable.getAttribute('data-event-id'));
            if (!ev) return null;
            ctx.event = ev;
            ctx.button = editable;
            ctx.kind = handle && editable.contains(handle) ? 'resize' : 'move';
            ctx.edge = ctx.kind === 'resize' ? handle.getAttribute('data-edge') : null;
        } else {
            ctx.kind = 'create';
        }
        return gesture(ctx);
    }

    function gesture(ctx) {
        const { state, data } = ctx;
        const root = state.root;
        const slot = data.slot, ds = data.ds, de = data.de, len = de - ds;
        const holdMs = cssMs(root, '--dur-slow', 420);
        const zone = cssPx(root, '--sp-8', 48);
        const slop = cssPx(root, '--sp-2', 8);
        const scroller = root.querySelector('.cal-scroll');

        let active = false, finished = false, holdTimer = 0, frame = 0;
        let anchor = null, current = null, last = null, startCell = null;

        // Cells of the surface the gesture runs on, with their rects, in order.
        const cells = () => {
            const sel = ctx.surface === 'time' ? '.cal-grid > .cal-col'
                : ctx.surface === 'allday' ? '.cal-allday > .cal-allday-cell'
                : '.cal-week > .cal-cell';
            const all = Array.from(root.querySelectorAll(sel));
            return all.map((el, index) => ({
                el, index, rect: el.getBoundingClientRect(),
                day: dayIndex(data, el.getAttribute('data-date')),
                key: el.getAttribute('data-col-key')
            })).filter(c => c.rect.width > 0);
        };

        const cellAt = (x, y) => nearest(cells(), x, y, ctx.surface === 'month' ? 'xy' : 'x');

        // Minutes from the range start at a pointer position in a time column.
        const minuteAt = (cell, y) => {
            const r = cell.rect;
            const frac = Math.min(Math.max((y - r.top) / r.height, 0), 1);
            return cell.day * DAY + ds + frac * len;
        };
        const slotOf = (cell, y) => Math.min(Math.floor((minuteAt(cell, y) - cell.day * DAY - ds) / slot), Math.ceil(len / slot) - 1);

        startCell = cellAt(ctx.x, ctx.y);
        if (!startCell) return null;
        const startSlot = ctx.surface === 'time' ? slotOf(startCell, ctx.y) : 0;
        const pressMinute = ctx.surface === 'time' ? minuteAt(startCell, ctx.y) : 0;

        // ── What the pointer position means ──

        function evaluate() {
            const cell = cellAt(ctx.x, ctx.y);
            if (!cell) return last;
            const ev = ctx.event;

            if (ctx.kind === 'create') {
                if (ctx.surface === 'time') {
                    const a = startSlot;
                    const b = cell.key === startCell.key && cell.day === startCell.day ? slotOf(startCell, ctx.y) : a;
                    const lo = Math.min(a, b), hi = Math.max(a, b);
                    const mid = startCell.day * DAY;
                    return { s: mid + ds + lo * slot, e: Math.min(mid + ds + (hi + 1) * slot, mid + de), cell: startCell, key: startCell.key };
                }
                const sameRow = ctx.surface === 'month' || cell.key === startCell.key || !data.byPerson;
                const d = sameRow ? cell.day : startCell.day;
                return { fd: Math.min(startCell.day, d), ld: Math.max(startCell.day, d) + 1, key: startCell.key };
            }

            if (ctx.surface === 'time') {
                if (ctx.kind === 'move') {
                    const minutes = Math.round((minuteAt(cell, ctx.y) - cell.day * DAY - (pressMinute - startCell.day * DAY)) / slot) * slot;
                    const dayDelta = data.byPerson ? 0 : cell.day - startCell.day;
                    const delta = dayDelta * DAY + minutes;
                    const p = data.byPerson ? reassign(ev.p, personOf(startCell.key), personOf(cell.key)) : ev.p;
                    const c = { s: ev.s + delta, e: ev.e + delta, delta, p, key: data.byPerson ? cell.key : startCell.key, cell: data.byPerson ? cell : null };
                    return limits.time(c, ev, data) ? c : null;
                }
                // Resize: the dragged edge snaps to a slot boundary of the column it started in.
                const mid = startCell.day * DAY;
                const at = mid + ds + Math.round((minuteAt(startCell, ctx.y) - mid - ds) / slot) * slot;
                const c = ctx.edge === 'start'
                    ? { s: Math.min(at, ev.e - slot), e: ev.e }
                    : { s: ev.s, e: Math.max(at, ev.s + slot) };
                c.delta = ctx.edge === 'start' ? c.s - ev.s : c.e - ev.e;
                c.p = ev.p; c.key = startCell.key;
                return limits.time(c, ev, data) ? c : null;
            }

            // Bars and month lines move and resize by whole days.
            const toKey = data.byPerson && ctx.surface === 'allday' ? cell.key : startCell.key;
            const dayDelta = data.byPerson && ctx.surface === 'allday' ? 0 : cell.day - startCell.day;
            let c;
            if (ctx.kind === 'move') c = { fd: ev.fd + dayDelta, ld: ev.ld + dayDelta, s: ev.s + dayDelta * DAY, e: ev.e + dayDelta * DAY };
            else if (ctx.edge === 'start') c = { fd: Math.min(ev.fd + dayDelta, ev.ld - 1), ld: ev.ld, s: ev.s, e: ev.e };
            else c = { fd: ev.fd, ld: Math.max(ev.ld + dayDelta, ev.fd + 1), s: ev.s, e: ev.e };
            c.delta = ctx.kind === 'move' ? dayDelta * DAY
                : ctx.edge === 'start' ? (c.fd - ev.fd) * DAY : (c.ld - ev.ld) * DAY;
            c.key = toKey;
            c.p = data.byPerson && ctx.surface === 'allday' ? reassign(ev.p, personOf(startCell.key), personOf(toKey)) : ev.p;
            if (ctx.kind === 'resize' && !ev.ad) {
                c.s = ctx.edge === 'start' ? ev.s + c.delta : ev.s;
                c.e = ctx.edge === 'end' ? ev.e + c.delta : ev.e;
                if (c.e - c.s < DAY) return null;
            }
            return limits.days(c, ev, data) ? c : null;
        }

        const personOf = key => (key && key.startsWith('person|') ? key.slice(7) : null);

        // ── Drawing ──

        function draw() {
            const next = evaluate();
            if (next) current = next;
            if (!current) return;
            last = current;
            if (ctx.surface === 'time') drawTime(current);
            else drawDays(current);
            drawConflicts(current);
        }

        function drawTime(c) {
            const preview = root.querySelector('.cal-preview');
            if (!preview) return;
            const all = cells();
            // The column the preview sits in: the person's, or the day of its start.
            let cell = c.cell || all.find(x => x.key === c.key && x.day === Math.floor(c.s / DAY))
                || all.find(x => x.day === Math.floor(c.s / DAY)) || startCell;
            const mid = cell.day * DAY;
            const from = Math.max(c.s, mid + ds), to = Math.min(Math.max(c.e, c.s + slot), mid + de);
            const top = (from - mid - ds) / len;
            const height = Math.max(to - from, slot) / len;
            // An absolutely placed grid item spans to the grid's edge unless its end
            // line is named: one column, one row.
            preview.style.setProperty('grid-column', `${cell.index + 2} / span 1`);
            preview.style.setProperty('grid-row', '1 / span 1');
            preview.style.setProperty('top', (top * 100).toFixed(4) + '%');
            preview.style.setProperty('height', (Math.min(height, 1 - top) * 100).toFixed(4) + '%');
            const ev = ctx.event;
            preview.setAttribute('data-title', ev ? (ev.title || data.newEvent) : data.newEvent);
            preview.setAttribute('data-time', `${ctx.fmt.format(new Date(mod(c.s, DAY) * 60000))} – ${ctx.fmt.format(new Date(mod(c.e, DAY) * 60000))}`);
            const color = ctx.button?.getAttribute('data-color');
            if (color) preview.setAttribute('data-color', color);
            preview.setAttribute('data-active', '');
        }

        function drawDays(c) {
            root.querySelectorAll('[data-preview]').forEach(el => el.removeAttribute('data-preview'));
            for (const cell of cells()) {
                if (cell.day < c.fd || cell.day >= c.ld) continue;
                if (data.byPerson && ctx.surface === 'allday' && cell.key !== c.key) continue;
                cell.el.setAttribute('data-preview', '');
            }
        }

        // The conflict mark follows the preview, on the preview and on every other
        // event the change would put into, or take out of, conflict.
        function drawConflicts(c) {
            if (ctx.surface !== 'time') return;
            const self = ctx.event
                ? { id: ctx.event.id, s: c.s, e: c.e, p: c.p, tp: !ctx.event.ad && c.e > c.s && c.e - c.s < DAY }
                : { id: '\u0000new', s: c.s, e: c.e, p: c.key && personOf(c.key) ? [personOf(c.key)] : [], tp: c.e > c.s && c.e - c.s < DAY };
            const events = data.ev.filter(x => x.id !== self.id).concat([self]);
            root.querySelector('.cal-preview')?.setAttribute('data-pv-conflict', hasConflict(self, events, data.av) ? '1' : '0');
            for (const button of root.querySelectorAll('.cal-event[data-event-id]')) {
                const id = button.getAttribute('data-event-id');
                if (id === self.id) continue;
                const ev = data.ev.find(x => x.id === id);
                if (!ev || !ev.tp) continue;
                button.setAttribute('data-pv-conflict', hasConflict(ev, events, data.av) ? '1' : '0');
            }
        }

        // ── Lifecycle ──

        function activate() {
            if (active) return;
            active = true;
            clearTimeout(state.releaseTimer);
            state.held = false;
            root.setAttribute('data-gesture', '');
            if (ctx.event) {
                root.querySelectorAll(`.cal-event[data-event-id="${CSS.escape(ctx.event.id)}"]`)
                    .forEach(b => b.closest('.cal-slot')?.setAttribute('data-dragging', ''));
            }
            draw();
            tick();
        }

        // Near the scroller's edge, the grid scrolls towards it.
        function tick() {
            cancelAnimationFrame(frame);
            if (!active || finished || !scroller) return;
            const r = scroller.getBoundingClientRect();
            let dy = 0, dx = 0;
            if (ctx.y < r.top + zone) dy = -(r.top + zone - ctx.y);
            else if (ctx.y > r.bottom - zone) dy = ctx.y - (r.bottom - zone);
            if (data.byPerson) {
                if (ctx.x < r.left + zone) dx = -(r.left + zone - ctx.x);
                else if (ctx.x > r.right - zone) dx = ctx.x - (r.right - zone);
            }
            if (dy || dx) {
                scroller.scrollTop += Math.round(dy / 4);
                scroller.scrollLeft += Math.round(dx / 4);
                draw();
            }
            frame = requestAnimationFrame(tick);
        }

        function onMove(ev) {
            if (finished || ev.pointerId !== ctx.pointerId) return;
            if (!root.isConnected || !ctx.grid.isConnected) { finish(false); return; }
            ctx.x = ev.clientX; ctx.y = ev.clientY;
            if (!active) {
                if (ctx.touch) {
                    // Moving before the hold is complete is a scroll, not a grab.
                    if (Math.hypot(ctx.x - ctx.startX, ctx.y - ctx.startY) > slop) finish(false);
                    return;
                }
                if (ctx.kind === 'create' || ctx.kind === 'resize') { activate(); return; }
                // A press on an event becomes a move once it leaves its slot or day.
                const cell = cellAt(ctx.x, ctx.y);
                if (!cell) return;
                const moved = cell.index !== startCell.index
                    || (ctx.surface === 'time' && slotOf(cell, ctx.y) !== startSlot);
                if (moved) activate();
                return;
            }
            draw();
        }

        function onUp(ev) {
            if (ev.pointerId !== ctx.pointerId) return;
            ctx.x = ev.clientX; ctx.y = ev.clientY;
            // A mouse press on an empty slot released in place creates that slot.
            if (!active && !ctx.touch && ctx.kind === 'create') activate();
            finish(active);
        }
        const onCancel = ev => { if (ev.pointerId === ctx.pointerId) finish(false); };
        const onKey = ev => { if (ev.key === 'Escape') { ev.preventDefault(); finish(false); } };
        // While held on touch, the page must not scroll and no callout may open.
        const onTouchMove = ev => { if (active) ev.preventDefault(); };
        const onContext = ev => { if (active || holdTimer) ev.preventDefault(); };

        function listen() {
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
            window.addEventListener('pointercancel', onCancel);
            window.addEventListener('keydown', onKey);
            root.addEventListener('touchmove', onTouchMove, { passive: false });
            root.addEventListener('contextmenu', onContext);
            if (ctx.touch) {
                // A tap on a resize handle of the focused event resizes at once.
                if (ctx.kind === 'resize') activate();
                else holdTimer = setTimeout(() => { holdTimer = 0; if (!finished) activate(); }, holdMs);
            } else if (ctx.kind === 'create') {
                activate();
            }
        }

        function finish(commit) {
            if (finished) return;
            finished = true;
            clearTimeout(holdTimer);
            holdTimer = 0;
            cancelAnimationFrame(frame);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onCancel);
            window.removeEventListener('keydown', onKey);
            root.removeEventListener('touchmove', onTouchMove);
            root.removeEventListener('contextmenu', onContext);
            state.gesture = null;
            if (!active) return;

            // A drag is not a click: the click the release produces is dropped.
            const swallow = ev => { ev.stopPropagation(); ev.preventDefault(); };
            window.addEventListener('click', swallow, { capture: true, once: true });
            setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0);

            const c = last;
            const report = commit && c && !state.disposed && root.isConnected && ctx.grid.isConnected
                ? payload(c) : null;
            if (!report) {
                // Cancelled: the preview returns to the event's place, then goes.
                if (ctx.event && ctx.surface === 'time' && c) drawTime({ s: ctx.event.s, e: ctx.event.e, key: startCell.key, cell: null });
                state.releaseTimer = setTimeout(() => clearPreview(state), cssMs(root, '--dur-fast', 160));
                return;
            }
            // The preview stays where it was dropped until the component has drawn
            // the event there and calls release — or the call settles.
            state.held = true;
            const settle = () => { if (state.held) clearPreview(state); };
            try {
                const call = state.dotnet?.invokeMethodAsync('CompleteGesture', ...report);
                if (call && typeof call.then === 'function') call.then(settle, settle);
                else settle();
            } catch (_) {
                settle();
            }
        }

        // The arguments of CompleteGesture: kind, surface, eventId, edge, fromKey, toKey, a, b.
        function payload(c) {
            const ev = ctx.event;
            if (ctx.kind === 'create') {
                return ctx.surface === 'time'
                    ? ['create', 'time', null, null, null, c.key, Math.round(c.s), Math.round(c.e)]
                    : ['create', ctx.surface, null, null, null, c.key, c.fd, c.ld - 1];
            }
            if (c.delta === 0 && (c.key === startCell.key || !data.byPerson)) return null;
            return [ctx.kind, ctx.surface, ev.id, ctx.edge, startCell.key, c.key, Math.round(c.delta), 0];
        }

        return { listen, finish, isActive: () => active && !finished };
    }

    return { attach, detach, release, limits, reassign, hasConflict };
})();
