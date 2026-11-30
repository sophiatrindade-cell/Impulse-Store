
document.addEventListener("DOMContentLoaded", function () {

    // ======================================
    // MENU DE NAVEGAÇÃO
    // ======================================

    const menuButton = document.getElementById("menuButton");
    const menuLinks = document.getElementById("menuLinks");

    if (menuButton && menuLinks) {

        menuButton.addEventListener("click", function () {

            menuLinks.classList.toggle("ativo");

            const aberto = menuLinks.classList.contains("ativo");

            menuButton.setAttribute("aria-expanded", aberto);

        });

    }

    // ======================================
    // PESQUISA DE PRODUTOS
    // ======================================

    const formPesquisa = document.getElementById("formPesquisa");
    const campoPesquisa = document.getElementById("campoPesquisa");

    if (formPesquisa && campoPesquisa) {

        formPesquisa.addEventListener("submit", function (event) {

            event.preventDefault();

            const pesquisa = campoPesquisa.value.trim();

            if (pesquisa !== "") {

                window.location.href =
                    "../produtos/produtos.html?busca=" +
                    encodeURIComponent(pesquisa);

            }

        });

    }

    // ======================================
    // CARREGAR ÍCONES
    // ======================================

    if (typeof lucide !== "undefined") {
        lucide.createIcons();
    }

});
