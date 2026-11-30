
// =======================================
// IMPULSE STORE — HOME
// =======================================

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  // MENU RESPONSIVO
  const menuToggle = document.getElementById("menuToggle");
  const menu = document.getElementById("menu");

  if (menuToggle && menu) {
    menuToggle.addEventListener("click", () => {
      const aberto = menu.classList.toggle("open");

      menuToggle.setAttribute(
        "aria-expanded",
        String(aberto)
      );

      menuToggle.textContent = aberto ? "✕" : "☰";
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menu.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.textContent = "☰";
      });
    });
  }

  // PESQUISA DE PRODUTOS
  const searchForm = document.getElementById("searchForm");
  const searchInput = document.getElementById("searchInput");

  if (searchForm && searchInput) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const termo = searchInput.value.trim();

      if (!termo) return;

      window.location.href =
        "../produtos-catalogo/produtos.html?busca=" +
        encodeURIComponent(termo) +
        "#catalogo";
    });
  }

  // =======================================
  // BOTÃO MINHA CONTA / LOGIN
  // =======================================

  const accountLink = document.getElementById("accountLink");
  const accountText = document.getElementById("accountText");

  if (accountLink && accountText) {
    let sessao = null;

    try {
      sessao = JSON.parse(
        sessionStorage.getItem("impulse_sessao_demo") || "null"
      );
    } catch (erro) {
      sessao = null;
    }

    if (
      sessao &&
      typeof sessao.email === "string" &&
      sessao.email.trim()
    ) {
      // Usuário com sessão demonstrativa
      accountLink.href = "../perfil/perfil.html";
      accountText.textContent = "MINHA CONTA";
      accountLink.setAttribute(
        "aria-label",
        "Acessar minha conta"
      );
    } else {
      // Visitante
      accountLink.href = "../login/login.html";
      accountText.textContent = "ENTRAR / CONTA";
      accountLink.setAttribute(
        "aria-label",
        "Entrar ou criar uma conta"
      );
    }
  }
});
