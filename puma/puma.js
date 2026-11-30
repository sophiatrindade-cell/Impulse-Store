
/* ============================================
   IMPULSE STORE — PUMA
   Arquivo: puma/puma.js
   ============================================ */

const PASTA_IMAGENS = "../imagens/";
const CHAVE_CARRINHO = "impulse_carrinho";
const CHAVE_FAVORITOS = "impulse_favoritos_puma";

/* ============================================
   PRODUTOS
   ============================================ */

const produtos = [
  {
    id: "puma-001",
    nome: "Puma Palermo",
    departamento: "Feminino",
    categoria: "Calçados",
    preco: 499.90,
    etiqueta: "DESTAQUE",
    arquivo: "puma-parlermo",
    tamanhos: ["34", "35", "36", "37", "38", "39"]
  },
  {
    id: "puma-002",
    nome: "Puma Suede Classic",
    departamento: "Masculino",
    categoria: "Calçados",
    preco: 449.90,
    etiqueta: "CLÁSSICO",
    arquivo: "puma-suede",
    tamanhos: ["38", "39", "40", "41", "42", "43"]
  },
  {
    id: "puma-003",
    nome: "Puma Velocity Nitro",
    departamento: "Masculino",
    categoria: "Calçados",
    preco: 799.90,
    etiqueta: "CORRIDA",
    arquivo: "puma-velocity",
    tamanhos: ["38", "39", "40", "41", "42", "43"]
  },
  {
    id: "puma-004",
    nome: "Camiseta Puma Essentials",
    departamento: "Feminino",
    categoria: "Roupas",
    preco: 149.90,
    etiqueta: "ESSENCIAL",
    arquivo: "puma-essential",
    tamanhos: ["PP", "P", "M", "G", "GG"]
  },
  {
    id: "puma-005",
    nome: "Camiseta Puma Training",
    departamento: "Masculino",
    categoria: "Roupas",
    preco: 159.90,
    etiqueta: "TREINO",
    arquivo: "puma-training",
    tamanhos: ["P", "M", "G", "GG"]
  },
  {
    id: "puma-006",
    nome: "Legging Puma Performance",
    departamento: "Feminino",
    categoria: "Roupas",
    preco: 229.90,
    etiqueta: "PERFORMANCE",
    arquivo: "puma-legging",
    tamanhos: ["PP", "P", "M", "G"]
  },
  {
    id: "puma-007",
    nome: "Tênis Puma Infantil",
    departamento: "Infantil",
    categoria: "Calçados",
    preco: 279.90,
    etiqueta: "KIDS",
    arquivo: "puma-tenisinfantil",
    tamanhos: ["26", "27", "28", "29", "30", "31", "32"]
  },
  {
    id: "puma-008",
    nome: "Conjunto Puma Infantil",
    departamento: "Infantil",
    categoria: "Roupas",
    preco: 189.90,
    etiqueta: "KIDS",
    arquivo: "puma-conjunto",
    tamanhos: ["4", "6", "8", "10", "12"]
  },
  {
    id: "puma-009",
    nome: "Mochila Puma Phase",
    departamento: "Masculino",
    categoria: "Acessórios",
    preco: 179.90,
    etiqueta: "ACESSÓRIO",
    arquivo: "puma-mochila",
    tamanhos: []
  },
  {
    id: "puma-010",
    nome: "Boné Puma Essentials",
    departamento: "Feminino",
    categoria: "Acessórios",
    preco: 119.90,
    etiqueta: "ACESSÓRIO",
    arquivo: "puma-bone",
    tamanhos: []
  },
  {
    id: "puma-011",
    nome: "Short Puma Training",
    departamento: "Masculino",
    categoria: "Roupas",
    preco: 169.90,
    etiqueta: "TREINO",
    arquivo: "puma-short",
    tamanhos: ["P", "M", "G", "GG"]
  },
  {
    id: "puma-012",
    nome: "Bolsa Puma",
    departamento: "Feminino",
    categoria: "Acessórios",
    preco: 139.90,
    etiqueta: "ACESSÓRIO",
    arquivo: "puma-bolsa",
    tamanhos: []
  }
];

