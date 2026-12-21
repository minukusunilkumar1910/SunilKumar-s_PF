/*
 * Sunilkumar Minuku — Portfolio JavaScript
 * Lightweight, zero-dependency ES6 for fast load and accessible interactions.
 */
(function () {
    "use strict";

    const root = document.documentElement;
    root.classList.add("js-ready");

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------------------------------------------------------------------- */
    /* 1. Sticky Header State                                                 */
    /* ---------------------------------------------------------------------- */
    const header = document.querySelector(".site-header");
    const updateHeader = () => {
        if (!header) return;
        header.classList.toggle("is-scrolled", window.scrollY > 24);
    };

    /* ---------------------------------------------------------------------- */
    /* 2. Scroll Progress Ring & Scroll-to-Top Button                         */
    /* ---------------------------------------------------------------------- */
    const scrollBtn = document.getElementById("scrollTopBtn");
    const progressCircle = scrollBtn ? scrollBtn.querySelector(".ring-progress") : null;
    let circumference = 0;

    if (progressCircle) {
        const radius = Number(progressCircle.getAttribute("r")) || 21;
        circumference = 2 * Math.PI * radius;
        progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
        progressCircle.style.strokeDashoffset = `${circumference}`;
    }

    const updateScrollUI = () => {
        updateHeader();
        if (!scrollBtn) return;

        const scrollTop = window.scrollY;
        const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
        scrollBtn.classList.toggle("is-visible", scrollTop > 260);

        if (progressCircle && maxScroll > 0) {
            const ratio = Math.min(Math.max(scrollTop / maxScroll, 0), 1);
            progressCircle.style.strokeDashoffset = `${circumference * (1 - ratio)}`;
        }
    };

    window.addEventListener("scroll", updateScrollUI, { passive: true });
    window.addEventListener("resize", updateScrollUI, { passive: true });
    updateScrollUI();

    if (scrollBtn) {
        scrollBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
        });
    }

    /* ---------------------------------------------------------------------- */
    /* 3. Accessible Mobile Navigation Drawer                                 */
    /* ---------------------------------------------------------------------- */
    const navToggle = document.querySelector(".nav-toggle");
    const drawer = document.getElementById("mobile-drawer");
    const drawerBackdrop = document.querySelector(".drawer-backdrop");
    const drawerClose = document.querySelector(".drawer-close");

    const setDrawerOpen = (open) => {
        if (!drawer || !drawerBackdrop || !navToggle) return;
        drawer.classList.toggle("is-open", open);
        drawerBackdrop.classList.toggle("is-open", open);
        document.body.classList.toggle("drawer-open", open);
        navToggle.setAttribute("aria-expanded", String(open));
        drawer.setAttribute("aria-hidden", String(!open));

        if (open) {
            if (drawerClose) drawerClose.focus();
        } else {
            navToggle.focus();
        }
    };

    if (navToggle && drawer && drawerBackdrop) {
        navToggle.addEventListener("click", () => setDrawerOpen(true));
        if (drawerClose) drawerClose.addEventListener("click", () => setDrawerOpen(false));
        drawerBackdrop.addEventListener("click", () => setDrawerOpen(false));

        drawer.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => setDrawerOpen(false));
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 991 && drawer.classList.contains("is-open")) {
                setDrawerOpen(false);
            }
        });
    }

    /* ---------------------------------------------------------------------- */
    /* 4. Active Nav Link Highlighting (IntersectionObserver)                 */
    /* ---------------------------------------------------------------------- */
    const sectionLinks = Array.from(document.querySelectorAll('.primary-nav a[href^="#"]'));
    if (sectionLinks.length && "IntersectionObserver" in window) {
        const map = new Map();
        sectionLinks.forEach((link) => {
            const id = link.getAttribute("href").slice(1);
            const target = document.getElementById(id);
            if (target) map.set(target, link);
        });

        const spy = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    sectionLinks.forEach((l) => l.classList.remove("is-active"));
                    const active = map.get(entry.target);
                    if (active) active.classList.add("is-active");
                });
            },
            { rootMargin: "-38% 0px -55% 0px", threshold: 0 }
        );

        map.forEach((_, section) => spy.observe(section));
    }

    /* ---------------------------------------------------------------------- */
    /* 5. Scroll Reveal Animations                                            */
    /* ---------------------------------------------------------------------- */
    const revealEls = document.querySelectorAll("[data-reveal]");
    if (revealEls.length) {
        if (prefersReducedMotion || !("IntersectionObserver" in window)) {
            revealEls.forEach((el) => el.classList.add("is-revealed"));
        } else {
            const revealObserver = new IntersectionObserver(
                (entries, observer) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;
                        entry.target.classList.add("is-revealed");
                        observer.unobserve(entry.target);
                    });
                },
                { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
            );
            revealEls.forEach((el) => revealObserver.observe(el));
        }
    }

    /* ---------------------------------------------------------------------- */
    /* 6. Animated Counters (Decimal-Safe)                                    */
    /* ---------------------------------------------------------------------- */
    const counters = document.querySelectorAll("[data-count-to]");
    const animateCounter = (el) => {
        const target = Number(el.dataset.countTo);
        const decimals = Number(el.dataset.decimals || 0);
        const prefix = el.dataset.prefix || "";
        const suffix = el.dataset.suffix || "";

        if (!Number.isFinite(target)) return;
        const format = (val) => `${prefix}${val.toFixed(decimals)}${suffix}`;

        if (prefersReducedMotion) {
            el.textContent = format(target);
            return;
        }

        const duration = 1200;
        const start = performance.now();

        const step = (now) => {
            const elapsed = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - elapsed, 3);
            el.textContent = format(target * eased);
            if (elapsed < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = format(target);
            }
        };

        requestAnimationFrame(step);
    };

    if (counters.length) {
        if (prefersReducedMotion || !("IntersectionObserver" in window)) {
            counters.forEach(animateCounter);
        } else {
            const counterObserver = new IntersectionObserver(
                (entries, observer) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;
                        animateCounter(entry.target);
                        observer.unobserve(entry.target);
                    });
                },
                { threshold: 0.35 }
            );
            counters.forEach((el) => counterObserver.observe(el));
        }
    }

    /* ---------------------------------------------------------------------- */
    /* 7. Project Category Filter                                             */
    /* ---------------------------------------------------------------------- */
    const filterButtons = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".project-card[data-category]");

    if (filterButtons.length && projectCards.length) {
        filterButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                const filter = btn.dataset.filter || "all";

                filterButtons.forEach((b) => {
                    const active = b === btn;
                    b.classList.toggle("is-active", active);
                    b.setAttribute("aria-pressed", String(active));
                });

                projectCards.forEach((card) => {
                    const categories = (card.dataset.category || "").split(/\s+/);
                    const show = filter === "all" || categories.includes(filter);
                    card.classList.toggle("is-hidden", !show);
                    if (show) card.classList.add("is-revealed");
                });
            });
        });
    }

    /* ---------------------------------------------------------------------- */
    /* 8. Project Case Study Modal                                            */
    /* ---------------------------------------------------------------------- */
    const modalBackdrop = document.getElementById("projectModal");
    const modalImg = document.getElementById("modalImg");
    const modalTitle = document.getElementById("modalTitle");
    const modalMeta = document.getElementById("modalMeta");
    const modalSummary = document.getElementById("modalSummary");
    const modalHighlights = document.getElementById("modalHighlights");
    const modalStack = document.getElementById("modalStack");
    const modalLink = document.getElementById("modalLink");
    const modalClose = document.getElementById("modalClose");
    let lastFocusedTrigger = null;

    const closeModal = () => {
        if (!modalBackdrop) return;
        modalBackdrop.classList.remove("is-open");
        modalBackdrop.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-open");
        if (lastFocusedTrigger) {
            lastFocusedTrigger.focus();
            lastFocusedTrigger = null;
        }
    };

    const openModalFromCard = (card, trigger) => {
        if (!modalBackdrop || !card) return;
        lastFocusedTrigger = trigger || null;

        const img = card.querySelector(".project-media img");
        const title = card.querySelector("h3");
        const meta = card.querySelector(".project-meta");
        const summary = card.querySelector(".project-summary");
        const bullets = Array.from(card.querySelectorAll(".project-highlights li"));
        const tags = Array.from(card.querySelectorAll(".tag-list .tag"));
        const repoLink = card.querySelector(".project-actions a");

        if (modalImg && img) {
            modalImg.src = img.currentSrc || img.src;
            modalImg.alt = img.alt;
        }
        if (modalTitle && title) modalTitle.textContent = title.textContent.trim();
        if (modalMeta && meta) modalMeta.textContent = meta.textContent.replace(/\s+/g, " ").trim();
        if (modalSummary && summary) modalSummary.textContent = summary.textContent.trim();

        if (modalHighlights) {
            modalHighlights.innerHTML = "";
            bullets.forEach((b) => {
                const li = document.createElement("li");
                li.textContent = b.textContent.trim();
                modalHighlights.appendChild(li);
            });
        }

        if (modalStack) {
            modalStack.innerHTML = "";
            tags.forEach((t) => {
                const span = document.createElement("span");
                span.className = "tag";
                span.textContent = t.textContent.trim();
                modalStack.appendChild(span);
            });
        }

        if (modalLink && repoLink) {
            modalLink.href = repoLink.href;
        }

        modalBackdrop.classList.add("is-open");
        modalBackdrop.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");
        if (modalClose) modalClose.focus();
    };

    if (modalBackdrop) {
        document.querySelectorAll("[data-open-project]").forEach((btn) => {
            btn.addEventListener("click", () => {
                openModalFromCard(btn.closest(".project-card"), btn);
            });
        });

        if (modalClose) modalClose.addEventListener("click", closeModal);
        modalBackdrop.addEventListener("click", (e) => {
            if (e.target === modalBackdrop) closeModal();
        });
    }

    document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        if (modalBackdrop && modalBackdrop.classList.contains("is-open")) {
            closeModal();
        } else if (drawer && drawer.classList.contains("is-open")) {
            setDrawerOpen(false);
        }
    });

    /* ---------------------------------------------------------------------- */
    /* 9. Contact Form Validation & Graceful Fallback                         */
    /* ---------------------------------------------------------------------- */
    const form = document.getElementById("contactForm");
    if (form) {
        const statusEl = document.getElementById("formStatus");
        const submitBtn = form.querySelector('button[type="submit"]');
        const defaultBtnHTML = submitBtn ? submitBtn.innerHTML : "";
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        const setFieldError = (input, message) => {
            const field = input.closest(".form-field");
            const errorEl = field ? field.querySelector(".field-error") : null;
            input.setAttribute("aria-invalid", message ? "true" : "false");
            if (errorEl) errorEl.textContent = message || "";
        };

        const showStatus = (type, message, mailtoFallback) => {
            if (!statusEl) return;
            statusEl.className = `form-status is-visible ${type === "success" ? "is-success" : "is-error"}`;
            statusEl.textContent = message;
            if (mailtoFallback) {
                statusEl.appendChild(document.createTextNode(" "));
                const link = document.createElement("a");
                link.href = mailtoFallback;
                link.textContent = "Open in your email app";
                statusEl.appendChild(link);
                statusEl.appendChild(document.createTextNode("."));
            }
        };

        const validate = () => {
            const nameInput = form.elements.namedItem("name");
            const emailInput = form.elements.namedItem("email");
            const subjectInput = form.elements.namedItem("subject");
            const messageInput = form.elements.namedItem("message");
            let valid = true;

            if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
                setFieldError(nameInput, "Please enter your name (at least 2 characters).");
                valid = false;
            } else {
                setFieldError(nameInput, "");
            }

            if (!emailRegex.test(emailInput.value.trim())) {
                setFieldError(emailInput, "Please enter a valid email address.");
                valid = false;
            } else {
                setFieldError(emailInput, "");
            }

            if (!subjectInput.value.trim() || subjectInput.value.trim().length < 2) {
                setFieldError(subjectInput, "Please add a short subject.");
                valid = false;
            } else {
                setFieldError(subjectInput, "");
            }

            if (!messageInput.value.trim() || messageInput.value.trim().length < 10) {
                setFieldError(messageInput, "Please write at least 10 characters in your message.");
                valid = false;
            } else {
                setFieldError(messageInput, "");
            }

            return valid;
        };

        form.querySelectorAll("input, textarea").forEach((input) => {
            input.addEventListener("input", () => {
                if (input.getAttribute("aria-invalid") === "true") {
                    setFieldError(input, "");
                }
            });
        });

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (!validate()) {
                showStatus("error", "Please fix the highlighted fields before sending.");
                return;
            }

            const formData = new FormData(form);
            const mailtoUrl = `mailto:minukusunil425@gmail.com?subject=${encodeURIComponent(
                String(formData.get("subject") || "")
            )}&body=${encodeURIComponent(
                `Name: ${formData.get("name")}\nEmail: ${formData.get("email")}\n\n${formData.get("message")}`
            )}`;

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = "Sending...";
            }

            try {
                const res = await fetch(form.getAttribute("action") || "sendmail.php", {
                    method: "POST",
                    body: formData,
                    headers: { Accept: "application/json" }
                });

                const contentType = res.headers.get("content-type") || "";
                const payload = contentType.includes("application/json") ? await res.json() : null;

                if (res.ok && payload && payload.ok) {
                    showStatus("success", payload.message || "Message sent! I will get back to you soon.");
                    form.reset();
                } else {
                    const errText = (payload && payload.error)
                        ? payload.error
                        : "Direct mail server is unavailable on this host. You can send your message right away via email.";
                    showStatus("error", errText, mailtoUrl);
                }
            } catch {
                showStatus(
                    "error",
                    "Could not reach the mail server (for example on static hosting). You can send this exact message via your email app.",
                    mailtoUrl
                );
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = defaultBtnHTML;
                }
            }
        });
    }

    /* ---------------------------------------------------------------------- */
    /* 10. Dynamic Copyright Year                                             */
    /* ---------------------------------------------------------------------- */
    const yearEl = document.getElementById("currentYear");
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }
})();
