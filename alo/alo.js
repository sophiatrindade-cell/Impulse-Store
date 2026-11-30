
/* ==========================================
   IMPULSE STORE — ALO YOGA
   ARQUIVO: alo.js
========================================== */

window.ALO_PRODUTOS = [
  {
    id: "alo-001",
    nome: "Legging Alo Yoga",
    departamento: "Feminino",
    categoria: "Roupas",
    preco: 549.90,
    foto: "alo-legging.jpg",
    tamanhos: ["PP", "P", "M", "G"],
    descricao: "Legging Alo Yoga confortável para treinos, yoga e uso diário."
  },
  {
    id: "alo-002",
    nome: "Top Alo Yoga",
    departamento: "Feminino",
    categoria: "Roupas",
    preco: 389.90,
    foto: "alo-top.jpg",
    tamanhos: ["PP", "P", "M", "G"],
    descricao: "Top esportivo Alo Yoga com conforto e estilo."
  },
  {
    id: "alo-003",
    nome: "Jaqueta Alo Yoga",
    departamento: "Feminino",
    categoria: "Roupas",
    preco: 799.90,
    foto: "alo-jaqueta.jpg",
    tamanhos: ["PP", "P", "M", "G"],
    descricao: "Jaqueta Alo Yoga para looks esportivos e casuais."
  },
  {
    id: "alo-004",
    nome: "Saia Alo Yoga",
    departamento: "Feminino",
    categoria: "Roupas",
    preco: 449.90,
    foto: "alo-saia.jpg",
    tamanhos: ["PP", "P", "M", "G"],
    descricao: "Saia esportiva Alo Yoga com visual moderno."
  },
  {
    id: "alo-005",
    nome: "Tênis Alo Yoga",
    departamento: "Masculino",
    categoria: "Calçados",
    preco: 999.90,
    foto: "alo-tenis.jpg",
    tamanhos: ["38", "39", "40", "41", "42", "43", "44"],
    descricao: "Tênis Alo Yoga com design contemporâneo e confortável."
  },
  {
    id: "alo-006",
    nome: "Camiseta Alo Yoga",
    departamento: "Masculino",
    categoria: "Roupas",
    preco: 329.90,
    foto: "alo-camiseta.jpg",
    tamanhos: ["P", "M", "G", "GG"],
    descricao: "Camiseta Alo Yoga para treinos e momentos casuais."
  },
  {
    id: "alo-007",
    nome: "Camiseta Raglan Alo Yoga",
    departamento: "Masculino",
    categoria: "Roupas",
    preco: 379.90,
    foto: "alo-camiseta-raglan.jpg",
    tamanhos: ["P", "M", "G", "GG"],
    descricao: "Camiseta Raglan Alo Yoga com modelagem confortável."
  },
  {
    id: "alo-008",
    nome: "Regata Alo Yoga",
    departamento: "Masculino",
    categoria: "Roupas",
    preco: 299.90,
    foto: "alo-regata.jpg",
    tamanhos: ["P", "M", "G", "GG"],
    descricao: "Regata Alo Yoga leve e ideal para atividades físicas."
  },
  {
    id: "alo-009",
    nome: "Camiseta Manga Longa Alo Yoga",
    departamento: "Masculino",
    categoria: "Roupas",
    preco: 429.90,
    foto: "alo-manga-longa.jpg",
    tamanhos: ["P", "M", "G", "GG"],
    descricao: "Camiseta de manga longa Alo Yoga com visual esportivo."
  },
  {
    id: "alo-010",
    nome: "Boné Alo Yoga",
    departamento: "Acessórios",
    categoria: "Acessórios",
    preco: 249.90,
    foto: "alo-bone.jpg",
    tamanhos: ["Único"],
    descricao: "Boné Alo Yoga para completar seu estilo."
  },
  {
    id: "alo-011",
    nome: "Bolsa Alo Yoga",
    departamento: "Acessórios",
    categoria: "Acessórios",
    preco: 499.90,
    foto: "alo-bolsa.jpg",
    tamanhos: ["Único"],
    descricao: "Bolsa Alo Yoga prática para a rotina e os treinos."
  },
  {
    id: "alo-012",
    nome: "Garrafa Alo Yoga",
    departamento: "Acessórios",
    categoria: "Acessórios",
    preco: 189.90,
    foto: "alo-garrafa.jpg",
    tamanhos: ["Único"],
    descricao: "Garrafa Alo Yoga para acompanhar sua hidratação."
  }
];

