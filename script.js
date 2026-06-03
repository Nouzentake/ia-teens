/* ==================================================
   PROJECT IA TEENS — script.js v3
   Mantém: menu mobile • copy prompts • busca • active link
   Novo: navbar scroll • scroll reveal • tabs premium
         smooth anchor scroll • keyboard nav
================================================== */

document.addEventListener("DOMContentLoaded", () => {

  /* ════════════════════════════════════════
     1. MENU MOBILE
  ════════════════════════════════════════ */
  const menuToggle = document.querySelector(".menu-toggle");
  const menu       = document.querySelector("#menu");

  if (menuToggle && menu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menu.classList.toggle("active");
      menuToggle.setAttribute("aria-expanded", isOpen);
      menuToggle.textContent = isOpen ? "✕" : "☰";
    });

    // Fecha menu ao clicar em qualquer link
    menu.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        menu.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.textContent = "☰";
      });
    });

    // Fecha menu ao clicar fora
    document.addEventListener("click", (e) => {
      if (!menuToggle.contains(e.target) && !menu.contains(e.target)) {
        menu.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.textContent = "☰";
      }
    });
  }

  /* ════════════════════════════════════════
     2. NAVBAR — muda visual ao rolar
  ════════════════════════════════════════ */
  const navbar = document.querySelector(".navbar");

  if (navbar) {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // estado inicial
  }

  /* ════════════════════════════════════════
     3. MENU ATIVO — marca o link da página
  ════════════════════════════════════════ */
  const currentPath = window.location.pathname;

  document.querySelectorAll(".menu a").forEach(link => {
    const href = link.getAttribute("href");
    if (
      href === currentPath ||
      (currentPath.endsWith("/") && href === "/index.html") ||
      currentPath.includes(href.replace("/", "").replace(".html", ""))
    ) {
      link.classList.add("active");
    }
  });

  /* ════════════════════════════════════════
     4. COPIAR PROMPTS
  ════════════════════════════════════════ */
  document.querySelectorAll(".copy-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const textEl = btn.parentElement.querySelector(".prompt-text");
      if (!textEl) return;

      navigator.clipboard.writeText(textEl.innerText).then(() => {
        const original = btn.textContent;
        btn.textContent = "Copiado ✔";
        btn.style.opacity = "0.7";
        setTimeout(() => {
          btn.textContent = original;
          btn.style.opacity = "";
        }, 1400);
      });
    });
  });

  /* ════════════════════════════════════════
     5. BUSCA DE PROMPTS
  ════════════════════════════════════════ */
  const searchInput = document.getElementById("searchInput");

  if (searchInput) {
    const cards = document.querySelectorAll(".prompt-card");

    searchInput.addEventListener("input", () => {
      const value = searchInput.value.toLowerCase().trim();

      cards.forEach(card => {
        const match = card.innerText.toLowerCase().includes(value);
        card.style.display  = match ? "" : "none";
        card.style.opacity  = match ? "1" : "0";
        card.style.transform = match ? "" : "scale(0.97)";
      });
    });
  }

  /* ════════════════════════════════════════
     6. TABS — ranking por categoria
        (AI Guide: #tabs + .tab + .cat-section)
  ════════════════════════════════════════ */
  const tabsContainer = document.getElementById("tabs");

  if (tabsContainer) {
    const allTabs     = tabsContainer.querySelectorAll(".tab");
    const allSections = document.querySelectorAll(".cat-section");

    function activateTab(catId) {
      // Reset
      allTabs.forEach(t => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
        t.setAttribute("tabindex", "-1");
      });
      allSections.forEach(s => {
        s.classList.remove("active");
        s.setAttribute("aria-hidden", "true");
      });

      // Ativa tab
      const activeTab = tabsContainer.querySelector(`[data-cat="${catId}"]`);
      if (activeTab) {
        activeTab.classList.add("active");
        activeTab.setAttribute("aria-selected", "true");
        activeTab.setAttribute("tabindex", "0");
      }

      // Ativa seção com animação
      const activeSection = document.getElementById(catId);
      if (activeSection) {
        activeSection.classList.add("active");
        activeSection.setAttribute("aria-hidden", "false");

        if (typeof activeSection.animate === "function") {
          activeSection.animate(
            [
              { opacity: 0, transform: "translateY(10px)" },
              { opacity: 1, transform: "translateY(0)" }
            ],
            { duration: 260, easing: "ease-out" }
          );
        }
      }

      // Persistência
      try { localStorage.setItem("ia-teens-tab", catId); } catch (_) {}
    }

    // Clique
    tabsContainer.addEventListener("click", e => {
      const btn = e.target.closest(".tab");
      if (btn) activateTab(btn.dataset.cat);
    });

    // Navegação por teclado (setas)
    tabsContainer.addEventListener("keydown", e => {
      const focused = document.activeElement;
      if (!focused?.classList.contains("tab")) return;

      const tabs = Array.from(allTabs);
      const idx  = tabs.indexOf(focused);
      let next   = null;

      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        next = tabs[(idx + 1) % tabs.length];
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        next = tabs[(idx - 1 + tabs.length) % tabs.length];
      }

      if (next) {
        next.focus();
        activateTab(next.dataset.cat);
      }
    });

    // Restaura última tab visitada
    let savedTab = null;
    try { savedTab = localStorage.getItem("ia-teens-tab"); } catch (_) {}

    const firstActive = tabsContainer.querySelector(".tab.active") || allTabs[0];

    if (savedTab && document.getElementById(savedTab)) {
      activateTab(savedTab);
    } else if (firstActive) {
      activateTab(firstActive.dataset.cat);
    }
  }

  /* ════════════════════════════════════════
     7. SCROLL REVEAL
     Anima elementos com .reveal ao entrar
     na viewport. Sem dependência externa.
  ════════════════════════════════════════ */
  const revealEls = document.querySelectorAll(".reveal");

  if (revealEls.length > 0 && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            // Stagger delay para grupos de elementos
            setTimeout(() => {
              entry.target.classList.add("visible");
            }, i * 60);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach(el => observer.observe(el));
  } else {
    // Fallback: exibe tudo sem animação
    revealEls.forEach(el => el.classList.add("visible"));
  }

  /* ════════════════════════════════════════
     8. SMOOTH ANCHOR SCROLL
     Para os botões .category-btn do hero
     do AI Guide (âncoras #id)
  ════════════════════════════════════════ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", e => {
      const id = anchor.getAttribute("href");
      if (id === "#") return;

      const target = document.querySelector(id);
      if (!target) return;

      e.preventDefault();

      const navbarHeight = document.querySelector("header")?.offsetHeight || 80;
      const top = target.getBoundingClientRect().top + window.scrollY - navbarHeight - 20;

      window.scrollTo({ top, behavior: "smooth" });
    });
  });

  /* ════════════════════════════════════════
     9. CARD GLOW — efeito spotlight
     O brilho do card segue o mouse dentro
     de cada card (efeito premium sutil)
  ════════════════════════════════════════ */
  const glowCards = document.querySelectorAll(".card, .ai-card, .place-card, .profile-card");

  glowCards.forEach(card => {
    card.addEventListener("mousemove", e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1);
      const y = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1);
      card.style.setProperty("--glow-x", `${x}%`);
      card.style.setProperty("--glow-y", `${y}%`);
    });

    card.addEventListener("mouseleave", () => {
      card.style.removeProperty("--glow-x");
      card.style.removeProperty("--glow-y");
    });
  });

});