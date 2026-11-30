
/* ==========================================
   IMPULSE STORE — ALO YOGA
   ARQUIVO: colecoes.js
========================================== */

document.addEventListener("DOMContentLoaded", () => {
  const produtos = window.ALO_PRODUTOS || [];
  const util = window.ALO_UTIL;

  if (!util) {
    console.error("Carregue alo.js antes de colecoes.js.");
    return;
  }

  const grid = document.getElementById("grid");
  const busca = document.getElementById("search");
  const categoria = document.getElementById("category");
  const precoMaximo = document.getElementById("maxPrice");
  const ordenacao = document.getElementById("sort");
  const limpar = document.getElementById("reset");
  const contador = document.getElementById("count");
  const vazio = document.getElementById("empty");

  const departamento = document.body.dataset.departamento;

  util.atualizarCarrinho();

  if (!grid || !departamento) return;

  /* ==========================================
     FILTROS
  ========================================== */

  function obterProdutosFiltrados() {
    const termo = util.normalizar(busca?.value);
    const categoriaSelecionada = categoria?.value || "Todos";
    const precoSelecionado = Number(precoMaximo?.value) || Infinity;
    const ordem = ordenacao?.value || "padrao";

    let resultado = produtos.filter(produto => {
      const mesmoDepartamento =
        util.normalizar(produto.departamento) ===
        util.normalizar(departamento);

      const correspondeBusca =
        util.normalizar(produto.nome).includes(termo) ||
        util.normalizar(produto.categoria).includes(termo);

      const correspondeCategoria =
        categoriaSelecionada === "Todos" ||
        produto.categoria === categoriaSelecionada;

      const correspondePreco = produto.preco <= precoSelecionado;

      return (
        mesmoDepartamento &&
        correspondeBusca &&
        correspondeCategoria &&
        correspondePreco
      );
    });

    switch (ordem) {
      case "menor":
        resultado.sort((a, b) => a.preco - b.preco);
        break;

      case "maior":
        resultado.sort((a, b) => b.preco - a.preco);
        break;

      case "nome":
        resultado.sort((a, b) =>
          a.nome.localeCompare(b.nome, "pt-BR")
        );
        break;
    }

    return resultado;
  }

  /* ==========================================
     CARDS DOS PRODUTOS
  ========================================== */

  function criarCard(produto) {
    const card = document.createElement("article");
    card.className = "product";

    const favorito = util.favoritoAtivo(produto.id);

    card.innerHTML = `
      <div class="image">
        <img
          src="${util.imagem(produto)}"
          alt="${produto.nome}"
          loading="lazy"
        >

        <span class="tag">ALO YOGA</span>

        <button
          type="button"
          class="heart ${favorito ? "on" : ""}"
          aria-label="${favorito ? "Remover dos favoritos" : "Adicionar aos favoritos"}"
          aria-pressed="${favorito}"
        >
          ${favorito ? "♥" : "♡"}
        </button>
      </div>

      <div class="info">
        <span class="meta">
          ${produto.departamento} / ${produto.categoria}
        </span>

        <h3>${produto.nome}</h3>

        <strong class="price">
          ${util.dinheiro(produto.preco)}
        </strong>

        <label>
          ESCOLHA SEU TAMANHO

          <select class="size-select">
            <option value="">Selecione</option>

            ${produto.tamanhos.map(tamanho => `
              <option value="${tamanho}">
                ${tamanho}
              </option>
            `).join("")}
          </select>
        </label>

        <div class="buttons">
          <button type="button" class="buy">
            ADICIONAR AO CARRINHO
          </button>

          <a
            class="details"
            href="produto.html?id=${encodeURIComponent(produto.id)}"
          >
            VER DETALHES
          </a>
        </div>
      </div>
    `;

    /* ==========================================
       FAVORITOS
    ========================================== */

    const botaoFavorito = card.querySelector(".heart");

    botaoFavorito.addEventListener("click", () => {
      try {
        const adicionado = util.alternarFavorito(produto);

        botaoFavorito.classList.toggle("on", adicionado);
        botaoFavorito.textContent = adicionado ? "♥" : "♡";
        botaoFavorito.setAttribute(
          "aria-pressed",
          String(adicionado)
        );
        botaoFavorito.setAttribute(
          "aria-label",
          adicionado
            ? "Remover dos favoritos"
            : "Adicionar aos favoritos"
        );

        util.aviso(
          adicionado
            ? "Produto adicionado aos favoritos!"
            : "Produto removido dos favoritos."
        );
      } catch (erro) {
        console.error(erro);
        util.aviso("Erro ao atualizar favoritos.");
      }
    });

    /* ==========================================
       CARRINHO
    ========================================== */

    const botaoComprar = card.querySelector(".buy");
    const campoTamanho = card.querySelector(".size-select");

    botaoComprar.addEventListener("click", () => {
      const tamanho = campoTamanho.value;

      if (!tamanho) {
        util.aviso("Selecione um tamanho antes de continuar.");
        campoTamanho.focus();
        return;
      }

      try {
        util.adicionarCarrinho(produto, tamanho, 1);

        util.aviso(
          `${produto.nome} adicionado ao carrinho!`
        );
      } catch (erro) {
        console.error(erro);
        util.aviso("Não foi possível adicionar ao carrinho.");
      }
    });

    return card;
  }

  /* ==========================================
     RENDERIZAR PRODUTOS
  ========================================== */

  function renderizar() {
    const filtrados = obterProdutosFiltrados();

    grid.replaceChildren(
      ...filtrados.map(produto => criarCard(produto))
    );

    if (contador) {
      contador.textContent =
        `${filtrados.length} produto${filtrados.length === 1 ? "" : "s"}`;
    }

    if (vazio) {
      vazio.hidden = filtrados.length > 0;
      vazio.style.display = filtrados.length ? "none" : "block";
    }
  }

  /* ==========================================
     EVENTOS DOS FILTROS
  ========================================== */

  busca?.addEventListener("input", renderizar);
  categoria?.addEventListener("change", renderizar);
  precoMaximo?.addEventListener("change", renderizar);
  ordenacao?.addEventListener("change", renderizar);

  limpar?.addEventListener("click", () => {
    if (busca) busca.value = "";
    if (categoria) categoria.value = "Todos";
    if (precoMaximo) precoMaximo.value = "";
    if (ordenacao) ordenacao.value = "padrao";

    renderizar();
  });

  /* ==========================================
     ATUALIZAR AO VOLTAR PARA A PÁGINA
  ========================================== */

  window.addEventListener("pageshow", () => {
    util.atualizarCarrinho();
    renderizar();
  });

  renderizar();
});
