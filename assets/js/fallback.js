/**
 * Fallback publisher for Modern Missed Scheduled Posts Publisher.
 *
 * Fired from the browser when the server-side loopback request cannot reach
 * the site (blocked by firewall, Basic Auth, WAF, etc.). Sends the same
 * AJAX request the loopback would have sent.
 *
 * The config object (window.modernMsppFallback) is injected via
 * wp_localize_script() from Publisher::enqueue_fallback().
 */
(function (config) {
    'use strict';

    if (!config || !window.fetch || !config.url || !config.body) {
        return;
    }

    // Once per ten minutes per browser. The script is injected into pages
    // that are deliberately not cached, so a visitor reloading a page could
    // fire the same request again and again while the run is still pending.
    var KEY = 'modernMsppFallbackAt';
    var WINDOW = 600000;

    try {
        var last = parseInt(window.sessionStorage.getItem(KEY) || '0', 10);

        if (last && (Date.now() - last) < WINDOW) {
            return;
        }

        window.sessionStorage.setItem(KEY, String(Date.now()));
    } catch (e) {
        /* Storage can be blocked; then the request still happens once. */
    }

    try {
        window.fetch(config.url, {
            method: 'POST',
            body: new URLSearchParams(config.body),
            credentials: 'same-origin',
            keepalive: true
        }).catch(function () {
            /* Silent — the shutdown loopback should have handled it first. */
        });
    } catch (e) {
        /* Silent — never break the page for a background task. */
    }
}(window.modernMsppFallback));