/* ==========================================
   CONFIGURAÇÕES GERAIS
========================================== */

window.ALO_CONFIG = {
  favoritos: "impulse_favoritos_alo",
  carrinho: "impulse_carrinho",
  pastaImagens: "../imagens/"
};

window.ALO_UTIL = {
  dinheiro(valor) {
    return Number(valor).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  },

  ler(chave) {
    try {
      const dados = JSON.parse(localStorage.getItem(chave) || "[]");
      return Array.isArray(dados) ? dados : [];
    } catch (erro) {
      console.error("Erro ao ler armazenamento:", erro);
      return [];
    }
  },

  salvar(chave, dados) {
    localStorage.setItem(chave, JSON.stringify(dados));
  },

  imagem(produto) {
    return window.ALO_CONFIG.pastaImagens + produto.foto;
  },

  normalizar(texto) {
    return String(texto || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  },

  favoritoAtivo(id) {
    return this.ler(window.ALO_CONFIG.favoritos).some(item =>
      String(typeof item === "object" ? item.id : item) === String(id)
    );
  },

  alternarFavorito(produto) {
    const chave = window.ALO_CONFIG.favoritos;
    const lista = this.ler(chave);

    const existe = lista.some(item =>
      String(typeof item === "object" ? item.id : item) === String(produto.id)
    );

    const novaLista = existe
      ? lista.filter(item =>
          String(typeof item === "object" ? item.id : item) !== String(produto.id)
        )
      : [...lista, { ...produto, marca: "Alo Yoga" }];

    this.salvar(chave, novaLista);

    return !existe;
  },

  quantidadeCarrinho() {
    return this.ler(window.ALO_CONFIG.carrinho)
      .reduce((total, item) => total + (Number(item.quantidade) || 1), 0);
  },

  atualizarCarrinho() {
    document.querySelectorAll("#cartCount").forEach(elemento => {
      elemento.textContent = this.quantidadeCarrinho();
    });
  },

  adicionarCarrinho(produto, tamanho, quantidade = 1) {
    if (!tamanho) {
      throw new Error("Selecione um tamanho.");
    }

    const chave = window.ALO_CONFIG.carrinho;
    const carrinho = this.ler(chave);

    const existente = carrinho.find(item =>
      String(item.id) === String(produto.id) &&
      String(item.tamanho) === String(tamanho)
    );

    if (existente) {
      existente.quantidade =
        (Number(existente.quantidade) || 1) + quantidade;
    } else {
      carrinho.push({
        ...produto,
        marca: "Alo Yoga",
        tamanho,
        quantidade
      });
    }

    this.salvar(chave, carrinho);
    this.atualizarCarrinho();
  },

  aviso(mensagem) {
    let toast = document.getElementById("toast");

    if (!toast) {
      toast = document.createElement("div");
      toast.id = "toast";
      toast.className = "toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }

    toast.textContent = mensagem;
    toast.classList.add("show");

    clearTimeout(window.ALO_TOAST_TIMER);

    window.ALO_TOAST_TIMER = setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }
};

/* ==========================================
   PÁGINA PRINCIPAL
========================================== */

document.addEventListener("DOMContentLoaded", () => {
  const util = window.ALO_UTIL;
  const produtos = window.ALO_PRODUTOS;

  util.atualizarCarrinho();

  const grid = document.getElementById("grid");
  const busca = document.getElementById("search");
  const departamento = document.getElementById("department");
  const categoria = document.getElementById("category");
  const ordenacao = document.getElementById("sort");
  const limpar = document.getElementById("reset");
  const contador = document.getElementById("count");
  const vazio = document.getElementById("empty");

  // Não inicializa a vitrine em outras páginas.
  if (!grid || !departamento) return;

  function criarCard(produto) {
    const card = document.createElement("article");
    card.className = "product";

    const ativo = util.favoritoAtivo(produto.id);

    card.innerHTML = `
      <div class="image">
        <img
          src="${util.imagem(produto)}"
          alt="${produto.nome}"
          loading="lazy"
        >

        <button
          type="button"
          class="heart ${ativo ? "on" : ""}"
          aria-label="Favoritar ${produto.nome}"
          aria-pressed="${ativo}"
        >
          ${ativo ? "♥" : "♡"}
        </button>
      </div>

      <div class="info">
        <span class="meta">${produto.departamento} / ${produto.categoria}</span>

        <h3>${produto.nome}</h3>

        <strong class="price">
          ${util.dinheiro(produto.preco)}
        </strong>

        <label>
          TAMANHO
          <select class="size-select">
            <option value="">Selecione</option>
            ${produto.tamanhos.map(tamanho =>
              `<option value="${tamanho}">${tamanho}</option>`
            ).join("")}
          </select>
        </label>

        <div class="buttons">
          <button type="button" class="buy">
            ADICIONAR AO CARRINHO
          </button>

          <a class="details" href="produto.html?id=${encodeURIComponent(produto.id)}">
            VER DETALHES
          </a>
        </div>
      </div>
    `;

    card.querySelector(".heart").addEventListener("click", () => {
      try {
        const favoritado = util.alternarFavorito(produto);
        renderizar();

        util.aviso(
          favoritado
            ? "Produto adicionado aos favoritos!"
            : "Produto removido dos favoritos."
        );
      } catch (erro) {
        util.aviso("Não foi possível atualizar os favoritos.");
      }
    });

    card.querySelector(".buy").addEventListener("click", () => {
      const tamanho = card.querySelector(".size-select").value;

      if (!tamanho) {
        util.aviso("Selecione um tamanho primeiro.");
        return;
      }

      try {
        util.adicionarCarrinho(produto, tamanho);
        util.aviso("Produto adicionado ao carrinho!");
      } catch (erro) {
        util.aviso("Não foi possível adicionar ao carrinho.");
      }
    });

    return card;
  }

  function renderizar() {
    const texto = util.normalizar(busca?.value);
    const dep = departamento?.value || "Todos";
    const cat = categoria?.value || "Todos";
    const ordem = ordenacao?.value || "padrao";

    let filtrados = produtos.filter(produto => {
      const correspondeBusca =
        util.normalizar(produto.nome).includes(texto) ||
        util.normalizar(produto.categoria).includes(texto);

      const correspondeDepartamento =
        dep === "Todos" || produto.departamento === dep;

      const correspondeCategoria =
        cat === "Todos" || produto.categoria === cat;

      return (
        correspondeBusca &&
        correspondeDepartamento &&
        correspondeCategoria
      );
    });

    if (ordem === "menor") {
      filtrados.sort((a, b) => a.preco - b.preco);
    } else if (ordem === "maior") {
      filtrados.sort((a, b) => b.preco - a.preco);
    } else if (ordem === "nome") {
      filtrados.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    }

    grid.replaceChildren(...filtrados.map(criarCard));

    if (contador) {
      contador.textContent =
        `${filtrados.length} produto${filtrados.length === 1 ? "" : "s"}`;
    }

    if (vazio) {
      vazio.hidden = filtrados.length > 0;
      vazio.style.display = filtrados.length ? "none" : "block";
    }
  }

  [busca, departamento, categoria, ordenacao].forEach(campo => {
    if (!campo) return;

    campo.addEventListener(
      campo.tagName === "INPUT" ? "input" : "change",
      renderizar
    );
  });

  limpar?.addEventListener("click", () => {
    if (busca) busca.value = "";
    if (departamento) departamento.value = "Todos";
    if (categoria) categoria.value = "Todos";
    if (ordenacao) ordenacao.value = "padrao";

    renderizar();
  });

  window.addEventListener("pageshow", () => {
    util.atualizarCarrinho();
    renderizar();
  });

  renderizar();
});
