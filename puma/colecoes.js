
/* ==========================================
   IMPULSE STORE — PUMA
   COLEÇÕES + CATÁLOGO COMPARTILHADO
========================================== */

(() => {
  "use strict";

  const CARRINHO = "impulse_carrinho";
  const FAVORITOS = "impulse_favoritos_puma";

  const $ = id => document.getElementById(id);

  /* ==========================================
     CATÁLOGO COMPLETO DA PUMA
  ========================================== */

  const TODOS = [
    // FEMININO
    {
      id: "puma-001",
      nome: "Puma Palermo",
      departamento: "Feminino",
      categoria: "Calçados",
      preco: 499.90,
      arquivo: "puma-parlermo",
      tamanhos: ["34", "35", "36", "37", "38", "39"],
      descricao: "Tênis casual de inspiração retrô para compor looks urbanos."
    },
    {
      id: "puma-004",
      nome: "Camiseta Puma Essentials",
      departamento: "Feminino",
      categoria: "Roupas",
      preco: 149.90,
      arquivo: "puma-essential",
      tamanhos: ["PP", "P", "M", "G", "GG"],
      descricao: "Camiseta versátil para a rotina e momentos de lazer."
    },
    {
      id: "puma-006",
      nome: "Legging Puma Performance",
      departamento: "Feminino",
      categoria: "Roupas",
      preco: 229.90,
      arquivo: "puma-legging",
      tamanhos: ["PP", "P", "M", "G"],
      descricao: "Legging esportiva para treinos e atividades do dia a dia."
    },
    {
      id: "puma-010",
      nome: "Boné Puma Essentials",
      departamento: "Feminino",
      categoria: "Acessórios",
      preco: 119.90,
      arquivo: "puma-bone",
      tamanhos: [],
      descricao: "Boné casual para complementar o visual."
    },
    {
      id: "puma-012",
      nome: "Bolsa Puma",
      departamento: "Feminino",
      categoria: "Acessórios",
      preco: 139.90,
      arquivo: "puma-bolsa",
      tamanhos: [],
      descricao: "Bolsa prática para levar seus itens essenciais."
    },

    // MASCULINO
    {
      id: "puma-002",
      nome: "Puma Suede Classic",
      departamento: "Masculino",
      categoria: "Calçados",
      preco: 449.90,
      arquivo: "puma-suede",
      tamanhos: ["38", "39", "40", "41", "42", "43"],
      descricao: "Tênis clássico de visual atemporal."
    },
    {
      id: "puma-003",
      nome: "Puma Velocity Nitro",
      departamento: "Masculino",
      categoria: "Calçados",
      preco: 799.90,
      arquivo: "puma-velocity",
      tamanhos: ["38", "39", "40", "41", "42", "43"],
      descricao: "Tênis para corrida e treinos de alta intensidade."
    },
    {
      id: "puma-005",
      nome: "Camiseta Puma Training",
      departamento: "Masculino",
      categoria: "Roupas",
      preco: 159.90,
      arquivo: "puma-training",
      tamanhos: ["P", "M", "G", "GG"],
      descricao: "Camiseta de treino leve e confortável."
    },
    {
      id: "puma-009",
      nome: "Mochila Puma Phase",
      departamento: "Masculino",
      categoria: "Acessórios",
      preco: 179.90,
      arquivo: "puma-mochila",
      tamanhos: [],
      descricao: "Mochila para estudos, trabalho e academia."
    },
    {
      id: "puma-011",
      nome: "Short Puma Training",
      departamento: "Masculino",
      categoria: "Roupas",
      preco: 169.90,
      arquivo: "puma-short",
      tamanhos: ["P", "M", "G", "GG"],
      descricao: "Short esportivo para treinos e lazer."
    },

    // INFANTIL
    {
      id: "puma-007",
      nome: "Tênis Puma Infantil",
      departamento: "Infantil",
      categoria: "Calçados",
      preco: 279.90,
      arquivo: "puma-tenisinfantil",
      tamanhos: ["26", "27", "28", "29", "30", "31", "32"],
      descricao: "Tênis infantil para acompanhar as brincadeiras."
    },
    {
      id: "puma-008",
      nome: "Conjunto Puma Infantil",
      departamento: "Infantil",
      categoria: "Roupas",
      preco: 189.90,
      arquivo: "puma-conjunto",
      tamanhos: ["4", "6", "8", "10", "12"],
      descricao: "Conjunto confortável para o dia a dia."
    }
  ];

  /* ==========================================
     DISPONIBILIZAR CATÁLOGO
  ========================================== */

  window.PUMA_PRODUTOS = TODOS;

  const cacheImagens = new Map();

  function testarImagem(caminho) {
    return new Promise(resolve => {
      const imagem = new Image();

      imagem.onload = () => resolve(true);
      imagem.onerror = () => resolve(false);
      imagem.src = caminho;
    });
  }

  async function encontrarImagem(arquivo) {
    if (cacheImagens.has(arquivo)) {
      return cacheImagens.get(arquivo);
    }

    const alternativas = {
      "puma-parlermo": [
        "puma-parlermo",
        "puma-palermo"
      ],
      "puma-suede": [
        "puma-suede",
        "puma-suede-classic",
        "puma-suedeclassic"
      ]
    };

    const nomes = alternativas[arquivo] || [arquivo];
    const extensoes = [
      "avif",
      "webp",
      "png",
      "jpg",
      "jpeg"
    ];

    for (const nome of nomes) {
      for (const extensao of extensoes) {
        const caminho =
          `../imagens/${nome}.${extensao}`;

        if (await testarImagem(caminho)) {
          cacheImagens.set(arquivo, caminho);
          return caminho;
        }
      }
    }

    cacheImagens.set(arquivo, null);
    return null;
  }

  window.PUMA_IMAGENS = {
    encontrar: encontrarImagem
  };

  /* ==========================================
     IDENTIFICAR PÁGINA
  ========================================== */

  if (!$("grid")) return;

  const departamento =
    document.body.dataset.departamento;

  const PRODUTOS = TODOS.filter(
    produto => produto.departamento === departamento
  );

  /* ==========================================
     FUNÇÕES AUXILIARES
  ========================================== */

  const dinheiro = valor =>
    Number(valor).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });

  const normalizar = texto =>
    String(texto)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  function ler(chave) {
    try {
      const dados = JSON.parse(
        localStorage.getItem(chave) || "[]"
      );

      return Array.isArray(dados) ? dados : [];
    } catch {
      return [];
    }
  }

  let tempoAviso;

  function avisar(mensagem) {
    const toast = $("toast");

    if (!toast) {
      console.log(mensagem);
      return;
    }

    toast.textContent = mensagem;
    toast.classList.add("show");

    clearTimeout(tempoAviso);

    tempoAviso = setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }

  /* ==========================================
     CARRINHO
  ========================================== */

  function atualizarCarrinho() {
    const contador = $("cartCount");

    if (!contador) return;

    contador.textContent = ler(CARRINHO).reduce(
      (soma, item) =>
        soma + (Number(item.quantidade) || 0),
      0
    );
  }

  /* ==========================================
     FAVORITOS
  ========================================== */

  function favoritos() {
    return ler(FAVORITOS).map(item =>
      typeof item === "object" && item !== null
        ? String(item.id)
        : String(item)
    );
  }

  async function alternarFavorito(id) {
    const produto = TODOS.find(
      item => String(item.id) === String(id)
    );

    if (!produto) return;

    const salvos = ler(FAVORITOS);

    const jaExiste = salvos.some(item =>
      String(
        typeof item === "object" ? item.id : item
      ) === String(id)
    );

    const novaLista = jaExiste
      ? salvos.filter(item =>
          String(
            typeof item === "object" ? item.id : item
          ) !== String(id)
        )
      : [...salvos, {
          ...produto,
          marca: "Puma",
          foto: (await encontrarImagem(produto.arquivo)) || ""
        }];

    try {
      localStorage.setItem(
        FAVORITOS,
        JSON.stringify(novaLista)
      );

      avisar(
        jaExiste
          ? "Removido dos favoritos."
          : "Adicionado aos favoritos!"
      );

      renderizar();

    } catch (erro) {
      console.error(erro);
      avisar(
        "Não foi possível atualizar os favoritos."
      );
    }
  }

  /* ==========================================
     CARREGAMENTO DE IMAGENS
  ========================================== */

  async function carregarImagem(container, produto) {
    const caminho = await encontrarImagem(
      produto.arquivo
    );

    if (!container.isConnected) return;

    const fallback = container.querySelector(
      ".fallback"
    );

    if (!caminho) {
      if (fallback) {
        fallback.textContent = "FOTO NÃO ENCONTRADA";
      }
      return;
    }

    const imagem = document.createElement("img");

    imagem.src = caminho;
    imagem.alt = produto.nome;
    imagem.loading = "lazy";

    imagem.addEventListener("error", () => {
      imagem.remove();

      if (fallback) {
        fallback.textContent = "FOTO NÃO ENCONTRADA";
      }
    });

    container.appendChild(imagem);

    if (fallback) {
      fallback.remove();
    }
  }

  /* ==========================================
     CRIAR CARDS DOS PRODUTOS
  ========================================== */

  function criarCard(produto) {
    const card = document.createElement("article");

    card.className = "product";
    card.dataset.id = produto.id;

    const areaImagem = document.createElement("div");
    areaImagem.className = "image";

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent =
      `PUMA / ${produto.categoria.toUpperCase()}`;

    const favorito = document.createElement("button");

    favorito.type = "button";
    favorito.className = "heart";
    favorito.dataset.action = "fav";

    favorito.setAttribute(
      "aria-label",
      `Favoritar ${produto.nome}`
    );

    const marcado = favoritos().includes(
      produto.id
    );

    favorito.classList.toggle("on", marcado);
    favorito.textContent = marcado ? "♥" : "♡";

    const fallback = document.createElement("span");

    fallback.className = "fallback";
    fallback.textContent = "CARREGANDO IMAGEM...";

    areaImagem.append(tag, favorito, fallback);

    const info = document.createElement("div");
    info.className = "info";

    const meta = document.createElement("span");
    meta.className = "meta";
    meta.textContent =
      produto.departamento.toUpperCase();

    const nome = document.createElement("h3");
    nome.textContent = produto.nome;

    const preco = document.createElement("strong");
    preco.className = "price";
    preco.textContent = dinheiro(produto.preco);

    /* ==========================================
       TAMANHOS
    ========================================== */

    const areaTamanhos = document.createElement(
      "div"
    );

    if (produto.tamanhos.length) {
      const label = document.createElement("label");

      label.className = "size-label";
      label.htmlFor = `size-${produto.id}`;
      label.textContent = "TAMANHO";

      const select = document.createElement("select");

      select.id = `size-${produto.id}`;
      select.className = "size-select";

      const inicial = document.createElement("option");

      inicial.value = "";
      inicial.textContent = "Selecione o tamanho";

      select.appendChild(inicial);

      produto.tamanhos.forEach(tamanho => {
        const option = document.createElement("option");

        option.value = tamanho;
        option.textContent = tamanho;

        select.appendChild(option);
      });

      areaTamanhos.append(label, select);
    } else {
      const unico = document.createElement("span");

      unico.className = "size-label";
      unico.textContent = "TAMANHO ÚNICO";

      areaTamanhos.appendChild(unico);
    }

    /* ==========================================
       BOTÕES
    ========================================== */

    const botoes = document.createElement("div");
    botoes.className = "buttons";

    const comprar = document.createElement("button");

    comprar.type = "button";
    comprar.className = "buy";
    comprar.dataset.action = "buy";
    comprar.textContent = "ADICIONAR AO CARRINHO";

    const detalhes = document.createElement("a");

    detalhes.className = "details";
    detalhes.href =
      `produto.html?id=${encodeURIComponent(produto.id)}`;

    detalhes.textContent = "VER DETALHES";

    botoes.append(comprar, detalhes);

    info.append(
      meta,
      nome,
      preco,
      areaTamanhos,
      botoes
    );

    card.append(areaImagem, info);

    carregarImagem(areaImagem, produto);

    return card;
  }

  /* ==========================================
     RENDERIZAR PRODUTOS
  ========================================== */

  function renderizar() {
    const busca = normalizar(
      $("search")?.value.trim() || ""
    );

    const categoria =
      $("category")?.value || "Todos";

    const ordem =
      $("sort")?.value || "padrao";

    const maximo =
      Number($("maxPrice")?.value) || Infinity;

    const lista = PRODUTOS.filter(produto =>
      (
        categoria === "Todos" ||
        produto.categoria === categoria
      ) &&
      produto.preco <= maximo &&
      normalizar(
        produto.nome + " " + produto.categoria
      ).includes(busca)
    );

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

    $("grid").replaceChildren(
      ...lista.map(criarCard)
    );

    if ($("count")) {
      $("count").textContent =
        `${lista.length} produto${lista.length === 1 ? "" : "s"}`;
    }

    if ($("empty")) {
      $("empty").style.display =
        lista.length ? "none" : "block";
    }
  }

  /* ==========================================
     ADICIONAR AO CARRINHO
  ========================================== */

  async function adicionar(produto, tamanho) {
    if (produto.tamanhos.length && !tamanho) {
      avisar("Selecione um tamanho primeiro.");
      return;
    }

    const tamanhoFinal = tamanho || "Único";

    const carrinho = ler(CARRINHO);

    const existente = carrinho.find(item =>
      item.id === produto.id &&
      item.tamanho === tamanhoFinal
    );

    if (existente) {
      const atual =
        Number(existente.quantidade) || 0;

      if (atual >= 99) {
        avisar(
          "Limite de 99 unidades por tamanho."
        );
        return;
      }

      existente.quantidade = atual + 1;

    } else {
      carrinho.push({
        id: produto.id,
        nome: produto.nome,
        preco: produto.preco,
        imagem:
          await encontrarImagem(produto.arquivo) || "",
        quantidade: 1,
        tamanho: tamanhoFinal
      });
    }

    try {
      localStorage.setItem(
        CARRINHO,
        JSON.stringify(carrinho)
      );

      atualizarCarrinho();

      avisar(
        `${produto.nome} adicionado ao carrinho!`
      );

    } catch {
      avisar(
        "Não foi possível salvar o carrinho."
      );
    }
  }

  /* ==========================================
     EVENTOS DOS PRODUTOS
  ========================================== */

  $("grid").addEventListener(
    "click",
    async evento => {
      const botao = evento.target.closest(
        "button[data-action]"
      );

      if (!botao) return;

      const card = botao.closest("[data-id]");

      const produto = PRODUTOS.find(
        item => item.id === card?.dataset.id
      );

      if (!produto) return;

      if (botao.dataset.action === "fav") {
        alternarFavorito(produto.id);
      }

      if (botao.dataset.action === "buy") {
        const select = card.querySelector(
          ".size-select"
        );

        await adicionar(
          produto,
          select?.value || ""
        );
      }
    }
  );

  /* ==========================================
     FILTROS
  ========================================== */

  ["category", "sort", "maxPrice"].forEach(id => {
    $(id)?.addEventListener(
      "change",
      renderizar
    );
  });

  $("search")?.addEventListener(
    "input",
    renderizar
  );

  $("reset")?.addEventListener("click", () => {
    if ($("search")) {
      $("search").value = "";
    }

    if ($("category")) {
      $("category").value = "Todos";
    }

    if ($("sort")) {
      $("sort").value = "padrao";
    }

    if ($("maxPrice")) {
      $("maxPrice").value = "";
    }

    renderizar();
  });

  /* ==========================================
     ATUALIZAÇÕES
  ========================================== */

  window.addEventListener(
    "pageshow",
    atualizarCarrinho
  );

  window.addEventListener("storage", evento => {
    if (evento.key === CARRINHO) {
      atualizarCarrinho();
    }

    if (evento.key === FAVORITOS) {
      renderizar();
    }
  });

  /* ==========================================
     INICIALIZAÇÃO
  ========================================== */

  atualizarCarrinho();
  renderizar();

})();