/* ============================================
   ELEMENTOS
   ============================================ */

const grid = document.getElementById("gridProdutos");

const filtroDepartamento =
  document.getElementById("filtroDepartamento");

const filtroCategoria =
  document.getElementById("filtroCategoria");

const filtroPreco =
  document.getElementById("filtroPreco");

const ordenacao =
  document.getElementById("ordenacao");

const busca =
  document.getElementById("buscaProdutos");

const totalProdutos =
  document.getElementById("totalProdutos");

const semResultados =
  document.getElementById("semResultados");

const contadorCarrinho =
  document.getElementById("contadorCarrinho");

const aviso =
  document.getElementById("aviso");

let avisoTimeout;

const EXTENSOES = [
  "avif",
  "jpg",
  "jpeg",
  "png",
  "webp"
];

const imagensResolvidas = new Map();

/* ============================================
   FUNÇÕES AUXILIARES
   ============================================ */

function lerArray(chave) {
  try {
    const dados = JSON.parse(
      localStorage.getItem(chave) || "[]"
    );

    return Array.isArray(dados) ? dados : [];
  } catch (erro) {
    console.warn("Erro ao ler:", chave, erro);
    return [];
  }
}

function formatarPreco(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function normalizar(texto) {
  return String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function mostrarAviso(mensagem) {
  if (!aviso) return;

  aviso.textContent = mensagem;
  aviso.classList.add("visivel");

  clearTimeout(avisoTimeout);

  avisoTimeout = setTimeout(() => {
    aviso.classList.remove("visivel");
  }, 3000);
}

function atualizarIcones() {
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}

/* ============================================
   LOCALIZAR IMAGENS AUTOMATICAMENTE
   ============================================ */

function testarImagem(caminho) {
  return new Promise(resolve => {
    const imagem = new Image();

    imagem.onload = () => resolve(caminho);
    imagem.onerror = () => resolve(null);

    imagem.src = caminho;
  });
}

async function localizarImagem(nomeBase) {
  if (!nomeBase) return null;

  if (imagensResolvidas.has(nomeBase)) {
    return imagensResolvidas.get(nomeBase);
  }

  const alternativas = [nomeBase];

  if (nomeBase === "puma-suede") {
    alternativas.push(
      "puma-suede-classic",
      "puma-suedeclassic",
      "puma_suede"
    );
  }

  if (nomeBase === "puma-parlermo") {
    alternativas.push("puma-palermo");
  }

  for (const nome of alternativas) {
    for (const extensao of EXTENSOES) {
      const caminho =
        `${PASTA_IMAGENS}${nome}.${extensao}`;

      const encontrado = await testarImagem(caminho);

      if (encontrado) {
        imagensResolvidas.set(nomeBase, encontrado);
        return encontrado;
      }
    }
  }

  console.warn(
    "Nenhuma imagem encontrada para:",
    nomeBase
  );

  return null;
}

/* ============================================
   BANNERS
   ============================================ */

async function carregarBanners() {
  const banners = document.querySelectorAll(
    ".espaco-foto[data-foto]"
  );

  for (const elemento of banners) {
    const nomeArquivo = elemento.dataset.foto;

    const nomeBase = nomeArquivo.replace(
      /\.(avif|jpg|jpeg|png|webp)$/i,
      ""
    );

    const caminho = await localizarImagem(nomeBase);

    if (caminho) {
      elemento.style.backgroundImage =
        `url("${caminho}")`;

      elemento.classList.add("com-foto");
    } else {
      elemento.classList.remove("com-foto");
    }
  }
}

/* ============================================
   FAVORITOS
   ============================================ */

function favoritosSalvos() {
  return lerArray(CHAVE_FAVORITOS).map(item =>
    typeof item === "object" && item !== null
      ? String(item.id)
      : String(item)
  );
}

async function alternarFavorito(id) {
  const produto = produtos.find(
    item => String(item.id) === String(id)
  );

  if (!produto) return;

  const salvos = lerArray(CHAVE_FAVORITOS);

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
        foto: (await localizarImagem(produto.arquivo)) || ""
      }];

  try {
    localStorage.setItem(
      CHAVE_FAVORITOS,
      JSON.stringify(novaLista)
    );

    mostrarAviso(
      jaExiste
        ? "Removido dos favoritos."
        : "Adicionado aos favoritos!"
    );

    renderizarProdutos();

  } catch (erro) {
    console.error(erro);
    mostrarAviso(
      "Não foi possível atualizar os favoritos."
    );
  }
}

