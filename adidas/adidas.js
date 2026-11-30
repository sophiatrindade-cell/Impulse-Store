
/* ==========================================
   IMPULSE STORE — ADIDAS
   CATÁLOGO E FUNCIONALIDADES
========================================== */

window.ADIDAS_PRODUTOS = [
  {
    id: "adidas-001",
    nome: "Adidas Samba OG",
    departamento: "Feminino",
    categoria: "Calçados",
    preco: 699.90,
    foto: "adidas-samba.jpg",
    tamanhos: ["34", "35", "36", "37", "38", "39"],
    descricao: "Tênis clássico Adidas Samba OG com estilo urbano e versátil."
  },
  {
    id: "adidas-002",
    nome: "Adidas Gazelle",
    departamento: "Feminino",
    categoria: "Calçados",
    preco: 649.90,
    foto: "adidas-gazelle.jpg",
    tamanhos: ["34", "35", "36", "37", "38", "39"],
    descricao: "Tênis Adidas Gazelle para compor looks casuais."
  },
  {
    id: "adidas-003",
    nome: "Legging Adidas Essentials",
    departamento: "Feminino",
    categoria: "Roupas",
    preco: 229.90,
    foto: "adidas-legging.jpg",
    tamanhos: ["PP", "P", "M", "G"],
    descricao: "Legging confortável para treinos e atividades diárias."
  },
  {
    id: "adidas-004",
    nome: "Top Adidas Training",
    departamento: "Feminino",
    categoria: "Roupas",
    preco: 189.90,
    foto: "adidas-top.jpg",
    tamanhos: ["PP", "P", "M", "G"],
    descricao: "Top esportivo com visual moderno."
  },
  {
    id: "adidas-005",
    nome: "Adidas Superstar",
    departamento: "Masculino",
    categoria: "Calçados",
    preco: 599.90,
    foto: "adidas-superstar.jpg",
    tamanhos: ["38", "39", "40", "41", "42", "43", "44"],
    descricao: "Tênis Adidas Superstar com design clássico."
  },
  {
    id: "adidas-006",
    nome: "Adidas Ultraboost",
    departamento: "Masculino",
    categoria: "Calçados",
    preco: 999.90,
    foto: "adidas-ultraboost.jpg",
    tamanhos: ["38", "39", "40", "41", "42", "43", "44"],
    descricao: "Tênis de corrida Adidas Ultraboost."
  },
  {
    id: "adidas-007",
    nome: "Camiseta Adidas Essentials",
    departamento: "Masculino",
    categoria: "Roupas",
    preco: 169.90,
    foto: "adidas-camiseta.jpg",
    tamanhos: ["P", "M", "G", "GG"],
    descricao: "Camiseta esportiva para diferentes ocasiões."
  },
  {
    id: "adidas-008",
    nome: "Short Adidas Training",
    departamento: "Masculino",
    categoria: "Roupas",
    preco: 199.90,
    foto: "adidas-short.jpg",
    tamanhos: ["P", "M", "G", "GG"],
    descricao: "Short esportivo para treinos e lazer."
  },
  {
    id: "adidas-009",
    nome: "Tênis Adidas Infantil",
    departamento: "Infantil",
    categoria: "Calçados",
    preco: 349.90,
    foto: "adidas-tenis-infantil.jpg",
    tamanhos: ["28", "29", "30", "31", "32", "33"],
    descricao: "Tênis infantil para a rotina dos pequenos."
  },
  {
    id: "adidas-010",
    nome: "Conjunto Adidas Infantil",
    departamento: "Infantil",
    categoria: "Roupas",
    preco: 299.90,
    foto: "adidas-conjunto-infantil.jpg",
    tamanhos: ["4", "6", "8", "10", "12"],
    descricao: "Conjunto esportivo infantil."
  },
  {
    id: "adidas-011",
    nome: "Camiseta Adidas Infantil",
    departamento: "Infantil",
    categoria: "Roupas",
    preco: 129.90,
    foto: "adidas-camiseta-infantil.jpg",
    tamanhos: ["4", "6", "8", "10", "12"],
    descricao: "Camiseta infantil confortável."
  },
  {
    id: "adidas-012",
    nome: "Mochila Adidas Infantil",
    departamento: "Infantil",
    categoria: "Acessórios",
    preco: 179.90,
    foto: "adidas-mochila-infantil.jpg",
    tamanhos: [],
    descricao: "Mochila para escola e passeios."
  }
];

/* ==========================================
   CONFIGURAÇÕES
========================================== */

const ADIDAS_CHAVE_CARRINHO = "impulse_carrinho";
const ADIDAS_CHAVE_FAVORITOS = "impulse_favoritos_adidas";

