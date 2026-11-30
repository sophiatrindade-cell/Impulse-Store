
/* ==========================================
   IMPULSE STORE — ADIDAS
   COLEÇÕES FEMININO / MASCULINO / INFANTIL
========================================== */

(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const produtos = Array.isArray(window.ADIDAS_PRODUTOS)
    ? window.ADIDAS_PRODUTOS
    : [];

  const CHAVE_CARRINHO = "impulse_carrinho";
  const CHAVE_FAVORITOS = "impulse_favoritos_adidas";

  const dinheiro = (valor) =>
    Number(valor).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });

  const normalizar = (texto) =>
    String(texto ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  function lerLista(chave) {
    try {
      const dados = JSON.parse(
        localStorage.getItem(chave) || "[]"
      );

      return Array.isArray(dados) ? dados : [];
    } catch {
      return [];
    }
  }

  function salvarLista(chave, lista) {
    localStorage.setItem(chave, JSON.stringify(lista));
  }

  function imagemProduto(produto) {
    return `../imagens/${produto.foto}`;
  }

  function linkProduto(produto) {
    return `produto.html?id=${encodeURIComponent(produto.id)}`;
  }

  /* ========================================
     CARRINHO
  ======================================== */

  function atualizarCarrinho() {
    const contador = $("cartCount");

    if (!contador) return;

    const carrinho = lerLista(CHAVE_CARRINHO);

    const total = carrinho.reduce(
      (soma, item) =>
        soma + Number(item.quantidade || 1),
      0
    );

    contador.textContent = total;
  }

  function adicionarCarrinho(produto, tamanho = "") {
    const carrinho = lerLista(CHAVE_CARRINHO);

    const existente = carrinho.find(
      (item) =>
        String(item.id) === String(produto.id) &&
        String(item.tamanho || "") === String(tamanho)
    );

    if (existente) {
      const quantidadeAtual =
        Number(existente.quantidade || 1);

      if (quantidadeAtual >= 99) {
        mostrarAviso("Limite de 99 unidades por produto.");
        return;
      }

      existente.quantidade = quantidadeAtual + 1;
    } else {
      carrinho.push({
        id: produto.id,
        nome: produto.nome,
        preco: Number(produto.preco),
        imagem: imagemProduto(produto),
        tamanho,
        quantidade: 1
      });
    }

    salvarLista(CHAVE_CARRINHO, carrinho);
    atualizarCarrinho();

    mostrarAviso(
      `${produto.nome} adicionado ao carrinho!`
    );
  }

  /* ========================================
     FAVORITOS
  ======================================== */

  function estaFavoritado(id) {
    const favoritos = lerLista(CHAVE_FAVORITOS);

    return favoritos.some((item) => {
      const itemId = typeof item === "object"
        ? item?.id
        : item;

      return String(itemId) === String(id);
    });
  }

  function alternarFavorito(produto) {
    const favoritos = lerLista(CHAVE_FAVORITOS);

    const indice = favoritos.findIndex((item) => {
      const itemId = typeof item === "object"
        ? item?.id
        : item;

      return String(itemId) === String(produto.id);
    });

    if (indice >= 0) {
      favoritos.splice(indice, 1);
      mostrarAviso("Produto removido dos favoritos.");
    } else {
      favoritos.push({
        ...produto,
        marca: "Adidas"
      });

      mostrarAviso("Produto adicionado aos favoritos!");
    }

    salvarLista(CHAVE_FAVORITOS, favoritos);
    atualizarCoracoes();
  }

  function atualizarCoracoes() {
    document.querySelectorAll(
      ".adidas-colecao-favorito"
    ).forEach((botao) => {
      const ativo = estaFavoritado(botao.dataset.id);

      botao.textContent = ativo ? "♥" : "♡";
      botao.classList.toggle("ativo", ativo);
      botao.setAttribute("aria-pressed", String(ativo));
      botao.setAttribute(
        "aria-label",
        ativo
          ? "Remover dos favoritos"
          : "Adicionar aos favoritos"
      );
    });
  }

  /* ========================================
     AVISOS
  ======================================== */

  let avisoTempo;

  function mostrarAviso(mensagem) {
    let aviso = $("avisoAdidasColecao");

    if (!aviso) {
      aviso = document.createElement("div");
      aviso.id = "avisoAdidasColecao";
      aviso.setAttribute("role", "status");

      aviso.style.cssText = `
        position: fixed;
        right: 20px;
        bottom: 20px;
        z-index: 999;
        max-width: calc(100% - 40px);
        padding: 16px 22px;
        background: #080808;
        color: white;
        border-left: 4px solid #ff5a00;
        box-shadow: 0 10px 30px #0003;
        font: 600 13px Inter, Arial, sans-serif;
      `;

      document.body.appendChild(aviso);
    }

    aviso.textContent = mensagem;
    aviso.hidden = false;

    clearTimeout(avisoTempo);

    avisoTempo = setTimeout(() => {
      aviso.hidden = true;
    }, 3000);
  }

  /* ========================================
     CARDS DE PRODUTOS
  ======================================== */

  function criarCard(produto) {
    const card = document.createElement("article");
    card.className = "product adidas-colecao-product";

    const link = linkProduto(produto);

    const imagemContainer = document.createElement("div");
    imagemContainer.className = "image";
    imagemContainer.style.position = "relative";

    const linkImagem = document.createElement("a");
    linkImagem.href = link;
    linkImagem.setAttribute(
      "aria-label",
      `Ver detalhes de ${produto.nome}`
    );

    const imagem = document.createElement("img");
    imagem.src = imagemProduto(produto);
    imagem.alt = produto.nome;
    imagem.loading = "lazy";

    linkImagem.appendChild(imagem);
    imagemContainer.appendChild(linkImagem);

    // BOTÃO DE FAVORITOS

    const favorito = document.createElement("button");
    favorito.type = "button";
    favorito.className = "adidas-colecao-favorito";
    favorito.dataset.id = produto.id;
    favorito.textContent = estaFavoritado(produto.id)
      ? "♥"
      : "♡";

    favorito.style.cssText = `
      position: absolute;
      top: 12px;
      right: 12px;
      z-index: 2;
      display: grid;
      place-items: center;
      width: 40px;
      height: 40px;
      border: 0;
      border-radius: 50%;
      background: white;
      color: #ff5a00;
      font-size: 27px;
      cursor: pointer;
      box-shadow: 0 3px 12px #0002;
    `;

    imagemContainer.appendChild(favorito);

    // INFORMAÇÕES

    const info = document.createElement("div");
    info.className = "info";

    const meta = document.createElement("span");
    meta.className = "meta";
    meta.textContent =
      `ADIDAS / ${produto.departamento.toUpperCase()} / ${produto.categoria}`;

    const linkNome = document.createElement("a");
    linkNome.href = link;

    const titulo = document.createElement("h3");
    titulo.textContent = produto.nome;

    linkNome.appendChild(titulo);

    const preco = document.createElement("strong");
    preco.className = "price";
    preco.textContent = dinheiro(produto.preco);

    // SELETOR DE TAMANHO

    const acoes = document.createElement("div");
    acoes.className = "adidas-colecao-acoes";

    if (produto.tamanhos.length > 0) {
      const seletor = document.createElement("select");
      seletor.className = "adidas-colecao-tamanho";
      seletor.setAttribute(
        "aria-label",
        `Escolher tamanho de ${produto.nome}`
      );

      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = "Selecione o tamanho";
      seletor.appendChild(placeholder);

      produto.tamanhos.forEach((tamanho) => {
        const opcao = document.createElement("option");
        opcao.value = tamanho;
        opcao.textContent = tamanho;
        seletor.appendChild(opcao);
      });

      acoes.appendChild(seletor);
    }

    // BOTÃO COMPRAR

    const comprar = document.createElement("button");
    comprar.type = "button";
    comprar.className = "buy adidas-colecao-comprar";
    comprar.dataset.id = produto.id;
    comprar.textContent = "ADICIONAR AO CARRINHO";

    // BOTÃO DETALHES

    const detalhes = document.createElement("a");
    detalhes.className = "details";
    detalhes.href = link;
    detalhes.textContent = "VER DETALHES ↗";

    acoes.append(comprar, detalhes);

    info.append(meta, linkNome, preco, acoes);

    card.append(imagemContainer, info);

    return card;
  }

  /* ========================================
     INICIALIZAÇÃO DAS COLEÇÕES
  ======================================== */

  function inicializar() {
    atualizarCarrinho();

    const grid = $("grid");

    // Não interfere nos destaques da adidas.html.
    if (!grid) return;

    const departamento =
      document.body.dataset.departamento || "";

    const colecao = produtos.filter(
      (produto) => produto.departamento === departamento
    );

    function renderizar() {
      const busca = normalizar($("search")?.value || "");
      const categoria = $("category")?.value || "Todos";
      const maximoTexto = $("maxPrice")?.value || "";
      const maximo = maximoTexto === ""
        ? Infinity
        : Number(maximoTexto);

      const ordem = $("sort")?.value || "padrao";

      const lista = colecao.filter((produto) => {
        const correspondeBusca = normalizar(
          `${produto.nome} ${produto.categoria} ${produto.departamento}`
        ).includes(busca);

        const correspondeCategoria =
          categoria === "Todos" ||
          produto.categoria === categoria;

        const correspondePreco =
          produto.preco <= maximo;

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

      grid.replaceChildren(...lista.map(criarCard));
      atualizarCoracoes();

      if ($("count")) {
        $("count").textContent =
          `${lista.length} produto${lista.length === 1 ? "" : "s"}`;
      }

      if ($("empty")) {
        $("empty").hidden = lista.length > 0;
        $("empty").style.display =
          lista.length ? "none" : "block";
      }
    }

    // EVENTOS DOS CARDS

    grid.addEventListener("click", (evento) => {
      const botaoFavorito = evento.target.closest(
        ".adidas-colecao-favorito"
      );

      if (botaoFavorito) {
        const produto = produtos.find(
          (item) => item.id === botaoFavorito.dataset.id
        );

        if (produto) alternarFavorito(produto);
        return;
      }

      const botaoComprar = evento.target.closest(
        ".adidas-colecao-comprar"
      );

      if (botaoComprar) {
        const produto = produtos.find(
          (item) => item.id === botaoComprar.dataset.id
        );

        if (!produto) return;

        let tamanho = "";

        if (produto.tamanhos.length > 0) {
          const card = botaoComprar.closest(
            ".adidas-colecao-product"
          );

          tamanho = card.querySelector(
            ".adidas-colecao-tamanho"
          )?.value || "";

          if (!tamanho) {
            mostrarAviso("Selecione um tamanho primeiro.");
            return;
          }
        }

        adicionarCarrinho(produto, tamanho);
      }
    });

    // EVENTOS DOS FILTROS

    $("search")?.addEventListener("input", renderizar);

    ["category", "maxPrice", "sort"].forEach((id) => {
      $(id)?.addEventListener("change", renderizar);
    });

    $("reset")?.addEventListener("click", () => {
      if ($("search")) $("search").value = "";
      if ($("category")) $("category").value = "Todos";
      if ($("maxPrice")) $("maxPrice").value = "";
      if ($("sort")) $("sort").value = "padrao";

      renderizar();
    });

    window.addEventListener("storage", () => {
      atualizarCarrinho();
      atualizarCoracoes();
    });

    window.addEventListener("pageshow", () => {
      atualizarCarrinho();
      atualizarCoracoes();
    });

    renderizar();
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      inicializar
    );
  } else {
    inicializar();
  }
})();
