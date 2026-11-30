
document.addEventListener("DOMContentLoaded", function () {

    // ======================================
    // MENU DE NAVEGAÇÃO
    // ======================================

    const menuButton = document.getElementById("menuButton");
    const menuLinks = document.getElementById("menuLinks");

    menuButton.addEventListener("click", function () {

        menuLinks.classList.toggle("ativo");

        const aberto = menuLinks.classList.contains("ativo");
        menuButton.setAttribute("aria-expanded", aberto);

    });

    // ======================================
    // PESQUISA DE PRODUTOS
    // ======================================

    const formPesquisa = document.getElementById("formPesquisa");
    const campoPesquisa = document.getElementById("campoPesquisa");

    formPesquisa.addEventListener("submit", function (evento) {

        evento.preventDefault();

        const pesquisa = campoPesquisa.value.trim();

        if (pesquisa !== "") {
            window.location.href =
                "../produtos/produtos.html?busca=" +
                encodeURIComponent(pesquisa);
        }

    });

    // ======================================
    // ÍCONES
    // ======================================

    if (typeof lucide !== "undefined") {
        lucide.createIcons();
    }

    // ======================================
    // DADOS DOS ENDEREÇOS
    // ======================================

    const CHAVE_STORAGE = "impulso_enderecos";

    const ENDERECOS_PADRAO = [
        {
            id: 1,
            endereco: "Avenida do Estado, 2067, Centro, São Paulo",
            cep: "01025-020",
            complemento: "Apartamento 41, bloco 4",
            favorito: true
        },
        {
            id: 2,
            endereco: "Rua das Figueiras, 543, Bairro Jardins, São Paulo",
            cep: "09090-357",
            complemento: "Apartamento 34, bloco 2",
            favorito: false
        }
    ];

    let enderecos = carregarEnderecos();
    let idEmEdicao = null;
    let idParaExcluir = null;

    // ======================================
    // ELEMENTOS
    // ======================================

    const lista = document.getElementById("listaEnderecos");
    const mensagemVazia = document.getElementById("mensagemVazia");
    const campoBuscaEndereco = document.getElementById("pesquisar");

    const janelaEditar = document.getElementById("janelaEditar");
    const formEditar = document.getElementById("formEditar");

    const campoEndereco = document.getElementById("campoEndereco");
    const campoCep = document.getElementById("campoCep");
    const campoComplemento = document.getElementById("campoComplemento");

    const erroEditar = document.getElementById("erroEditar");

    const janelaExcluir = document.getElementById("janelaExcluir");
    const textoExcluir = document.getElementById("textoExcluir");

    const aviso = document.getElementById("aviso");

    // ======================================
    // ÍCONES DOS ENDEREÇOS
    // ======================================

    const ICONES = {
        pin: '<i data-lucide="map-pin"></i>',
        predio: '<i data-lucide="building-2"></i>',
        estrela: '<i data-lucide="star"></i>',
        editar: '<i data-lucide="pencil"></i>',
        lixeira: '<i data-lucide="trash-2"></i>'
    };

    // ======================================
    // FUNÇÕES DE ARMAZENAMENTO
    // ======================================

    function carregarEnderecos() {

        try {
            const salvo = localStorage.getItem(CHAVE_STORAGE);

            if (salvo) {
                const dados = JSON.parse(salvo);

                if (Array.isArray(dados)) {
                    return dados;
                }
            }
        } catch (erro) {
            console.error("Erro ao carregar endereços:", erro);
        }

        return ENDERECOS_PADRAO.map(function (endereco) {
            return { ...endereco };
        });
    }

    function salvarEnderecos() {

        try {
            localStorage.setItem(
                CHAVE_STORAGE,
                JSON.stringify(enderecos)
            );
        } catch (erro) {
            console.error("Erro ao salvar endereços:", erro);
        }
    }

    // ======================================
    // FUNÇÕES AUXILIARES
    // ======================================

    function escapar(texto) {

        const div = document.createElement("div");
        div.textContent = String(texto ?? "");

        return div.innerHTML;
    }

    function normalizar(texto) {

        return String(texto)
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();
    }

    function mostrarAviso(mensagem) {

        aviso.textContent = mensagem;
        aviso.classList.add("visivel");

        clearTimeout(mostrarAviso.timer);

        mostrarAviso.timer = setTimeout(function () {
            aviso.classList.remove("visivel");
        }, 2500);
    }

    function formatarCep(valor) {

        const numeros = valor.replace(/\D/g, "").slice(0, 8);

        if (numeros.length > 5) {
            return numeros.slice(0, 5) + "-" + numeros.slice(5);
        }

        return numeros;
    }

    function cepValido(cep) {
        return /^\d{5}-\d{3}$/.test(cep);
    }

    // ======================================
    // RENDERIZAR ENDEREÇOS
    // ======================================

    function renderizar() {

        lista.innerHTML = enderecos.map(function (endereco) {

            return `
                <article class="endereco" data-id="${endereco.id}">

                    <div class="localizacao">
                        ${ICONES.pin}
                    </div>

                    <div class="informacoes">

                        <h2>${escapar(endereco.endereco)}</h2>

                        <p class="cep">
                            CEP: ${escapar(endereco.cep)}
                        </p>

                        <p class="complemento">
                            ${ICONES.predio}
                            <span>
                                Complemento: ${escapar(endereco.complemento)}
                            </span>
                        </p>

                    </div>

                    <div class="acoes">

                        <button
                            type="button"
                            class="favorito ${endereco.favorito ? "ativo" : ""}"
                            data-acao="favoritar"
                            aria-pressed="${endereco.favorito}"
                            title="Definir como principal"
                            aria-label="Definir como principal">

                            ${ICONES.estrela}

                        </button>

                        <button
                            type="button"
                            class="editar"
                            data-acao="editar"
                            title="Editar"
                            aria-label="Editar endereço">

                            ${ICONES.editar}

                        </button>

                        <button
                            type="button"
                            class="excluir"
                            data-acao="excluir"
                            title="Excluir"
                            aria-label="Excluir endereço">

                            ${ICONES.lixeira}

                        </button>

                    </div>

                </article>
            `;

        }).join("");

        // Recarregar ícones após criar os cartões
        if (typeof lucide !== "undefined") {
            lucide.createIcons();
        }

        aplicarBusca();
    }

    // ======================================
    // PESQUISAR ENDEREÇOS
    // ======================================

    function aplicarBusca() {

        const termo = normalizar(campoBuscaEndereco.value);
        let encontrados = 0;

        lista.querySelectorAll(".endereco").forEach(function (cartao) {

            const corresponde =
                normalizar(cartao.innerText).includes(termo);

            cartao.hidden = !corresponde;

            if (corresponde) {
                encontrados++;
            }

        });

        if (enderecos.length === 0) {

            mensagemVazia.textContent =
                "Você ainda não tem endereços cadastrados.";

            mensagemVazia.hidden = false;

        } else if (encontrados === 0) {

            mensagemVazia.textContent =
                "Nenhum endereço encontrado.";

            mensagemVazia.hidden = false;

        } else {

            mensagemVazia.hidden = true;

        }
    }

    // ======================================
    // DEFINIR ENDEREÇO PRINCIPAL
    // ======================================

    function favoritar(id) {

        const escolhido = enderecos.find(function (endereco) {
            return endereco.id === id;
        });

        if (!escolhido) return;

        const ativar = !escolhido.favorito;

        enderecos.forEach(function (endereco) {
            endereco.favorito = false;
        });

        escolhido.favorito = ativar;

        salvarEnderecos();
        renderizar();

        mostrarAviso(
            ativar
                ? "Endereço principal definido!"
                : "Endereço principal removido!"
        );
    }

    // ======================================
    // EDITAR ENDEREÇO
    // ======================================

    function abrirEdicao(id) {

        const escolhido = enderecos.find(function (endereco) {
            return endereco.id === id;
        });

        if (!escolhido) return;

        idEmEdicao = id;

        campoEndereco.value = escolhido.endereco;
        campoCep.value = escolhido.cep;
        campoComplemento.value = escolhido.complemento;

        erroEditar.hidden = true;

        janelaEditar.showModal();
        campoEndereco.focus();
    }

    function salvarEdicao(evento) {

        evento.preventDefault();

        const novoEndereco = campoEndereco.value.trim();
        const novoCep = campoCep.value.trim();
        const novoComplemento = campoComplemento.value.trim();

        if (!novoEndereco || !novoCep) {

            erroEditar.textContent =
                "Preencha o endereço e o CEP.";

            erroEditar.hidden = false;
            return;
        }

        if (!cepValido(novoCep)) {

            erroEditar.textContent =
                "Digite um CEP válido no formato 00000-000.";

            erroEditar.hidden = false;
            return;
        }

        const escolhido = enderecos.find(function (endereco) {
            return endereco.id === idEmEdicao;
        });

        if (escolhido) {
            escolhido.endereco = novoEndereco;
            escolhido.cep = novoCep;
            escolhido.complemento = novoComplemento;
        }

        salvarEnderecos();
        renderizar();

        janelaEditar.close();

        mostrarAviso("Endereço atualizado com sucesso!");
    }

    // ======================================
    // EXCLUIR ENDEREÇO
    // ======================================

    function abrirExclusao(id) {

        const escolhido = enderecos.find(function (endereco) {
            return endereco.id === id;
        });

        if (!escolhido) return;

        idParaExcluir = id;

        textoExcluir.textContent =
            escolhido.endereco + " será removido da sua lista.";

        janelaExcluir.showModal();
    }

    function confirmarExclusao() {

        enderecos = enderecos.filter(function (endereco) {
            return endereco.id !== idParaExcluir;
        });

        salvarEnderecos();
        renderizar();

        janelaExcluir.close();

        mostrarAviso("Endereço excluído com sucesso!");
    }

    // ======================================
    // EVENTOS
    // ======================================

    lista.addEventListener("click", function (evento) {

        const botao = evento.target.closest("button[data-acao]");

        if (!botao) return;

        const cartao = botao.closest(".endereco");
        const id = Number(cartao.dataset.id);

        if (botao.dataset.acao === "favoritar") {
            favoritar(id);
        }

        if (botao.dataset.acao === "editar") {
            abrirEdicao(id);
        }

        if (botao.dataset.acao === "excluir") {
            abrirExclusao(id);
        }

    });

    campoBuscaEndereco.addEventListener("input", aplicarBusca);

    campoCep.addEventListener("input", function () {
        campoCep.value = formatarCep(campoCep.value);
    });

    formEditar.addEventListener("submit", salvarEdicao);

    document.getElementById("cancelarEditar")
        .addEventListener("click", function () {
            janelaEditar.close();
        });

    document.getElementById("cancelarExcluir")
        .addEventListener("click", function () {
            janelaExcluir.close();
        });

    document.getElementById("confirmarExcluir")
        .addEventListener("click", confirmarExclusao);

    // INICIAR
    renderizar();

});
