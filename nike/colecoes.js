
/* ==========================================
   IMPULSE STORE — NIKE
   ARQUIVO: colecoes.js

   PADRÃO VISUAL PUMA:
   - Etiquetas
   - Favoritos
   - Seleção de tamanho
   - Adicionar ao carrinho
   - Ver detalhes
   - Filtros e ordenação
========================================== */

(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const produtos = Array.isArray(window.NIKE_PRODUTOS)
    ? window.NIKE_PRODUTOS
    : [];

  const CHAVE_FAVORITOS = "impulse_favoritos_nike";
  const CHAVE_CARRINHO = "impulse_carrinho";

  /* ========================================
     UTILITÁRIOS
  ======================================== */

  function dinheiro(valor) {
    return Number(valor).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function normalizar(texto) {
    return String(texto ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function lerLista(chave) {
    try {
      const dados = JSON.parse(
        localStorage.getItem(chave) || "[]"
      );

      return Array.isArray(dados) ? dados : [];
    } catch (erro) {
      console.error("Erro ao ler:", chave, erro);
      return [];
    }
  }

  function salvarLista(chave, lista) {
    localStorage.setItem(chave, JSON.stringify(lista));
  }

  /* ========================================
     NOTIFICAÇÕES
  ======================================== */

  function aviso(mensagem) {
    let toast = document.querySelector(".toast");

    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }

    toast.textContent = mensagem;

    toast.classList.add("show");

    clearTimeout(aviso.tempo);

    aviso.tempo = setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  }

  /* ========================================
     FAVORITOS
  ======================================== */

  function obterIdFavorito(item) {
    return String(
      item && typeof item === "object"
        ? item.id
        : item
    );
  }

  function estaFavoritado(id) {
    return lerLista(CHAVE_FAVORITOS).some(
      (item) => obterIdFavorito(item) === String(id)
    );
  }

  function atualizarCoracoes() {
    document.querySelectorAll(
      ".nike-favorito[data-id]"
    ).forEach((botao) => {
      const ativo = estaFavoritado(botao.dataset.id);

      botao.textContent = ativo ? "♥" : "♡";

      botao.classList.toggle("ativo", ativo);
      botao.classList.toggle("on", ativo);

      botao.setAttribute(
        "aria-pressed",
        String(ativo)
      );

      botao.setAttribute(
        "aria-label",
        ativo
          ? "Remover dos favoritos"
          : "Adicionar aos favoritos"
      );

      botao.title = ativo
        ? "Remover dos favoritos"
        : "Adicionar aos favoritos";
    });
  }

  function alternarFavorito(produto) {
    const favoritos = lerLista(CHAVE_FAVORITOS);

    const indice = favoritos.findIndex(
      (item) =>
        obterIdFavorito(item) === String(produto.id)
    );

    if (indice >= 0) {
      favoritos.splice(indice, 1);

      aviso("Produto removido dos favoritos.");
    } else {
      favoritos.push({
        ...produto,
        marca: "Nike"
      });

      aviso("Produto adicionado aos favoritos!");
    }

    try {
      salvarLista(CHAVE_FAVORITOS, favoritos);
      atualizarCoracoes();
    } catch (erro) {
      console.error(
        "Erro ao salvar favorito Nike:",
        erro
      );

      aviso("Não foi possível atualizar os favoritos.");
    }
  }

  /* ========================================
     CONTADOR DO CARRINHO
  ======================================== */

  function atualizarCarrinho() {
    const contador = $("cartCount");

    if (!contador) return;

    const lista = lerLista(CHAVE_CARRINHO);

    const quantidade = lista.reduce(
      (soma, item) =>
        soma + (Number(item.quantidade) || 0),
      0
    );

    contador.textContent = quantidade;
  }

  /* ========================================
     ADICIONAR AO CARRINHO
  ======================================== */

  function adicionarCarrinho(produto, tamanho) {
    if (!tamanho) {
      aviso("Selecione um tamanho primeiro.");
      return false;
    }

    try {
      const carrinho = lerLista(CHAVE_CARRINHO);

      const existente = carrinho.find(
        (item) =>
          String(item.id) === String(produto.id) &&
          String(item.tamanho) === String(tamanho) &&
          String(item.marca) === "Nike"
      );

      if (existente) {
        existente.quantidade =
          (Number(existente.quantidade) || 0) + 1;
      } else {
        carrinho.push({
          ...produto,
          marca: "Nike",
          tamanho: tamanho,
          quantidade: 1
        });
      }

      salvarLista(CHAVE_CARRINHO, carrinho);

      atualizarCarrinho();

      aviso("Produto adicionado ao carrinho!");

      return true;
    } catch (erro) {
      console.error(
        "Erro ao adicionar ao carrinho:",
        erro
      );

      aviso("Não foi possível adicionar ao carrinho.");

      return false;
    }
  }

  /* ========================================
     ETIQUETAS DOS PRODUTOS
  ======================================== */

  function obterEtiqueta(produto) {
    if (produto.selo) {
      return String(produto.selo);
    }

    if (produto.etiqueta) {
      return String(produto.etiqueta);
    }

    const nome = normalizar(produto.nome);
    const categoria = normalizar(produto.categoria);

    if (nome.includes("air max 97")) {
      return "DESTAQUE";
    }

    if (nome.includes("air max 95")) {
      return "CLÁSSICO";
    }

    if (nome.includes("shox")) {
      return "ÍCONE";
    }

    if (nome.includes("kd17")) {
      return "PERFORMANCE";
    }

    if (
      categoria.includes("corrida") ||
      categoria.includes("running")
    ) {
      return "CORRIDA";
    }

    if (
      categoria.includes("roupa") ||
      categoria.includes("camiseta")
    ) {
      return "ESSENCIAL";
    }

    return "NIKE";
  }

  /* ========================================
     TAMANHOS DOS PRODUTOS
  ======================================== */

  function obterTamanhos(produto) {
    if (
      Array.isArray(produto.tamanhos) &&
      produto.tamanhos.length > 0
    ) {
      return produto.tamanhos;
    }

    if (
      Array.isArray(produto.numeracoes) &&
      produto.numeracoes.length > 0
    ) {
      return produto.numeracoes;
    }

    return [];
  }

  /* ========================================
     CRIAR CARD — PADRÃO PUMA
  ======================================== */

  function criarCard(produto) {
    const card = document.createElement("article");

    card.className = "product";

    const link =
      `produto.html?id=${encodeURIComponent(produto.id)}`;

    /* IMAGEM */

    const imagemContainer = document.createElement("div");

    imagemContainer.className = "image";

    const linkImagem = document.createElement("a");

    linkImagem.href = link;
    linkImagem.className = "product-image-link";

    linkImagem.setAttribute(
      "aria-label",
      `Ver detalhes de ${produto.nome}`
    );

    const imagem = document.createElement("img");

    imagem.src = `../imagens/${produto.foto}`;
    imagem.alt = produto.nome;
    imagem.loading = "lazy";

    linkImagem.appendChild(imagem);

    imagemContainer.appendChild(linkImagem);

    /* ETIQUETA */

    const etiqueta = document.createElement("span");

    etiqueta.className = "tag";
    etiqueta.textContent = obterEtiqueta(produto);

    imagemContainer.appendChild(etiqueta);

    /* FAVORITO */

    const favorito = document.createElement("button");

    favorito.type = "button";

    favorito.className = "nike-favorito heart";

    favorito.dataset.id = produto.id;

    favorito.addEventListener("click", (evento) => {
      evento.preventDefault();
      evento.stopPropagation();

      alternarFavorito(produto);
    });

    imagemContainer.appendChild(favorito);

    /* INFORMAÇÕES */

    const info = document.createElement("div");

    info.className = "info";

    /* MARCA E DEPARTAMENTO */

    const meta = document.createElement("span");

    meta.className = "meta";

    meta.textContent =
      `NIKE / ${String(produto.departamento || "").toUpperCase()}`;

    /* NOME */

    const linkNome = document.createElement("a");

    linkNome.href = link;

    const titulo = document.createElement("h3");

    titulo.textContent = produto.nome;

    linkNome.appendChild(titulo);

    /* PREÇO */

    const preco = document.createElement("strong");

    preco.className = "price";

    preco.textContent = dinheiro(produto.preco);

    /* SELEÇÃO DE TAMANHO */

    const labelTamanho = document.createElement("label");

    labelTamanho.textContent = "Escolha o tamanho";

    const seletor = document.createElement("select");

    seletor.className = "size-select";

    seletor.setAttribute(
      "aria-label",
      `Escolha o tamanho de ${produto.nome}`
    );

    const opcaoInicial = document.createElement("option");

    opcaoInicial.value = "";
    opcaoInicial.textContent = "Selecione";

    seletor.appendChild(opcaoInicial);

    const tamanhos = obterTamanhos(produto);

    tamanhos.forEach((tamanho) => {
      const opcao = document.createElement("option");

      opcao.value = String(tamanho);
      opcao.textContent = String(tamanho);

      seletor.appendChild(opcao);
    });

    if (tamanhos.length === 0) {
      opcaoInicial.textContent = "Consulte os tamanhos";
      seletor.disabled = true;
    }

    labelTamanho.appendChild(seletor);

    /* BOTÕES */

    const botoes = document.createElement("div");

    botoes.className = "buttons";

    /* BOTÃO ADICIONAR AO CARRINHO */

    const comprar = document.createElement("button");

    comprar.type = "button";

    comprar.className = "buy";

    comprar.innerHTML = `
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <rect
          x="4"
          y="7"
          width="16"
          height="14"
          rx="2"
        ></rect>
        <path d="M8 9V6a4 4 0 0 1 8 0v3"></path>
      </svg>
      <span>ADICIONAR AO CARRINHO</span>
    `;

    comprar.style.gap = "12px";

    comprar.addEventListener("click", () => {
      if (seletor.disabled) {
        aviso("Consulte os tamanhos na página do produto.");
        return;
      }

      if (!seletor.value) {
        aviso("Escolha o tamanho antes de adicionar.");

        seletor.focus();

        return;
      }

      adicionarCarrinho(produto, seletor.value);
    });

    /* BOTÃO VER DETALHES */

    const detalhes = document.createElement("a");

    detalhes.className = "details";
    detalhes.href = link;
    detalhes.textContent = "VER DETALHES ↗";

    botoes.append(comprar, detalhes);

    /* MONTAGEM DO CARD */

    info.append(
      meta,
      linkNome,
      preco,
      labelTamanho,
      botoes
    );

    card.append(
      imagemContainer,
      info
    );

    return card;
  }

  /* ========================================
     RENDERIZAR PRODUTOS
  ======================================== */

  function mostrarProdutos(container, lista) {
    if (!container) return;

    container.replaceChildren(
      ...lista.map(criarCard)
    );

    atualizarCoracoes();
  }

  /* ========================================
     DESTAQUES DA PÁGINA PRINCIPAL
  ======================================== */

  const destaques = $("destaques");

  if (destaques) {
    const ids = [
      "nike-001",
      "nike-005",
      "nike-006",
      "nike-009"
    ];

    const lista = ids
      .map((id) =>
        produtos.find((produto) => produto.id === id)
      )
      .filter(Boolean);

    mostrarProdutos(destaques, lista);
  }

  /* ========================================
     COLEÇÕES
     FEMININO, MASCULINO E INFANTIL
  ======================================== */

  const grid = $("grid");

  if (grid) {
    const departamento = document.body.dataset.departamento;

    const colecao = produtos.filter(
      (produto) =>
        produto.departamento === departamento
    );

    function renderizar() {
      const busca = normalizar($("search")?.value);

      const categoria =
        $("category")?.value || "Todos";

      const valorMaximo = $("maxPrice")?.value;

      const maximo = valorMaximo
        ? Number(valorMaximo)
        : Infinity;

      const ordem =
        $("sort")?.value || "padrao";

      const lista = colecao.filter((produto) => {
        const correspondeBusca = normalizar(
          `${produto.nome} ${produto.categoria}`
        ).includes(busca);

        const correspondeCategoria =
          categoria === "Todos" ||
          produto.categoria === categoria;

        const correspondePreco =
          Number(produto.preco) <= maximo;

        return (
          correspondeBusca &&
          correspondeCategoria &&
          correspondePreco
        );
      });

      if (ordem === "menor") {
        lista.sort((a, b) => a.preco - b.preco);
      }

      if (ordem === "maior") {
        lista.sort((a, b) => b.preco - a.preco);
      }

      if (ordem === "nome") {
        lista.sort((a, b) =>
          a.nome.localeCompare(b.nome, "pt-BR")
        );
      }

      mostrarProdutos(grid, lista);

      if ($("count")) {
        $("count").textContent =
          `${lista.length} produto${lista.length === 1 ? "" : "s"}`;
      }

      if ($("empty")) {
        $("empty").style.display =
          lista.length ? "none" : "block";
      }
    }

    $("search")?.addEventListener(
      "input",
      renderizar
    );

    ["category", "maxPrice", "sort"].forEach((id) => {
      $(id)?.addEventListener(
        "change",
        renderizar
      );
    });

    $("reset")?.addEventListener("click", () => {
      if ($("search")) {
        $("search").value = "";
      }

      if ($("category")) {
        $("category").value = "Todos";
      }

      if ($("maxPrice")) {
        $("maxPrice").value = "";
      }

      if ($("sort")) {
        $("sort").value = "padrao";
      }

      renderizar();
    });

    renderizar();
  }

  /* ========================================
     ESTILO COMPLEMENTAR DOS CARDS
  ======================================== */

  function configurarEstiloComplementar() {
    if (document.getElementById("nike-cards-complemento")) {
      return;
    }

    const estilo = document.createElement("style");

    estilo.id = "nike-cards-complemento";

    estilo.textContent = `
      .product .image > .product-image-link {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
      }

      .product .image > .product-image-link img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }

      .product .nike-favorito {
        position: absolute;
        top: 16px;
        right: 16px;
        z-index: 10;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 52px;
        height: 52px;
        padding: 0;
        background: #fff;
        color: #080808;
        border: none;
        border-radius: 50%;
        font-size: 31px;
        line-height: 1;
        cursor: pointer;
        transition: transform .2s, color .2s;
      }

      .product .nike-favorito:hover {
        transform: scale(1.1);
      }

      .product .nike-favorito.ativo {
        color: #FF5A00;
      }

      .product .buy {
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .product .buy svg {
        flex-shrink: 0;
      }

      @media (max-width: 750px) {
        .product .nike-favorito {
          top: 10px;
          right: 10px;
          width: 37px;
          height: 37px;
          font-size: 24px;
        }

        .product .buy svg {
          width: 16px;
          height: 16px;
        }
      }
    `;

    document.head.appendChild(estilo);
  }

  /* ========================================
     INICIALIZAÇÃO
  ======================================== */

  configurarEstiloComplementar();

  atualizarCoracoes();
  atualizarCarrinho();

  window.addEventListener("pageshow", () => {
    atualizarCoracoes();
    atualizarCarrinho();
  });

  window.addEventListener("storage", () => {
    atualizarCoracoes();
    atualizarCarrinho();
  });
})();
