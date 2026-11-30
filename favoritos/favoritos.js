
/* ==========================================
   IMPULSE STORE — FAVORITOS
   NIKE | PUMA | ALO YOGA | ADIDAS
========================================== */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const CHAVE_CARRINHO = "impulse_carrinho";

  const CHAVES_FAVORITOS = [
    "impulse_favoritos",
    "impulse_favoritos_nike",
    "impulse_favoritos_puma",
    "impulse_favoritos_alo",
    "impulse_favoritos_adidas"
  ];

  let favoritos = [];
  let produtoSelecionado = null;
  let tamanhoSelecionado = "";
  let temporizadorToast = null;

  /* ========================================
     ARMAZENAMENTO
  ======================================== */

  function lerDados(chave) {
    try {
      return JSON.parse(localStorage.getItem(chave) || "[]");
    } catch (erro) {
      console.error("Erro ao ler:", chave, erro);
      return [];
    }
  }

  function salvarDados(chave, dados) {
    localStorage.setItem(chave, JSON.stringify(dados));
  }

  /* ========================================
     UTILITÁRIOS
  ======================================== */

  function normalizarTexto(texto) {
    return String(texto ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function formatarPreco(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function identificarMarca(id, chave, marca) {
    if (marca) {
      const nome = normalizarTexto(marca);

      if (nome.includes("nike")) return "Nike";
      if (nome.includes("puma")) return "Puma";
      if (nome.includes("adidas")) return "Adidas";
      if (nome.includes("alo")) return "Alo Yoga";
    }

    const codigo = normalizarTexto(id + " " + chave);

    if (codigo.includes("nike")) return "Nike";
    if (codigo.includes("puma")) return "Puma";
    if (codigo.includes("adidas")) return "Adidas";
    if (codigo.includes("alo")) return "Alo Yoga";

    return "Impulse Store";
  }

  function obterId(item) {
    if (item && typeof item === "object") {
      return item.id ?? item.produtoId ?? item.codigo;
    }

    return item;
  }

  function extrairLista(dados) {
    if (Array.isArray(dados)) {
      return dados;
    }

    if (!dados || typeof dados !== "object") {
      return [];
    }

    if (Array.isArray(dados.produtos)) {
      return dados.produtos;
    }

    return Object.entries(dados)
      .filter(([, valor]) => Boolean(valor))
      .map(([id, valor]) => {
        if (valor && typeof valor === "object") {
          return { ...valor, id: valor.id ?? id };
        }

        return id;
      });
  }

  /* ========================================
     NORMALIZAR PRODUTOS
  ======================================== */

  function normalizarProduto(item, chave) {
    const id = obterId(item);

    if (id === undefined || id === null || id === "") {
      return null;
    }

    const dados =
      item && typeof item === "object" ? item : {};

    const marca = identificarMarca(
      id,
      chave,
      dados.marca
    );

    const tamanhos = Array.isArray(dados.tamanhos)
      ? dados.tamanhos
      : [];

    return {
      id: String(id),
      nome: dados.nome || dados.titulo || String(id),
      marca,
      categoria: dados.categoria || "Produtos",
      departamento: dados.departamento || "",
      preco: Number(dados.preco ?? dados.valor ?? 0),
      foto: dados.foto || dados.imagem || "",
      tamanhos,
      chave
    };
  }

  /* ========================================
     CARREGAR FAVORITOS
  ======================================== */

  function carregarFavoritos() {
    const produtosUnicos = new Map();

    CHAVES_FAVORITOS.forEach((chave) => {
      const dados = lerDados(chave);
      const lista = extrairLista(dados);

      lista.forEach((item) => {
        const produto = normalizarProduto(item, chave);

        if (!produto) return;

        const chaveUnica = produto.marca + ":" + produto.id;

        if (!produtosUnicos.has(chaveUnica)) {
          produtosUnicos.set(chaveUnica, produto);
        } else {
          const anterior = produtosUnicos.get(chaveUnica);

          // Prioriza os dados mais completos.
          if (
            anterior.nome === anterior.id &&
            produto.nome !== produto.id
          ) {
            produtosUnicos.set(chaveUnica, produto);
          }
        }
      });
    });

    favoritos = Array.from(produtosUnicos.values()).reverse();

    console.log(
      "IMPULSE STORE — Favoritos carregados:",
      favoritos
    );
  }

  /* ========================================
     IMAGENS
  ======================================== */

  function obterImagem(produto) {
    const foto = String(produto.foto || "").trim();

    if (!foto) return "";

    if (
      foto.startsWith("http://") ||
      foto.startsWith("https://") ||
      foto.startsWith("data:") ||
      foto.startsWith("blob:")
    ) {
      return foto;
    }

    if (foto.startsWith("/")) {
      return foto;
    }

    if (foto.startsWith("../")) {
      return foto;
    }

    if (foto.startsWith("./imagens/")) {
      return "../" + foto.slice(2);
    }

    if (foto.startsWith("imagens/")) {
      return "../" + foto;
    }

    return "../imagens/" + foto;
  }

  /* ========================================
     LINKS DOS PRODUTOS
  ======================================== */

  function obterLink(produto) {
    const marca = normalizarTexto(produto.marca);

    let pasta = "";

    if (marca.includes("nike")) {
      pasta = "nike";
    } else if (marca.includes("puma")) {
      pasta = "puma";
    } else if (marca.includes("adidas")) {
      pasta = "adidas";
    } else if (marca.includes("alo")) {
      pasta = "alo";
    }

    if (!pasta) {
      return "../home/home.html";
    }

    return (
      "../" +
      pasta +
      "/produto.html?id=" +
      encodeURIComponent(produto.id)
    );
  }

  function escaparHTML(texto) {
    return String(texto ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ========================================
     CRIAR CARD
  ======================================== */

  function criarCard(produto) {
    const id = escaparHTML(produto.id);
    const nome = escaparHTML(produto.nome);
    const marca = escaparHTML(produto.marca);
    const categoria = escaparHTML(produto.categoria);
    const imagem = escaparHTML(obterImagem(produto));
    const link = escaparHTML(obterLink(produto));

    return `
      <article class="produto-card">

        <div class="produto-imagem">

          <a href="${link}" aria-label="Ver ${nome}">
            <img
              src="${imagem}"
              alt="${nome}"
              loading="lazy"
              onerror="this.style.opacity='0.2'"
            >
          </a>

          <span class="produto-marca">
            ${marca}
          </span>

          <button
            type="button"
            class="btn-coracao"
            data-acao="remover"
            data-id="${id}"
            aria-label="Remover ${nome} dos favoritos"
            title="Remover dos favoritos"
          >
            ♥
          </button>

        </div>

        <div class="produto-info">

          <span class="produto-categoria">
            ${categoria}
          </span>

          <a href="${link}" class="produto-nome">
            ${nome}
          </a>

          <strong class="produto-preco">
            ${formatarPreco(produto.preco)}
          </strong>

          <div class="produto-acoes">

            <button
              type="button"
              class="btn-carrinho"
              data-acao="carrinho"
              data-id="${id}"
            >
              ADICIONAR AO CARRINHO ↗
            </button>

            <a href="${link}" class="btn-detalhes">
              VER DETALHES
            </a>

          </div>

        </div>

      </article>
    `;
  }

  /* ========================================
     FILTROS
  ======================================== */

  function atualizarFiltros() {
    const campoMarca = $("filtroMarca");
    const campoCategoria = $("filtroCategoria");

    const marcaAtual = campoMarca?.value || "";
    const categoriaAtual = campoCategoria?.value || "";

    const marcas = [
      ...new Set(favoritos.map((item) => item.marca))
    ].sort();

    const categorias = [
      ...new Set(favoritos.map((item) => item.categoria))
    ].sort();

    if (campoMarca) {
      campoMarca.innerHTML =
        '<option value="">Todas as marcas</option>';

      marcas.forEach((marca) => {
        const option = document.createElement("option");
        option.value = marca;
        option.textContent = marca;
        campoMarca.appendChild(option);
      });

      campoMarca.value = marcas.includes(marcaAtual)
        ? marcaAtual
        : "";
    }

    if (campoCategoria) {
      campoCategoria.innerHTML =
        '<option value="">Todas as categorias</option>';

      categorias.forEach((categoria) => {
        const option = document.createElement("option");
        option.value = categoria;
        option.textContent = categoria;
        campoCategoria.appendChild(option);
      });

      campoCategoria.value = categorias.includes(categoriaAtual)
        ? categoriaAtual
        : "";
    }
  }

  /* ========================================
     RENDERIZAR PRODUTOS
  ======================================== */

  function renderizarFavoritos() {
    const grid = $("favoritosGrid");

    if (!grid) {
      console.error(
        "Elemento favoritosGrid não encontrado no HTML."
      );
      return;
    }

    const busca = normalizarTexto($("busca")?.value);
    const marca = $("filtroMarca")?.value || "";
    const categoria = $("filtroCategoria")?.value || "";
    const ordenacao = $("ordenacao")?.value || "recentes";

    let lista = favoritos.filter((produto) => {
      const texto = normalizarTexto(
        produto.nome + " " +
        produto.marca + " " +
        produto.categoria + " " +
        produto.departamento
      );

      return (
        texto.includes(busca) &&
        (!marca || produto.marca === marca) &&
        (!categoria || produto.categoria === categoria)
      );
    });

    if (ordenacao === "nome") {
      lista.sort((a, b) =>
        a.nome.localeCompare(b.nome, "pt-BR")
      );
    }

    if (ordenacao === "menor") {
      lista.sort((a, b) => a.preco - b.preco);
    }

    if (ordenacao === "maior") {
      lista.sort((a, b) => b.preco - a.preco);
    }

    grid.innerHTML = lista.map(criarCard).join("");

    if ($("totalFavoritos")) {
      $("totalFavoritos").textContent = favoritos.length;
    }

    if ($("totalMarcas")) {
      $("totalMarcas").textContent = new Set(
        favoritos.map((produto) => produto.marca)
      ).size;
    }

    if ($("resultadoTexto")) {
      $("resultadoTexto").textContent =
        lista.length === 1
          ? "1 produto encontrado"
          : `${lista.length} produtos encontrados`;
    }

    if ($("limparFavoritos")) {
      $("limparFavoritos").hidden =
        favoritos.length === 0;
    }

    const estadoVazio = $("estadoVazio");

    if (estadoVazio) {
      estadoVazio.hidden = lista.length > 0;
    }

    if (lista.length === 0) {
      const semFavoritos = favoritos.length === 0;

      if ($("vazioTitulo")) {
        $("vazioTitulo").textContent = semFavoritos
          ? "NENHUM FAVORITO AINDA."
          : "NENHUM RESULTADO.";
      }

      if ($("vazioTexto")) {
        $("vazioTexto").textContent = semFavoritos
          ? "Explore nossas coleções e salve os produtos que mais combinam com você."
          : "Não encontramos produtos com esses filtros.";
      }

      if ($("vazioAcao")) {
        $("vazioAcao").textContent = semFavoritos
          ? "EXPLORAR PRODUTOS ↗"
          : "LIMPAR FILTROS ↗";

        $("vazioAcao").href = semFavoritos
          ? "../home/home.html"
          : "#";
      }
    }
  }

  /* ========================================
     ATUALIZAR PÁGINA
  ======================================== */

  function atualizarPagina() {
    carregarFavoritos();
    atualizarFiltros();
    renderizarFavoritos();
    atualizarContadorCarrinho();
  }

  /* ========================================
     NOTIFICAÇÕES
  ======================================== */

  function mostrarMensagem(texto) {
    const toast = $("toast");

    if (!toast) return;

    toast.textContent = texto;
    toast.classList.add("visivel");

    clearTimeout(temporizadorToast);

    temporizadorToast = setTimeout(() => {
      toast.classList.remove("visivel");
    }, 3000);
  }

  /* ========================================
     REMOVER FAVORITO
  ======================================== */

  function removerFavorito(produto) {
    CHAVES_FAVORITOS.forEach((chave) => {
      const dados = lerDados(chave);

      if (Array.isArray(dados)) {
        const listaAtualizada = dados.filter((item) => {
          return String(obterId(item)) !== produto.id;
        });

        salvarDados(chave, listaAtualizada);
      } else if (dados && typeof dados === "object") {
        if (Array.isArray(dados.produtos)) {
          dados.produtos = dados.produtos.filter((item) => {
            return String(obterId(item)) !== produto.id;
          });
        } else {
          delete dados[produto.id];
        }

        salvarDados(chave, dados);
      }
    });

    atualizarPagina();
    mostrarMensagem("Produto removido dos favoritos.");
  }

  /* ========================================
     CARRINHO
  ======================================== */

  function atualizarContadorCarrinho() {
    const dados = lerDados(CHAVE_CARRINHO);
    const carrinho = Array.isArray(dados) ? dados : [];

    const total = carrinho.reduce((soma, item) => {
      return soma + Number(item.quantidade || 1);
    }, 0);

    if ($("cartCount")) {
      $("cartCount").textContent = total;
    }
  }

  function adicionarAoCarrinho(produto, tamanho = "") {
    const dados = lerDados(CHAVE_CARRINHO);
    const carrinho = Array.isArray(dados) ? dados : [];

    const existente = carrinho.find((item) => {
      return (
        String(item.id) === produto.id &&
        String(item.tamanho || "") === tamanho
      );
    });

    if (existente) {
      const quantidade = Number(existente.quantidade || 1);

      if (quantidade >= 99) {
        mostrarMensagem("Limite de 99 unidades atingido.");
        return;
      }

      existente.quantidade = quantidade + 1;
    } else {
      carrinho.push({
        id: produto.id,
        nome: produto.nome,
        preco: produto.preco,
        imagem: obterImagem(produto),
        tamanho,
        quantidade: 1
      });
    }

    try {
      salvarDados(CHAVE_CARRINHO, carrinho);

      atualizarContadorCarrinho();

      mostrarMensagem(
        "Produto adicionado ao carrinho com sucesso!"
      );
    } catch (erro) {
      console.error(erro);
      mostrarMensagem("Erro ao adicionar ao carrinho.");
    }
  }

  /* ========================================
     SELEÇÃO DE TAMANHO
  ======================================== */

  function abrirSelecaoTamanho(produto) {
    const modal = $("modalTamanho");
    const container = $("modalTamanhos");

    if (!modal || !container) {
      mostrarMensagem("Não foi possível abrir os tamanhos.");
      return;
    }

    produtoSelecionado = produto;
    tamanhoSelecionado = "";

    if ($("modalNome")) {
      $("modalNome").textContent = produto.nome;
    }

    container.replaceChildren();

    produto.tamanhos.forEach((tamanho) => {
      const botao = document.createElement("button");

      botao.type = "button";
      botao.className = "tamanho-opcao";
      botao.dataset.tamanho = tamanho;
      botao.textContent = tamanho;

      botao.setAttribute("aria-pressed", "false");

      container.appendChild(botao);
    });

    modal.showModal();
  }

  function selecionarProdutoCarrinho(produto) {
    if (produto.tamanhos.length > 0) {
      abrirSelecaoTamanho(produto);
    } else {
      adicionarAoCarrinho(produto, "Único");
    }
  }

  /* ========================================
     LIMPAR FILTROS
  ======================================== */

  function limparFiltros() {
    if ($("busca")) $("busca").value = "";
    if ($("filtroMarca")) $("filtroMarca").value = "";
    if ($("filtroCategoria")) $("filtroCategoria").value = "";
    if ($("ordenacao")) $("ordenacao").value = "recentes";

    renderizarFavoritos();
  }

  /* ========================================
     EVENTOS DOS CARDS
  ======================================== */

  $("favoritosGrid")?.addEventListener("click", (evento) => {
    const botao = evento.target.closest("[data-acao]");

    if (!botao) return;

    const produto = favoritos.find(
      (item) => item.id === botao.dataset.id
    );

    if (!produto) return;

    if (botao.dataset.acao === "remover") {
      removerFavorito(produto);
    }

    if (botao.dataset.acao === "carrinho") {
      selecionarProdutoCarrinho(produto);
    }
  });

  /* ========================================
     EVENTOS DO MODAL DE TAMANHO
  ======================================== */

  $("modalTamanhos")?.addEventListener("click", (evento) => {
    const botao = evento.target.closest("[data-tamanho]");

    if (!botao) return;

    tamanhoSelecionado = botao.dataset.tamanho;

    $("modalTamanhos")
      .querySelectorAll(".tamanho-opcao")
      .forEach((opcao) => {
        const ativo = opcao === botao;

        opcao.classList.toggle("selecionado", ativo);
        opcao.setAttribute("aria-pressed", String(ativo));
      });
  });

  $("confirmarCarrinho")?.addEventListener("click", () => {
    if (!produtoSelecionado) return;

    if (!tamanhoSelecionado) {
      mostrarMensagem("Selecione um tamanho.");
      return;
    }

    adicionarAoCarrinho(
      produtoSelecionado,
      tamanhoSelecionado
    );

    $("modalTamanho")?.close();
    produtoSelecionado = null;
    tamanhoSelecionado = "";
  });

  /* ========================================
     LIMPAR TODOS OS FAVORITOS
  ======================================== */

  $("limparFavoritos")?.addEventListener("click", () => {
    $("modalLimpar")?.showModal();
  });

  $("cancelarLimpar")?.addEventListener("click", () => {
    $("modalLimpar")?.close();
  });

  $("confirmarLimpar")?.addEventListener("click", () => {
    CHAVES_FAVORITOS.forEach((chave) => {
      localStorage.removeItem(chave);
    });

    $("modalLimpar")?.close();

    atualizarPagina();

    mostrarMensagem("Todos os favoritos foram removidos.");
  });

  /* ========================================
     EVENTOS DOS FILTROS
  ======================================== */

  $("busca")?.addEventListener("input", renderizarFavoritos);

  $("filtroMarca")?.addEventListener(
    "change",
    renderizarFavoritos
  );

  $("filtroCategoria")?.addEventListener(
    "change",
    renderizarFavoritos
  );

  $("ordenacao")?.addEventListener(
    "change",
    renderizarFavoritos
  );

  $("resetFiltros")?.addEventListener(
    "click",
    limparFiltros
  );

  $("vazioAcao")?.addEventListener("click", (evento) => {
    if (favoritos.length > 0) {
      evento.preventDefault();
      limparFiltros();
    }
  });

  /* ========================================
     MENU MOBILE
  ======================================== */

  $("menuToggle")?.addEventListener("click", () => {
    const menu = $("nav");

    if (!menu) return;

    const aberto = menu.classList.toggle("aberto");

    $("menuToggle").setAttribute(
      "aria-expanded",
      String(aberto)
    );
  });

  /* ========================================
     SINCRONIZAÇÃO ENTRE PÁGINAS
  ======================================== */

  window.addEventListener("pageshow", atualizarPagina);

  window.addEventListener("storage", atualizarPagina);

  /* ========================================
     INICIALIZAÇÃO
  ======================================== */

  atualizarPagina();
});
