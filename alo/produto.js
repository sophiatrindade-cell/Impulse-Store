
/* ==========================================
   IMPULSE STORE — ALO YOGA
   ARQUIVO: produto.js
========================================== */

document.addEventListener("DOMContentLoaded", () => {
  const produtos = window.ALO_PRODUTOS || [];
  const util = window.ALO_UTIL;

  if (!util) {
    console.error("Carregue alo.js antes de produto.js.");
    return;
  }

  const $ = id => document.getElementById(id);

  const parametros = new URLSearchParams(window.location.search);
  const idProduto = parametros.get("id");

  const produto = produtos.find(item =>
    String(item.id) === String(idProduto)
  );

  const detalhes = $("produtoDetalhes");
  const naoEncontrado = $("produtoNaoEncontrado");

  util.atualizarCarrinho();

  /* ==========================================
     PRODUTO NÃO ENCONTRADO
  ========================================== */

  if (!produto) {
    if (detalhes) detalhes.hidden = true;
    if (naoEncontrado) naoEncontrado.hidden = false;
    return;
  }

  if (naoEncontrado) naoEncontrado.hidden = true;
  if (detalhes) detalhes.hidden = false;

  /* ==========================================
     INFORMAÇÕES DO PRODUTO
  ========================================== */

  document.title = `${produto.nome} | Impulse Store`;

  if ($("breadcrumbNome")) {
    $("breadcrumbNome").textContent = produto.nome;
  }

  if ($("produtoDepartamento")) {
    $("produtoDepartamento").textContent =
      `ALO YOGA / ${produto.departamento}`;
  }

  if ($("produtoNome")) {
    $("produtoNome").textContent = produto.nome;
  }

  if ($("produtoCategoria")) {
    $("produtoCategoria").textContent = produto.categoria;
  }

  if ($("produtoPreco")) {
    $("produtoPreco").textContent =
      util.dinheiro(produto.preco);
  }

  if ($("produtoDescricao")) {
    $("produtoDescricao").textContent =
      produto.descricao || "Produto Alo Yoga.";
  }

  /* ==========================================
     IMAGEM PRINCIPAL
  ========================================== */

  const areaImagem = $("produtoImagem");

  if (areaImagem) {
    const imagem = document.createElement("img");

    imagem.src = util.imagem(produto);
    imagem.alt = produto.nome;

    imagem.onerror = () => {
      areaImagem.textContent = "Imagem não encontrada";
    };

    areaImagem.replaceChildren(imagem);
  }

  /* ==========================================
     TAMANHOS
  ========================================== */

  const areaTamanhos = $("produtoTamanhos");
  const tamanhoSelecionado = $("tamanhoSelecionado");

  let tamanhoAtual = "";

  function selecionarTamanho(tamanho, botao) {
    tamanhoAtual = tamanho;

    areaTamanhos
      ?.querySelectorAll("button")
      .forEach(item => {
        item.classList.remove("selecionado");
        item.setAttribute("aria-pressed", "false");
      });

    botao.classList.add("selecionado");
    botao.setAttribute("aria-pressed", "true");

    if (tamanhoSelecionado) {
      tamanhoSelecionado.textContent =
        `Tamanho selecionado: ${tamanho}`;
    }
  }

  if (areaTamanhos) {
    areaTamanhos.innerHTML = "";

    produto.tamanhos.forEach(tamanho => {
      const botao = document.createElement("button");

      botao.type = "button";
      botao.textContent = tamanho;
      botao.setAttribute("aria-pressed", "false");

      botao.addEventListener("click", () => {
        selecionarTamanho(tamanho, botao);
      });

      areaTamanhos.appendChild(botao);
    });
  }

  /* ==========================================
     QUANTIDADE
  ========================================== */

  let quantidade = 1;

  function atualizarQuantidade() {
    if ($("quantidade")) {
      $("quantidade").textContent = quantidade;
    }
  }

  $("menos")?.addEventListener("click", () => {
    if (quantidade > 1) {
      quantidade--;
      atualizarQuantidade();
    }
  });

  $("mais")?.addEventListener("click", () => {
    if (quantidade < 99) {
      quantidade++;
      atualizarQuantidade();
    }
  });

  atualizarQuantidade();

  /* ==========================================
     FAVORITOS
  ========================================== */

  const botaoFavorito = $("favoritarProduto");

  function atualizarFavorito() {
    if (!botaoFavorito) return;

    const ativo = util.favoritoAtivo(produto.id);

    botaoFavorito.classList.toggle("on", ativo);
    botaoFavorito.setAttribute(
      "aria-pressed",
      String(ativo)
    );

    botaoFavorito.textContent = ativo
      ? "♥ REMOVER DOS FAVORITOS"
      : "♡ ADICIONAR AOS FAVORITOS";
  }

  botaoFavorito?.addEventListener("click", () => {
    try {
      const adicionado = util.alternarFavorito(produto);

      atualizarFavorito();

      util.aviso(
        adicionado
          ? "Produto adicionado aos favoritos!"
          : "Produto removido dos favoritos."
      );
    } catch (erro) {
      console.error(erro);
      util.aviso("Não foi possível atualizar os favoritos.");
    }
  });

  atualizarFavorito();

  /* ==========================================
     ADICIONAR AO CARRINHO
  ========================================== */

  const botaoCarrinho = $("adicionarCarrinho");
  const mensagem = $("mensagem");

  botaoCarrinho?.addEventListener("click", () => {
    if (!tamanhoAtual) {
      if (mensagem) {
        mensagem.textContent =
          "Selecione um tamanho antes de adicionar ao carrinho.";
      }

      util.aviso("Selecione um tamanho.");
      return;
    }

    try {
      util.adicionarCarrinho(
        produto,
        tamanhoAtual,
        quantidade
      );

      if (mensagem) {
        mensagem.textContent =
          `${quantidade} unidade(s) adicionada(s) ao carrinho!`;
      }

      util.aviso("Produto adicionado ao carrinho!");
    } catch (erro) {
      console.error(erro);

      if (mensagem) {
        mensagem.textContent =
          "Não foi possível adicionar o produto.";
      }

      util.aviso("Erro ao adicionar ao carrinho.");
    }
  });

  /* ==========================================
     PRODUTOS RELACIONADOS
  ========================================== */

  const secaoRelacionados = $("secaoRelacionados");
  const relacionadosGrid = $("relacionadosGrid");

  const relacionados = produtos
    .filter(item =>
      item.id !== produto.id &&
      item.departamento === produto.departamento
    )
    .slice(0, 4);

  if (secaoRelacionados && relacionadosGrid) {
    if (relacionados.length === 0) {
      secaoRelacionados.hidden = true;
    } else {
      secaoRelacionados.hidden = false;

      relacionadosGrid.innerHTML = "";

      relacionados.forEach(item => {
        const card = document.createElement("article");
        card.className = "product";

        card.innerHTML = `
          <a
            class="image"
            href="produto.html?id=${encodeURIComponent(item.id)}"
          >
            <img
              src="${util.imagem(item)}"
              alt="${item.nome}"
              loading="lazy"
            >
          </a>

          <div class="info">
            <span class="meta">
              ${item.departamento}
            </span>

            <h3>${item.nome}</h3>

            <strong class="price">
              ${util.dinheiro(item.preco)}
            </strong>

            <div class="buttons">
              <a
                class="details"
                href="produto.html?id=${encodeURIComponent(item.id)}"
              >
                VER DETALHES
              </a>
            </div>
          </div>
        `;

        relacionadosGrid.appendChild(card);
      });
    }
  }

  /* ==========================================
     BOTÃO VOLTAR
  ========================================== */

  const voltar = $("voltar");

  if (voltar) {
    const paginas = {
      Feminino: "feminino.html",
      Masculino: "masculino.html",
      "Acessórios": "acessorios.html"
    };

    voltar.href = paginas[produto.departamento] || "alo.html";
  }

  /* ==========================================
     ATUALIZAÇÃO AO RETORNAR
  ========================================== */

  window.addEventListener("pageshow", () => {
    util.atualizarCarrinho();
    atualizarFavorito();
  });
});
