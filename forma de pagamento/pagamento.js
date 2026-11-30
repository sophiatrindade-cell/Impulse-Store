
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
    // ÍCONES
    // ======================================

    if (typeof lucide !== "undefined") {
        lucide.createIcons();
    }

    // ======================================
    // VALOR DO PEDIDO
    // ======================================

    // Valor demonstrativo do Figma.
    // Ainda não está conectado aos dados do carrinho.

    const total = 832.34;

    const formatarMoeda = function (valor) {
        return valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    };

    document.getElementById("subtotalPedido").textContent =
        formatarMoeda(total);

    document.getElementById("totalPedido").textContent =
        formatarMoeda(total);

    // ======================================
    // PARCELAMENTO
    // ======================================

    const botoesParcelas = document.querySelectorAll(".parcela");

    const textoParcelamento =
        document.getElementById("textoParcelamento");

    const resumoParcelas =
        document.getElementById("resumoParcelas");

    let parcelasSelecionadas = 1;

    function atualizarParcelamento() {

        let mensagem;

        if (parcelasSelecionadas === 1) {
            mensagem = "Pagamento à vista";
        } else {
            const valorParcela = total / parcelasSelecionadas;

            mensagem =
                parcelasSelecionadas + "x de " +
                formatarMoeda(valorParcela) +
                " sem juros";
        }

        textoParcelamento.textContent = mensagem;
        resumoParcelas.textContent = mensagem;
    }

    botoesParcelas.forEach(function (botao) {

        botao.addEventListener("click", function () {

            botoesParcelas.forEach(function (item) {
                item.classList.remove("selecionada");
                item.setAttribute("aria-pressed", "false");
            });

            botao.classList.add("selecionada");
            botao.setAttribute("aria-pressed", "true");

            parcelasSelecionadas = Number(botao.dataset.parcelas);

            atualizarParcelamento();

        });

    });

    // ======================================
    // FORMATAÇÃO DOS CAMPOS
    // ======================================

    const numeroCartao = document.getElementById("numeroCartao");
    const validadeCartao = document.getElementById("validadeCartao");
    const cvvCartao = document.getElementById("cvvCartao");

    numeroCartao.addEventListener("input", function () {

        let valor = numeroCartao.value.replace(/\D/g, "").slice(0, 16);

        numeroCartao.value =
            valor.replace(/(\d{4})(?=\d)/g, "$1 ");

    });

    validadeCartao.addEventListener("input", function () {

        let valor = validadeCartao.value.replace(/\D/g, "").slice(0, 4);

        if (valor.length > 2) {
            valor = valor.slice(0, 2) + "/" + valor.slice(2);
        }

        validadeCartao.value = valor;

    });

    cvvCartao.addEventListener("input", function () {

        cvvCartao.value =
            cvvCartao.value.replace(/\D/g, "").slice(0, 4);

    });

    // ======================================
    // CONFIRMAÇÃO DO PEDIDO
    // ======================================

    const formPagamento = document.getElementById("formPagamento");

    formPagamento.addEventListener("submit", function (event) {

        event.preventDefault();

        // Apenas simulação para o projeto escolar.
        // Nenhum dado do cartão é enviado ou armazenado.

        alert("Pedido confirmado! Pagamento simulado com sucesso.");

        window.location.href =
            "../compra final/compra-final.html";

    });

    atualizarParcelamento();

});
