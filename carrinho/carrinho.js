
document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const CHAVE_CARRINHO = "impulse_carrinho";
  const PAGINA_PAGAMENTO = "../finalizar-pagamento/pagamento.html";
  const PAGINA_CATALOGO = "../produtos-catalogo/produtos.html";

  const listaProdutos = document.getElementById("listaProdutos");
  const subtotalElemento = document.getElementById("subtotal");
  const valorTotal = document.getElementById("valorTotal");
  const parcela6 = document.getElementById("parcela6");
  const totalItens = document.getElementById("totalItens");
  const contadorCarrinho = document.getElementById("contadorCarrinho");
  const finalizarCompra = document.getElementById("finalizarCompra");
  const limparCarrinho = document.getElementById("limparCarrinho");
  const aviso = document.getElementById("aviso");

  let tempoAviso;

  // MENU

  const menuButton = document.getElementById("menuButton");
  const menuLinks = document.getElementById("menuLinks");

  menuButton.addEventListener("click", () => {
    const aberto = menuLinks.classList.toggle("ativo");
    menuButton.setAttribute("aria-expanded", String(aberto));
  });

  menuLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      menuLinks.classList.remove("ativo");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });

  // PESQUISA

  const formPesquisa = document.getElementById("formPesquisa");
  const campoPesquisa = document.getElementById("campoPesquisa");

  formPesquisa.addEventListener("submit", event => {
    event.preventDefault();

    const busca = campoPesquisa.value.trim();

    if (busca) {
      window.location.href =
        PAGINA_CATALOGO + "?busca=" + encodeURIComponent(busca);
    }
  });

  // UTILITÁRIOS

  function formatarPreco(valor) {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(valor);
  }

  function converterPreco(valor) {
    if (typeof valor === "number") {
      return Number.isFinite(valor) ? valor : 0;
    }

    if (typeof valor !== "string") return 0;

    let texto = valor.replace(/[^\d,.-]/g, "");

    if (texto.includes(",")) {
      texto = texto.replace(/\./g, "").replace(",", ".");
    }

    const numero = Number(texto);
    return Number.isFinite(numero) ? numero : 0;
  }

  function mostrarAviso(mensagem) {
    aviso.textContent = mensagem;
    aviso.classList.add("ativo");

    clearTimeout(tempoAviso);

    tempoAviso = setTimeout(() => {
      aviso.classList.remove("ativo");
    }, 2500);
  }

  function atualizarIcones() {
    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  }

  function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => {
      const entidades = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      };

      return entidades[caractere];
    });
  }

  // CAMINHOS DAS IMAGENS

  function corrigirImagem(caminho) {
    if (!caminho || typeof caminho !== "string") return "";

    const imagem = caminho.trim().replace(/\\/g, "/");

    if (
      /^(https?:|data:|javascript:|\/\/)/i.test(imagem) ||
      imagem.startsWith("/")
    ) {
      return "";
    }

    if (imagem.startsWith("../imagens/")) {
      return imagem;
    }

    if (imagem.startsWith("./imagens/")) {
      return "../" + imagem.slice(2);
    }

    if (imagem.startsWith("imagens/")) {
      return "../" + imagem;
    }

    if (!imagem.includes("/") && imagem !== "." && imagem !== "..") {
      return "../imagens/" + imagem;
    }

    return "";
  }

  // CARREGAR CARRINHO

  function carregarCarrinho() {
    try {
      const dados = JSON.parse(
        localStorage.getItem(CHAVE_CARRINHO) || "[]"
      );

      if (!Array.isArray(dados)) return [];

      return dados
        .filter(item => item && typeof item === "object")
        .map(item => ({
          id: String(item.id ?? ""),
          nome: String(item.nome ?? "Produto"),
          preco: Math.max(0, converterPreco(item.preco)),
          imagem: String(item.imagem ?? item.foto ?? ""),
          quantidade: Math.min(
            99,
            Math.max(1, Math.floor(Number(item.quantidade) || 1))
          ),
          tamanho: item.tamanho ? String(item.tamanho) : ""
        }))
        .filter(item => item.id && item.preco > 0);

    } catch (erro) {
      console.error("Erro ao carregar carrinho:", erro);
      return [];
    }
  }

  let carrinho = carregarCarrinho();

  function salvarCarrinho() {
    try {
      localStorage.setItem(
        CHAVE_CARRINHO,
        JSON.stringify(carrinho)
      );
      return true;
    } catch (erro) {
      console.error("Erro ao salvar carrinho:", erro);
      mostrarAviso("Não foi possível salvar as alterações.");
      return false;
    }
  }

  // EXIBIR PRODUTOS

  function renderizarCarrinho() {
    listaProdutos.innerHTML = "";

    if (carrinho.length === 0) {
      listaProdutos.innerHTML = `
        <div class="carrinho-vazio">
          <i data-lucide="shopping-bag"></i>
          <h3>SEU CARRINHO ESTÁ VAZIO.</h3>
          <p>Explore nosso catálogo e encontre seu próximo favorito.</p>
          <a href="${PAGINA_CATALOGO}">
            EXPLORAR PRODUTOS
          </a>
        </div>
      `;
    } else {
      carrinho.forEach((item, indice) => {
        const nome = escaparHTML(item.nome);
        const imagem = escaparHTML(corrigirImagem(item.imagem));

        const tamanho = item.tamanho
          ? `<p class="detalhe-produto">
               Tamanho: ${escaparHTML(item.tamanho)}
             </p>`
          : "";

        const produto = document.createElement("article");
        produto.className = "produto";
        produto.dataset.indice = String(indice);

        produto.innerHTML = `
          <div class="imagem-produto">
            <img
              src="${imagem}"
              alt="${nome}"
              loading="lazy"
            >
          </div>

          <div class="dados-produto">
            <span class="categoria-produto">IMPULSE STORE</span>
            <h3>${nome}</h3>
            ${tamanho}
            <strong class="preco">
              ${formatarPreco(item.preco)}
            </strong>
          </div>

          <div class="acoes-produto">
            <button
              type="button"
              class="excluir-produto"
              data-acao="excluir"
              aria-label="Excluir ${nome}"
              title="Remover produto"
            >
              <i data-lucide="trash-2"></i>
            </button>

            <div class="controle-quantidade">
              <button
                type="button"
                data-acao="diminuir"
                aria-label="Diminuir quantidade"
              >−</button>

              <span class="quantidade">${item.quantidade}</span>

              <button
                type="button"
                data-acao="aumentar"
                aria-label="Aumentar quantidade"
              >+</button>
            </div>
          </div>
        `;

        listaProdutos.appendChild(produto);
      });
    }

    atualizarResumo();
    atualizarIcones();
  }

  // ATUALIZAR VALORES

  function atualizarResumo() {
    const quantidadeTotal = carrinho.reduce(
      (soma, item) => soma + item.quantidade,
      0
    );

    const total = carrinho.reduce(
      (soma, item) => soma + item.preco * item.quantidade,
      0
    );

    subtotalElemento.textContent = formatarPreco(total);
    valorTotal.textContent = formatarPreco(total);
    parcela6.textContent = formatarPreco(total / 6);

    totalItens.textContent = `(${quantidadeTotal})`;
    contadorCarrinho.textContent = quantidadeTotal;

    finalizarCompra.disabled = carrinho.length === 0;
    limparCarrinho.disabled = carrinho.length === 0;
  }

  // AUMENTAR, DIMINUIR OU EXCLUIR PRODUTOS

  listaProdutos.addEventListener("click", event => {
    const botao = event.target.closest("button[data-acao]");

    if (!botao) return;

    const elementoProduto = botao.closest(".produto");
    if (!elementoProduto) return;

    const indice = Number(elementoProduto.dataset.indice);
    const item = carrinho[indice];

    if (!item) return;

    const acao = botao.dataset.acao;

    if (acao === "aumentar") {
      if (item.quantidade >= 99) {
        mostrarAviso("Limite de 99 unidades por produto.");
        return;
      }

      item.quantidade += 1;
    }

    if (acao === "diminuir") {
      if (item.quantidade > 1) {
        item.quantidade -= 1;
      } else {
        carrinho.splice(indice, 1);
        mostrarAviso("Produto removido do carrinho.");
      }
    }

    if (acao === "excluir") {
      carrinho.splice(indice, 1);
      mostrarAviso("Produto removido do carrinho.");
    }

    salvarCarrinho();
    renderizarCarrinho();
  });

  // LIMPAR CARRINHO

  limparCarrinho.addEventListener("click", () => {
    if (carrinho.length === 0) return;

    const confirmar = confirm(
      "Deseja remover todos os produtos do carrinho?"
    );

    if (!confirmar) return;

    carrinho = [];
    salvarCarrinho();
    renderizarCarrinho();
    mostrarAviso("Carrinho esvaziado.");
  });

  // FINALIZAR COMPRA

  finalizarCompra.addEventListener("click", () => {
    if (carrinho.length === 0) {
      mostrarAviso("Adicione um produto antes de continuar.");
      return;
    }

    const resumo = {
      produtos: carrinho,
      subtotal: carrinho.reduce(
        (soma, item) => soma + item.preco * item.quantidade,
        0
      )
    };

    try {
      sessionStorage.setItem(
        "impulse_checkout",
        JSON.stringify(resumo)
      );
    } catch (erro) {
      console.error("Erro ao preparar checkout:", erro);
    }

    // O pagamento lê os mesmos produtos do localStorage.
    window.location.href = PAGINA_PAGAMENTO;
  });

  // SINCRONIZAR ALTERAÇÕES ENTRE ABAS

  window.addEventListener("storage", event => {
    if (event.key === CHAVE_CARRINHO) {
      carrinho = carregarCarrinho();
      renderizarCarrinho();
    }
  });

  // ATUALIZAR QUANDO VOLTAR DO PAGAMENTO

  window.addEventListener("pageshow", () => {
    carrinho = carregarCarrinho();
    renderizarCarrinho();
  });

  renderizarCarrinho();
});
