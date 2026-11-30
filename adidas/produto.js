
/* ==========================================
   IMPULSE STORE — ADIDAS
   DETALHES DO PRODUTO + AVALIAÇÕES
========================================== */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const produtos = Array.isArray(window.ADIDAS_PRODUTOS)
    ? window.ADIDAS_PRODUTOS
    : [];

  const CHAVE_CARRINHO = "impulse_carrinho";
  const CHAVE_FAVORITOS = "impulse_favoritos_adidas";
  const CHAVE_AVALIACOES = "impulse_avaliacoes";

  const parametros = new URLSearchParams(window.location.search);
  const id = parametros.get("id");

  const produto = produtos.find(
    (item) => String(item.id) === String(id)
  );

  const detalhes = $("produtoDetalhes");
  const erro = $("produtoNaoEncontrado");
  const relacionados = $("secaoRelacionados");
  const secaoAvaliacoes = $("avaliacoes");
  const contador = $("cartCount");
  const mensagem = $("mensagem");

  const dinheiro = (valor) =>
    Number(valor).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });

  function imagemProduto(item) {
    return `../imagens/${item.foto}`;
  }

  function linkProduto(item) {
    return `produto.html?id=${encodeURIComponent(item.id)}`;
  }

  /* ========================================
     ARMAZENAMENTO
  ======================================== */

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
    localStorage.setItem(
      chave,
      JSON.stringify(lista)
    );
  }

  /* ========================================
     CARRINHO
  ======================================== */

  function atualizarCarrinho() {
    if (!contador) return;

    const carrinho = lerLista(CHAVE_CARRINHO);

    const total = carrinho.reduce(
      (soma, item) =>
        soma + (Number(item.quantidade) || 0),
      0
    );

    contador.textContent = total;
  }

  atualizarCarrinho();

  window.addEventListener(
    "pageshow",
    atualizarCarrinho
  );

  window.addEventListener(
    "storage",
    atualizarCarrinho
  );

  /* ========================================
     PRODUTO NÃO ENCONTRADO
  ======================================== */

  if (!produto) {
    if (erro) erro.hidden = false;
    if (detalhes) detalhes.hidden = true;
    if (relacionados) relacionados.hidden = true;
    if (secaoAvaliacoes) secaoAvaliacoes.hidden = true;
    return;
  }

  if (detalhes) detalhes.hidden = false;
  if (secaoAvaliacoes) secaoAvaliacoes.hidden = false;

  let tamanhoSelecionado = "";
  let quantidade = 1;

  const tamanhos = Array.isArray(produto.tamanhos)
    ? produto.tamanhos
    : [];

  /* ========================================
     INFORMAÇÕES DO PRODUTO
  ======================================== */

  document.title =
    `${produto.nome} | Adidas | Impulse Store`;

  $("breadcrumbNome").textContent = produto.nome;

  $("produtoDepartamento").textContent =
    `ADIDAS / ${String(produto.departamento).toUpperCase()}`;

  $("produtoNome").textContent = produto.nome;

  $("produtoCategoria").textContent =
    produto.categoria;

  $("produtoPreco").textContent =
    dinheiro(produto.preco);

  $("produtoDescricao").textContent =
    produto.descricao ||
    `${produto.nome}: qualidade, conforto e estilo para acompanhar sua rotina.`;

  /* ========================================
     IMAGENS
  ======================================== */

  function criarImagem(item, container) {
    const imagem = document.createElement("img");

    imagem.src = imagemProduto(item);
    imagem.alt = item.nome;
    imagem.loading = "lazy";

    imagem.addEventListener("error", () => {
      const fallback = document.createElement("span");

      fallback.className = "produto-fallback";
      fallback.textContent = "ADIDAS";

      container.replaceChildren(fallback);
    }, { once: true });

    container.appendChild(imagem);
  }

  criarImagem(produto, $("produtoImagem"));

  /* ========================================
     FAVORITOS
  ======================================== */

  function idFavorito(item) {
    return typeof item === "object"
      ? item?.id
      : item;
  }

  function estaFavoritado(produtoId) {
    const favoritos = lerLista(CHAVE_FAVORITOS);

    return favoritos.some(
      (item) =>
        String(idFavorito(item)) === String(produtoId)
    );
  }

  function atualizarBotaoFavorito() {
    const botao = $("favoritarProduto");
    const icone = $("iconeFavorito");
    const texto = $("textoFavorito");

    if (!botao) return;

    const ativo = estaFavoritado(produto.id);

    botao.setAttribute(
      "aria-pressed",
      String(ativo)
    );

    botao.setAttribute(
      "aria-label",
      ativo
        ? "Remover produto dos favoritos"
        : "Adicionar produto aos favoritos"
    );

    if (icone) {
      icone.textContent = ativo ? "♥" : "♡";
    }

    if (texto) {
      texto.textContent = ativo
        ? "REMOVER DOS FAVORITOS"
        : "ADICIONAR AOS FAVORITOS";
    }
  }

  function atualizarFavoritosRelacionados() {
    document.querySelectorAll(
      ".produto-relacionado-favorito"
    ).forEach((botao) => {
      const ativo = estaFavoritado(botao.dataset.id);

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
    });
  }

  function alternarFavorito(item) {
    const favoritos = lerLista(CHAVE_FAVORITOS);

    const indice = favoritos.findIndex(
      (favorito) =>
        String(idFavorito(favorito)) === String(item.id)
    );

    const removendo = indice >= 0;

    if (removendo) {
      favoritos.splice(indice, 1);
    } else {
      favoritos.push({
        ...item,
        marca: "Adidas"
      });
    }

    try {
      salvarLista(CHAVE_FAVORITOS, favoritos);

      atualizarBotaoFavorito();
      atualizarFavoritosRelacionados();

      if (mensagem) {
        mensagem.textContent = removendo
          ? "Produto removido dos favoritos."
          : "Produto adicionado aos favoritos!";
      }
    } catch (erro) {
      console.error(erro);

      if (mensagem) {
        mensagem.textContent =
          "Não foi possível atualizar os favoritos.";
      }
    }
  }

  $("favoritarProduto")?.addEventListener(
    "click",
    () => alternarFavorito(produto)
  );

  atualizarBotaoFavorito();

  /* ========================================
     SELEÇÃO DE TAMANHO
  ======================================== */

  const areaTamanhos = $("produtoTamanhos");
  const textoTamanho = $("tamanhoSelecionado");
  const tituloTamanho = $("tituloTamanho");

  if (tamanhos.length === 0) {
    tamanhoSelecionado = "Único";

    tituloTamanho.textContent = "TAMANHO";
    textoTamanho.textContent = "Único";

    const unico = document.createElement("button");

    unico.type = "button";
    unico.textContent = "Único";
    unico.className = "selecionado";
    unico.setAttribute("aria-pressed", "true");

    areaTamanhos.appendChild(unico);
  } else {
    tamanhos.forEach((tamanho) => {
      const botao = document.createElement("button");

      botao.type = "button";
      botao.textContent = tamanho;
      botao.setAttribute("aria-pressed", "false");

      botao.addEventListener("click", () => {
        tamanhoSelecionado = String(tamanho);

        textoTamanho.textContent =
          `Selecionado: ${tamanho}`;

        areaTamanhos.querySelectorAll("button")
          .forEach((outro) => {
            const ativo = outro === botao;

            outro.classList.toggle(
              "selecionado",
              ativo
            );

            outro.setAttribute(
              "aria-pressed",
              String(ativo)
            );
          });

        if (mensagem) mensagem.textContent = "";
      });

      areaTamanhos.appendChild(botao);
    });
  }

  /* ========================================
     QUANTIDADE
  ======================================== */

  const quantidadeTexto = $("quantidade");
  const botaoMenos = $("menos");
  const botaoMais = $("mais");

  function atualizarQuantidade() {
    quantidadeTexto.textContent = quantidade;

    botaoMenos.disabled = quantidade <= 1;
    botaoMais.disabled = quantidade >= 99;
  }

  botaoMenos.addEventListener("click", () => {
    if (quantidade > 1) {
      quantidade--;
      atualizarQuantidade();
    }
  });

  botaoMais.addEventListener("click", () => {
    if (quantidade < 99) {
      quantidade++;
      atualizarQuantidade();
    }
  });

  atualizarQuantidade();

  /* ========================================
     ADICIONAR AO CARRINHO
  ======================================== */

  $("adicionarCarrinho").addEventListener(
    "click",
    () => {
      if (!tamanhoSelecionado) {
        mensagem.textContent =
          "Selecione um tamanho antes de adicionar ao carrinho.";
        return;
      }

      const carrinho = lerLista(CHAVE_CARRINHO);

      const existente = carrinho.find(
        (item) =>
          String(item.id) === String(produto.id) &&
          String(item.tamanho || "") === tamanhoSelecionado
      );

      if (existente) {
        const atual =
          Number(existente.quantidade) || 1;

        if (atual + quantidade > 99) {
          mensagem.textContent =
            "Limite de 99 unidades por tamanho.";
          return;
        }

        existente.quantidade = atual + quantidade;
      } else {
        carrinho.push({
          id: produto.id,
          nome: produto.nome,
          preco: Number(produto.preco),
          imagem: imagemProduto(produto),
          tamanho: tamanhoSelecionado,
          quantidade
        });
      }

      try {
        salvarLista(CHAVE_CARRINHO, carrinho);

        mensagem.textContent =
          "Produto adicionado ao carrinho com sucesso!";

        atualizarCarrinho();
      } catch (erro) {
        console.error(erro);

        mensagem.textContent =
          "Não foi possível salvar o produto no carrinho.";
      }
    }
  );

  /* ========================================
     SISTEMA DE AVALIAÇÕES
  ======================================== */

  const formAvaliacao = $("formAvaliacao");
  const mensagemAvaliacao = $("mensagemAvaliacao");
  const listaAvaliacoes = $("listaAvaliacoes");
  const ordenarAvaliacoes = $("ordenarAvaliacoes");

  const chaveProduto = `adidas:${produto.id}`;

  function obterTodasAvaliacoes() {
    return lerLista(CHAVE_AVALIACOES);
  }

  function obterAvaliacoesProduto() {
    return obterTodasAvaliacoes().filter(
      (avaliacao) =>
        avaliacao &&
        avaliacao.produtoId === chaveProduto &&
        Number.isInteger(Number(avaliacao.nota)) &&
        Number(avaliacao.nota) >= 1 &&
        Number(avaliacao.nota) <= 5
    );
  }

  function estrelasTexto(nota) {
    const valor = Math.max(
      0,
      Math.min(5, Math.round(nota))
    );

    return "★".repeat(valor) +
      "☆".repeat(5 - valor);
  }

  function formatarDataAvaliacao(valor) {
    const data = new Date(valor);

    if (Number.isNaN(data.getTime())) {
      return "Data não disponível";
    }

    return data.toLocaleDateString("pt-BR");
  }

  /* ========================================
     MÉDIA E DISTRIBUIÇÃO
  ======================================== */

  function atualizarResumoAvaliacoes() {
    const avaliacoes = obterAvaliacoesProduto();

    const total = avaliacoes.length;

    const soma = avaliacoes.reduce(
      (acumulado, avaliacao) =>
        acumulado + Number(avaliacao.nota),
      0
    );

    const media = total > 0
      ? soma / total
      : 0;

    const mediaFormatada = media.toLocaleString(
      "pt-BR",
      {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1
      }
    );

    const estrelas = estrelasTexto(media);

    $("mediaAvaliacoes").textContent =
      mediaFormatada;

    $("estrelasMedia").textContent =
      estrelas;

    $("totalAvaliacoes").textContent =
      total === 0
        ? "Nenhuma avaliação ainda"
        : `${total} ${total === 1 ? "avaliação" : "avaliações"}`;

    $("estrelasResumo").textContent =
      total > 0 ? estrelas : "☆☆☆☆☆";

    $("mediaResumo").textContent =
      total > 0
        ? mediaFormatada
        : "Sem avaliações";

    $("quantidadeResumo").textContent =
      `(${total} ${total === 1 ? "avaliação" : "avaliações"})`;

    for (let nota = 1; nota <= 5; nota++) {
      const quantidadeNota = avaliacoes.filter(
        (avaliacao) =>
          Number(avaliacao.nota) === nota
      ).length;

      const porcentagem = total > 0
        ? (quantidadeNota / total) * 100
        : 0;

      $(`total${nota}`).textContent =
        quantidadeNota;

      $(`barra${nota}`).style.width =
        `${porcentagem}%`;
    }
  }

  /* ========================================
     ESTRELAS INTERATIVAS
  ======================================== */

  const selecaoEstrelas = $("selecaoEstrelas");

  const opcoesEstrelas = Array.from(
    selecaoEstrelas.querySelectorAll("label")
  );

  let notaSelecionada = 0;

  function pintarEstrelas(nota) {
    opcoesEstrelas.forEach((label, indice) => {
      label.classList.toggle(
        "ativa",
        indice < nota
      );
    });
  }

  opcoesEstrelas.forEach((label) => {
    const input = label.querySelector("input");

    const nota = Number(input.value);

    input.addEventListener("change", () => {
      notaSelecionada = nota;
      pintarEstrelas(nota);
    });

    label.addEventListener("mouseenter", () => {
      pintarEstrelas(nota);
    });

    label.addEventListener("mouseleave", () => {
      pintarEstrelas(notaSelecionada);
    });

    input.addEventListener("focus", () => {
      pintarEstrelas(nota);
    });

    input.addEventListener("blur", () => {
      pintarEstrelas(notaSelecionada);
    });
  });

  /* ========================================
     CRIAR CARD DE AVALIAÇÃO
  ======================================== */

  function criarCardAvaliacao(avaliacao) {
    const card = document.createElement("article");
    card.className = "avaliacao-card";

    const topo = document.createElement("div");
    topo.className = "avaliacao-card-topo";

    const autor = document.createElement("strong");
    autor.className = "avaliacao-autor";
    autor.textContent = avaliacao.nome;

    const data = document.createElement("small");
    data.className = "avaliacao-data";
    data.textContent = formatarDataAvaliacao(
      avaliacao.data
    );

    topo.append(autor, data);

    const estrelas = document.createElement("div");
    estrelas.className = "avaliacao-card-estrelas";
    estrelas.textContent = estrelasTexto(
      Number(avaliacao.nota)
    );

    estrelas.setAttribute(
      "aria-label",
      `${avaliacao.nota} de 5 estrelas`
    );

    const titulo = document.createElement("h4");
    titulo.className = "avaliacao-card-titulo";
    titulo.textContent = avaliacao.titulo;

    const comentario = document.createElement("p");
    comentario.className = "avaliacao-card-comentario";
    comentario.textContent = avaliacao.comentario;

    card.append(
      topo,
      estrelas,
      titulo,
      comentario
    );

    return card;
  }

  /* ========================================
     ORDENAR E MOSTRAR AVALIAÇÕES
  ======================================== */

  function renderizarAvaliacoes() {
    const avaliacoes = obterAvaliacoesProduto();

    const ordenacao = ordenarAvaliacoes.value;

    avaliacoes.sort((a, b) => {
      const dataA = new Date(a.data).getTime() || 0;
      const dataB = new Date(b.data).getTime() || 0;

      if (ordenacao === "antigas") {
        return dataA - dataB;
      }

      if (ordenacao === "maiores") {
        return Number(b.nota) - Number(a.nota);
      }

      if (ordenacao === "menores") {
        return Number(a.nota) - Number(b.nota);
      }

      return dataB - dataA;
    });

    listaAvaliacoes.replaceChildren();

    if (avaliacoes.length === 0) {
      const vazio = document.createElement("p");

      vazio.className = "avaliacoes-vazio";

      vazio.textContent =
        "Este produto ainda não possui avaliações. Seja a primeira pessoa a avaliar!";

      listaAvaliacoes.appendChild(vazio);
      return;
    }

    avaliacoes.forEach((avaliacao) => {
      listaAvaliacoes.appendChild(
        criarCardAvaliacao(avaliacao)
      );
    });
  }

  ordenarAvaliacoes.addEventListener(
    "change",
    renderizarAvaliacoes
  );

  /* ========================================
     PUBLICAR AVALIAÇÃO
  ======================================== */

  formAvaliacao.addEventListener(
    "submit",
    (evento) => {
      evento.preventDefault();

      mensagemAvaliacao.textContent = "";

      if (!formAvaliacao.reportValidity()) {
        return;
      }

      const nome = $("nomeAvaliacao").value.trim();
      const titulo = $("tituloAvaliacao").value.trim();
      const comentario = $("comentarioAvaliacao").value.trim();

      const notaMarcada = formAvaliacao.querySelector(
        'input[name="notaAvaliacao"]:checked'
      );

      const nota = notaMarcada
        ? Number(notaMarcada.value)
        : 0;

      if (!nome || !titulo || comentario.length < 10) {
        mensagemAvaliacao.textContent =
          "Preencha todos os campos corretamente.";
        return;
      }

      if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
        mensagemAvaliacao.textContent =
          "Selecione uma nota de 1 a 5 estrelas.";
        return;
      }

      const avaliacao = {
        id: `AV-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        produtoId: chaveProduto,
        nome,
        nota,
        titulo,
        comentario,
        data: new Date().toISOString()
      };

      const avaliacoes = obterTodasAvaliacoes();

      avaliacoes.push(avaliacao);

      try {
        salvarLista(
          CHAVE_AVALIACOES,
          avaliacoes
        );

        formAvaliacao.reset();

        notaSelecionada = 0;
        pintarEstrelas(0);

        mensagemAvaliacao.textContent =
          "Avaliação publicada com sucesso neste navegador!";

        atualizarResumoAvaliacoes();
        renderizarAvaliacoes();
      } catch (erro) {
        console.error(
          "Erro ao salvar avaliação:",
          erro
        );

        mensagemAvaliacao.textContent =
          "Não foi possível salvar sua avaliação. Tente novamente.";
      }
    }
  );

  /* ========================================
     INICIALIZAR AVALIAÇÕES
  ======================================== */

  atualizarResumoAvaliacoes();
  renderizarAvaliacoes();

  /* ========================================
     PRODUTOS RELACIONADOS
  ======================================== */

  const gridRelacionados = $("relacionadosGrid");

  const listaRelacionados = produtos
    .filter(
      (item) =>
        item.id !== produto.id &&
        item.departamento === produto.departamento
    )
    .slice(0, 4);

  if (listaRelacionados.length < 4) {
    produtos
      .filter(
        (item) =>
          item.id !== produto.id &&
          !listaRelacionados.some(
            (outro) => outro.id === item.id
          )
      )
      .slice(0, 4 - listaRelacionados.length)
      .forEach((item) => {
        listaRelacionados.push(item);
      });
  }

  function criarCardRelacionado(item) {
    const card = document.createElement("article");
    card.className = "product";

    const areaImagem = document.createElement("div");
    areaImagem.className = "image";
    areaImagem.style.position = "relative";

    const linkImagem = document.createElement("a");

    linkImagem.href = linkProduto(item);

    linkImagem.setAttribute(
      "aria-label",
      `Ver detalhes de ${item.nome}`
    );

    criarImagem(item, linkImagem);
    areaImagem.appendChild(linkImagem);

    // FAVORITO DO CARD

    const favorito = document.createElement("button");

    favorito.type = "button";
    favorito.className =
      "adidas-colecao-favorito produto-relacionado-favorito";

    favorito.dataset.id = item.id;

    favorito.textContent = estaFavoritado(item.id)
      ? "♥"
      : "♡";

    favorito.setAttribute(
      "aria-pressed",
      String(estaFavoritado(item.id))
    );

    favorito.setAttribute(
      "aria-label",
      estaFavoritado(item.id)
        ? "Remover dos favoritos"
        : "Adicionar aos favoritos"
    );

    areaImagem.appendChild(favorito);

    favorito.addEventListener("click", () => {
      alternarFavorito(item);
    });

    // INFORMAÇÕES

    const info = document.createElement("div");
    info.className = "info";

    const meta = document.createElement("span");
    meta.className = "meta";

    meta.textContent =
      `ADIDAS / ${String(item.departamento).toUpperCase()}`;

    const linkNome = document.createElement("a");
    linkNome.href = linkProduto(item);

    const nome = document.createElement("h3");
    nome.textContent = item.nome;

    linkNome.appendChild(nome);

    const preco = document.createElement("strong");
    preco.className = "price";
    preco.textContent = dinheiro(item.preco);

    const detalhesLink = document.createElement("a");
    detalhesLink.className = "details";
    detalhesLink.href = linkProduto(item);
    detalhesLink.textContent = "VER DETALHES ↗";

    info.append(
      meta,
      linkNome,
      preco,
      detalhesLink
    );

    card.append(areaImagem, info);

    return card;
  }

  if (gridRelacionados) {
    gridRelacionados.replaceChildren(
      ...listaRelacionados.map(criarCardRelacionado)
    );
  }

  if (relacionados) {
    relacionados.hidden =
      listaRelacionados.length === 0;
  }

  /* ========================================
     SINCRONIZAÇÃO
  ======================================== */

  window.addEventListener("pageshow", () => {
    atualizarBotaoFavorito();
    atualizarFavoritosRelacionados();
    atualizarCarrinho();
    atualizarResumoAvaliacoes();
    renderizarAvaliacoes();
  });

  window.addEventListener("storage", (evento) => {
    if (
      evento.key === CHAVE_FAVORITOS ||
      evento.key === CHAVE_CARRINHO ||
      evento.key === null
    ) {
      atualizarBotaoFavorito();
      atualizarFavoritosRelacionados();
      atualizarCarrinho();
    }

    if (
      evento.key === CHAVE_AVALIACOES ||
      evento.key === null
    ) {
      atualizarResumoAvaliacoes();
      renderizarAvaliacoes();
    }
  });
});