/* ==========================================
   ARMAZENAMENTO
========================================== */

function adidasLerJSON(chave) {
  try {
    const dados = JSON.parse(
      localStorage.getItem(chave) || "[]"
    );

    return Array.isArray(dados) ? dados : [];
  } catch {
    return [];
  }
}

function adidasSalvarJSON(chave, dados) {
  localStorage.setItem(chave, JSON.stringify(dados));
}

/* ==========================================
   UTILITÁRIOS
========================================== */

function adidasMoeda(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function adidasImagem(produto) {
  return `../imagens/${produto.foto}`;
}

function adidasFavoritado(id) {
  const favoritos = adidasLerJSON(
    ADIDAS_CHAVE_FAVORITOS
  );

  return favoritos.some((item) => {
    const itemId = typeof item === "object"
      ? item?.id
      : item;

    return String(itemId) === String(id);
  });
}

/* ==========================================
   CONTADOR DO CARRINHO
========================================== */

function adidasAtualizarCarrinho() {
  const contador = document.getElementById("cartCount");

  if (!contador) return;

  const carrinho = adidasLerJSON(
    ADIDAS_CHAVE_CARRINHO
  );

  const quantidade = carrinho.reduce(
    (total, item) =>
      total + (Number(item.quantidade) || 0),
    0
  );

  contador.textContent = quantidade;
}

/* ==========================================
   MENSAGENS
========================================== */

function adidasMensagem(texto) {
  let aviso = document.getElementById("adidasAviso");

  if (!aviso) {
    aviso = document.createElement("div");
    aviso.id = "adidasAviso";
    aviso.setAttribute("role", "status");

    aviso.style.cssText = `
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 999;
      background: #080808;
      color: #fff;
      border-left: 4px solid #ff5a00;
      padding: 16px 22px;
      font: 600 13px Inter, Arial, sans-serif;
      box-shadow: 0 10px 30px #0003;
      max-width: calc(100% - 40px);
    `;

    document.body.appendChild(aviso);
  }

  aviso.textContent = texto;
  aviso.hidden = false;

  clearTimeout(window.adidasAvisoTempo);

  window.adidasAvisoTempo = setTimeout(() => {
    aviso.hidden = true;
  }, 3000);
}

/* ==========================================
   FAVORITOS
========================================== */

function adidasAlternarFavorito(id) {
  const produto = window.ADIDAS_PRODUTOS.find(
    (item) => String(item.id) === String(id)
  );

  if (!produto) return;

  const favoritos = adidasLerJSON(
    ADIDAS_CHAVE_FAVORITOS
  );

  const indice = favoritos.findIndex((item) => {
    const itemId = typeof item === "object"
      ? item?.id
      : item;

    return String(itemId) === String(id);
  });

  const removendo = indice >= 0;

  if (removendo) {
    favoritos.splice(indice, 1);
  } else {
    favoritos.push({
      ...produto,
      marca: "Adidas"
    });
  }

  try {
    adidasSalvarJSON(
      ADIDAS_CHAVE_FAVORITOS,
      favoritos
    );

    adidasAtualizarCoracoes();

    adidasMensagem(
      removendo
        ? "Produto removido dos favoritos."
        : "Produto adicionado aos favoritos!"
    );
  } catch (erro) {
    console.error(erro);
    adidasMensagem(
      "Não foi possível atualizar os favoritos."
    );
  }
}

function adidasAtualizarCoracoes() {
  document.querySelectorAll(".adidas-favorito")
    .forEach((botao) => {
      const ativo = adidasFavoritado(
        botao.dataset.id
      );

      botao.textContent = ativo ? "♥" : "♡";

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

/* ==========================================
   ADICIONAR AO CARRINHO
========================================== */

function adidasAdicionarCarrinho(produto, tamanho) {
  const carrinho = adidasLerJSON(
    ADIDAS_CHAVE_CARRINHO
  );

  const existente = carrinho.find(
    (item) =>
      String(item.id) === String(produto.id) &&
      String(item.tamanho || "") === String(tamanho || "")
  );

  if (existente) {
    if (Number(existente.quantidade || 1) >= 99) {
      adidasMensagem(
        "Limite de 99 unidades por produto."
      );
      return;
    }

    existente.quantidade =
      Number(existente.quantidade || 1) + 1;
  } else {
    carrinho.push({
      id: produto.id,
      nome: produto.nome,
      preco: produto.preco,
      imagem: adidasImagem(produto),
      tamanho: tamanho || "",
      quantidade: 1
    });
  }

  try {
    adidasSalvarJSON(
      ADIDAS_CHAVE_CARRINHO,
      carrinho
    );

    adidasAtualizarCarrinho();

    adidasMensagem(
      `${produto.nome} adicionado ao carrinho!`
    );
  } catch (erro) {
    console.error(erro);
    adidasMensagem(
      "Não foi possível atualizar o carrinho."
    );
  }
}

/* ==========================================
   CRIAR CARDS DE PRODUTOS
========================================== */

function adidasCriarCard(produto) {
  const favorito = adidasFavoritado(produto.id);
  const temTamanhos = produto.tamanhos.length > 0;

  const opcoes = produto.tamanhos.map(
    (tamanho) =>
      `<option value="${tamanho}">${tamanho}</option>`
  ).join("");

  return `
    <article class="product adidas-product">

      <div
        class="product-image"
        style="position: relative;"
      >

        <a href="produto.html?id=${encodeURIComponent(produto.id)}">
          <img
            src="${adidasImagem(produto)}"
            alt="${produto.nome}"
            loading="lazy"
          >
        </a>

        <!-- CORAÇÃO SOBRE A FOTO -->
        <button
          type="button"
          class="adidas-favorito"
          data-id="${produto.id}"
          aria-pressed="${favorito}"
          aria-label="${
            favorito
              ? "Remover dos favoritos"
              : "Adicionar aos favoritos"
          }"
          title="Favoritos"
          style="
            position: absolute;
            top: 12px;
            right: 12px;
            z-index: 5;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 42px;
            height: 42px;
            padding: 0;
            border: 0;
            border-radius: 50%;
            background: #fff;
            color: #ff5a00;
            font-size: 27px;
            line-height: 1;
            cursor: pointer;
            box-shadow: 0 3px 12px #0002;
          "
        >${favorito ? "♥" : "♡"}</button>

      </div>

      <div class="product-info">

        <span class="product-category">
          ${produto.departamento} / ${produto.categoria}
        </span>

        <h3>${produto.nome}</h3>

        <strong class="product-price">
          ${adidasMoeda(produto.preco)}
        </strong>

        <div class="product-actions">

          ${temTamanhos ? `
            <select
              class="adidas-tamanho"
              data-id="${produto.id}"
              aria-label="Escolher tamanho de ${produto.nome}"
            >
              <option value="">
                Selecione o tamanho
              </option>
              ${opcoes}
            </select>
          ` : ""}

          <button
            type="button"
            class="buy adidas-comprar"
            data-id="${produto.id}"
          >
            ADICIONAR AO CARRINHO
          </button>

          <a
            class="details"
            href="produto.html?id=${encodeURIComponent(produto.id)}"
          >
            VER DETALHES ↗
          </a>

        </div>

      </div>

    </article>
  `;
}

/* ==========================================
   RENDERIZAR CATÁLOGO
========================================== */

function adidasRenderizarDestaques() {
  const grid = document.getElementById("destaques");

  if (!grid) return;

  grid.innerHTML = window.ADIDAS_PRODUTOS
    .map(adidasCriarCard)
    .join("");

  adidasAtualizarCoracoes();
}

/* ==========================================
   EVENTOS
========================================== */

function adidasInicializar() {
  adidasAtualizarCarrinho();

  const grid = document.getElementById("destaques");

  if (!grid) return;

  adidasRenderizarDestaques();

  grid.addEventListener("click", (evento) => {
    const favorito = evento.target.closest(
      ".adidas-favorito"
    );

    if (favorito) {
      evento.preventDefault();
      adidasAlternarFavorito(
        favorito.dataset.id
      );
      return;
    }

    const comprar = evento.target.closest(
      ".adidas-comprar"
    );

    if (!comprar) return;

    const produto = window.ADIDAS_PRODUTOS.find(
      (item) =>
        String(item.id) === String(comprar.dataset.id)
    );

    if (!produto) return;

    let tamanho = "";

    if (produto.tamanhos.length > 0) {
      const card = comprar.closest(".adidas-product");
      const seletor = card?.querySelector(
        ".adidas-tamanho"
      );

      tamanho = seletor ? seletor.value : "";

      if (!tamanho) {
        adidasMensagem(
          "Selecione um tamanho primeiro."
        );
        return;
      }
    }

    adidasAdicionarCarrinho(
      produto,
      tamanho
    );
  });
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    adidasInicializar
  );
} else {
  adidasInicializar();
}

window.addEventListener("pageshow", () => {
  adidasAtualizarCarrinho();
  adidasAtualizarCoracoes();
});

window.addEventListener("storage", () => {
  adidasAtualizarCarrinho();
  adidasAtualizarCoracoes();
});