/* ============================================
   RENDERIZAR PRODUTOS
   ============================================ */

function renderizarProdutos() {
  if (!grid) return;

  const departamento = filtroDepartamento?.value || "Todos";
  const categoria = filtroCategoria?.value || "Todas";
  const precoMaximo = Number(filtroPreco?.value) || 0;
  const termo = normalizar(busca?.value.trim() || "");
  const ordem = ordenacao?.value || "padrao";

  let lista = produtos.filter(produto => {
    const departamentoValido =
      departamento === "Todos" ||
      produto.departamento === departamento;

    const categoriaValida =
      categoria === "Todas" ||
      produto.categoria === categoria;

    const precoValido =
      precoMaximo === 0 ||
      produto.preco <= precoMaximo;

    const buscaValida = normalizar(
      `${produto.nome} ${produto.departamento} ${produto.categoria}`
    ).includes(termo);

    return (
      departamentoValido &&
      categoriaValida &&
      precoValido &&
      buscaValida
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

  if (totalProdutos) {
    totalProdutos.textContent =
      `${lista.length} produto${lista.length !== 1 ? "s" : ""}`;
  }

  if (semResultados) {
    semResultados.hidden = lista.length > 0;
  }

  const favoritos = favoritosSalvos();

  grid.innerHTML = lista.map(produto => {
    const favorito = favoritos.includes(produto.id);

    const linkDetalhes =
      `produto.html?id=${encodeURIComponent(produto.id)}`;

    const seletorTamanho = produto.tamanhos.length
      ? `
        <label>
          Escolha o tamanho
          <select class="tamanho-produto">
            <option value="">Selecione</option>
            ${produto.tamanhos.map(tamanho => `
              <option value="${tamanho}">
                ${tamanho}
              </option>
            `).join("")}
          </select>
        </label>
      `
      : "";

    return `
      <article class="produto-card" data-id="${produto.id}">

        <div class="produto-imagem">

          <span class="produto-etiqueta">
            ${produto.etiqueta}
          </span>

          <button
            class="favorito ${favorito ? "ativo" : ""}"
            type="button"
            data-acao="favorito"
            aria-label="${
              favorito
                ? "Remover dos favoritos"
                : "Adicionar aos favoritos"
            }"
          >
            <i data-lucide="heart"></i>
          </button>

          <div class="produto-sem-foto">
            <div>
              <i data-lucide="image"></i>
              <span>CARREGANDO FOTO...</span>
            </div>
          </div>

        </div>

        <div class="produto-info">

          <span class="produto-departamento">
            PUMA / ${produto.departamento.toUpperCase()}
          </span>

          <h3>${produto.nome}</h3>

          <strong class="produto-preco">
            ${formatarPreco(produto.preco)}
          </strong>

          ${seletorTamanho}

          <button
            class="botao-carrinho"
            type="button"
            data-acao="carrinho"
          >
            <i data-lucide="shopping-bag"></i>
            ADICIONAR AO CARRINHO
          </button>

          <a
            href="${linkDetalhes}"
            class="botao-ver-detalhes"
            aria-label="Ver detalhes de ${produto.nome}"
            style="
              display: flex;
              align-items: center;
              justify-content: center;
              width: 100%;
              min-height: 52px;
              margin-top: 12px;
              padding: 14px;
              background: transparent;
              color: #ff5a00;
              border: 2px solid #ff5a00;
              border-radius: 5px;
              text-decoration: none;
              font-size: 13px;
              font-weight: 900;
              letter-spacing: .5px;
              box-sizing: border-box;
              transition: background .2s, color .2s;
            "
            onmouseenter="
              this.style.background='#ff5a00';
              this.style.color='#080808';
            "
            onmouseleave="
              this.style.background='transparent';
              this.style.color='#ff5a00';
            "
          >
            VER DETALHES ↗
          </a>

        </div>

      </article>
    `;
  }).join("");

  carregarImagensProdutos(lista);
  atualizarIcones();
}

/* ============================================
   CARREGAMENTO DAS FOTOS
   ============================================ */

async function carregarImagensProdutos(lista) {
  for (const produto of lista) {
    const card = Array.from(
      grid.querySelectorAll(".produto-card")
    ).find(
      elemento => elemento.dataset.id === produto.id
    );

    if (!card) continue;

    const caminho = await localizarImagem(produto.arquivo);

    if (!card.isConnected) continue;

    const areaImagem = card.querySelector(
      ".produto-imagem"
    );

    const placeholder = areaImagem.querySelector(
      ".produto-sem-foto"
    );

    if (caminho) {
      const imagem = document.createElement("img");

      imagem.src = caminho;
      imagem.alt = produto.nome;
      imagem.loading = "lazy";

      imagem.onerror = () => {
        imagem.remove();

        if (placeholder) {
          placeholder.style.display = "grid";

          const texto = placeholder.querySelector("span");

          if (texto) {
            texto.textContent = "FOTO NÃO ENCONTRADA";
          }
        }
      };

      if (placeholder) {
        placeholder.style.display = "none";
      }

      areaImagem.appendChild(imagem);
    } else if (placeholder) {
      const texto = placeholder.querySelector("span");

      if (texto) {
        texto.textContent = "FOTO NÃO ENCONTRADA";
      }
    }
  }
}

/* ============================================
   CARRINHO
   ============================================ */

function atualizarContador() {
  const carrinho = lerArray(CHAVE_CARRINHO);

  const quantidade = carrinho.reduce(
    (total, item) =>
      total + (Number(item.quantidade) || 0),
    0
  );

  if (contadorCarrinho) {
    contadorCarrinho.textContent = quantidade;
  }
}

async function adicionarAoCarrinho(id, card) {
  const produto = produtos.find(
    item => item.id === id
  );

  if (!produto) return;

  const seletor = card.querySelector(
    ".tamanho-produto"
  );

  const tamanho = seletor ? seletor.value : "Único";

  if (seletor && !tamanho) {
    mostrarAviso(
      "Selecione um tamanho antes de adicionar."
    );

    seletor.focus();
    return;
  }

  const carrinho = lerArray(CHAVE_CARRINHO);

  const existente = carrinho.find(item =>
    item.id === produto.id &&
    (item.tamanho || "Único") === tamanho
  );

  if (existente) {
    const atual = Number(existente.quantidade) || 0;

    if (atual >= 99) {
      mostrarAviso("Limite de 99 unidades por tamanho.");
      return;
    }

    existente.quantidade = atual + 1;
  } else {
    const imagem = await localizarImagem(
      produto.arquivo
    );

    carrinho.push({
      id: produto.id,
      nome: produto.nome,
      preco: produto.preco,
      imagem: imagem || "",
      quantidade: 1,
      tamanho: tamanho
    });
  }

  try {
    localStorage.setItem(
      CHAVE_CARRINHO,
      JSON.stringify(carrinho)
    );

    atualizarContador();

    mostrarAviso(
      `${produto.nome} adicionado ao carrinho!`
    );
  } catch (erro) {
    console.error(erro);
    mostrarAviso("Não foi possível salvar o carrinho.");
  }
}

/* ============================================
   EVENTOS DOS CARDS
   ============================================ */

if (grid) {
  grid.addEventListener("click", event => {
    const botao = event.target.closest(
      "button[data-acao]"
    );

    if (!botao) return;

    const card = botao.closest(".produto-card");

    if (!card) return;

    const id = card.dataset.id;

    if (botao.dataset.acao === "favorito") {
      alternarFavorito(id);
    }

    if (botao.dataset.acao === "carrinho") {
      adicionarAoCarrinho(id, card);
    }
  });
}

/* ============================================
   FILTROS
   ============================================ */

[
  filtroDepartamento,
  filtroCategoria,
  filtroPreco,
  ordenacao
].forEach(campo => {
  if (campo) {
    campo.addEventListener(
      "change",
      renderizarProdutos
    );
  }
});

if (busca) {
  busca.addEventListener(
    "input",
    renderizarProdutos
  );
}

const limparFiltros = document.getElementById(
  "limparFiltros"
);

if (limparFiltros) {
  limparFiltros.addEventListener("click", () => {
    if (filtroDepartamento) {
      filtroDepartamento.value = "Todos";
    }

    if (filtroCategoria) {
      filtroCategoria.value = "Todas";
    }

    if (filtroPreco) {
      filtroPreco.value = "0";
    }

    if (ordenacao) {
      ordenacao.value = "padrao";
    }

    if (busca) {
      busca.value = "";
    }

    renderizarProdutos();
  });
}

/* ============================================
   ATALHOS DOS DEPARTAMENTOS
   ============================================ */

document.querySelectorAll(
  "[data-filtro-departamento]"
).forEach(link => {
  link.addEventListener("click", () => {
    if (!filtroDepartamento) return;

    filtroDepartamento.value =
      link.dataset.filtroDepartamento;

    if (filtroCategoria) {
      filtroCategoria.value = "Todas";
    }

    if (filtroPreco) {
      filtroPreco.value = "0";
    }

    if (ordenacao) {
      ordenacao.value = "padrao";
    }

    if (busca) {
      busca.value = "";
    }

    renderizarProdutos();
  });
});

/* ============================================
   ATALHOS DAS CATEGORIAS
   ============================================ */

document.querySelectorAll(
  "[data-filtro-categoria]"
).forEach(link => {
  link.addEventListener("click", () => {
    if (!filtroCategoria) return;

    filtroCategoria.value =
      link.dataset.filtroCategoria;

    if (filtroDepartamento) {
      filtroDepartamento.value = "Todos";
    }

    if (filtroPreco) {
      filtroPreco.value = "0";
    }

    if (ordenacao) {
      ordenacao.value = "padrao";
    }

    if (busca) {
      busca.value = "";
    }

    renderizarProdutos();
  });
});

/* ============================================
   MENU MOBILE
   ============================================ */

const botaoMenu = document.getElementById(
  "botaoMenu"
);

const navegacao = document.getElementById(
  "navegacao"
);

if (botaoMenu && navegacao) {
  botaoMenu.addEventListener("click", () => {
    const aberto = navegacao.classList.toggle(
      "ativo"
    );

    botaoMenu.setAttribute(
      "aria-expanded",
      String(aberto)
    );
  });

  navegacao.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navegacao.classList.remove("ativo");

      botaoMenu.setAttribute(
        "aria-expanded",
        "false"
      );
    });
  });
}

/* ============================================
   INICIALIZAÇÃO
   ============================================ */

carregarBanners();
renderizarProdutos();
atualizarContador();
atualizarIcones();

window.addEventListener(
  "pageshow",
  atualizarContador
);

window.addEventListener("storage", event => {
  if (event.key === CHAVE_CARRINHO) {
    atualizarContador();
  }

  if (event.key === CHAVE_FAVORITOS) {
    renderizarProdutos();
  }
});
