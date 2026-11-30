
document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const produtos = window.NIKE_PRODUTOS || [];
  const chaveCarrinho = "impulse_carrinho";

  const parametros = new URLSearchParams(window.location.search);
  const id = parametros.get("id");

  const produto = produtos.find(item => item.id === id);

  const detalhes = document.getElementById("produtoDetalhes");
  const erro = document.getElementById("produtoNaoEncontrado");
  const relacionados = document.getElementById("secaoRelacionados");

  if (!produto) {
    erro.hidden = false;
    return;
  }

  detalhes.hidden = false;
  relacionados.hidden = false;

  let tamanhoSelecionado = "";
  let quantidade = 1;

  const mensagem = document.getElementById("mensagem");
  const contador = document.getElementById("cartCount");

  const dinheiro = valor =>
    Number(valor).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });

  // INFORMAÇÕES

  document.title = `${produto.nome} | Nike | Impulse Store`;

  document.getElementById("breadcrumbNome").textContent =
    produto.nome;

  document.getElementById("produtoDepartamento").textContent =
    `NIKE / ${produto.departamento.toUpperCase()}`;

  document.getElementById("produtoNome").textContent =
    produto.nome;

  document.getElementById("produtoCategoria").textContent =
    produto.categoria;

  document.getElementById("produtoPreco").textContent =
    dinheiro(produto.preco);

  document.getElementById("produtoDescricao").textContent =
    produto.descricao;

  // IMAGEM

  function criarImagem(item, container) {
    const imagem = document.createElement("img");
    imagem.src = `../imagens/${item.foto}`;
    imagem.alt = item.nome;

    imagem.addEventListener("error", () => {
      container.replaceChildren();

      const fallback = document.createElement("span");
      fallback.className = "produto-fallback";
      fallback.textContent = "NIKE";

      container.appendChild(fallback);
    }, { once: true });

    container.appendChild(imagem);
  }

  criarImagem(
    produto,
    document.getElementById("produtoImagem")
  );

  // TAMANHOS

  const areaTamanhos = document.getElementById("produtoTamanhos");
  const textoTamanho = document.getElementById("tamanhoSelecionado");

  if (!produto.tamanhos || produto.tamanhos.length === 0) {
    tamanhoSelecionado = "Único";

    document.getElementById("tituloTamanho").textContent =
      "TAMANHO";

    textoTamanho.textContent = "Único";

    const unico = document.createElement("button");
    unico.type = "button";
    unico.textContent = "Único";
    unico.className = "selecionado";
    unico.setAttribute("aria-pressed", "true");

    areaTamanhos.appendChild(unico);
  } else {
    produto.tamanhos.forEach(tamanho => {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.textContent = tamanho;
      botao.setAttribute("aria-pressed", "false");

      botao.addEventListener("click", () => {
        tamanhoSelecionado = tamanho;
        textoTamanho.textContent = `Selecionado: ${tamanho}`;

        areaTamanhos.querySelectorAll("button").forEach(outro => {
          const ativo = outro === botao;

          outro.classList.toggle("selecionado", ativo);
          outro.setAttribute("aria-pressed", String(ativo));
        });

        mensagem.textContent = "";
      });

      areaTamanhos.appendChild(botao);
    });
  }

  // QUANTIDADE

  const quantidadeTexto = document.getElementById("quantidade");

  document.getElementById("menos").addEventListener("click", () => {
    if (quantidade > 1) {
      quantidade--;
      quantidadeTexto.textContent = quantidade;
    }
  });

  document.getElementById("mais").addEventListener("click", () => {
    if (quantidade < 99) {
      quantidade++;
      quantidadeTexto.textContent = quantidade;
    } else {
      mensagem.textContent = "Limite de 99 unidades.";
    }
  });

  // CARRINHO

  function lerCarrinho() {
    try {
      const dados = JSON.parse(
        localStorage.getItem(chaveCarrinho) || "[]"
      );

      return Array.isArray(dados) ? dados : [];
    } catch {
      return [];
    }
  }

  function atualizarCarrinho() {
    const total = lerCarrinho().reduce(
      (soma, item) => soma + (Number(item.quantidade) || 0),
      0
    );

    contador.textContent = total;
  }

  document.getElementById("adicionarCarrinho")
    .addEventListener("click", () => {
      if (!tamanhoSelecionado) {
        mensagem.textContent =
          "Selecione um tamanho antes de adicionar ao carrinho.";
        return;
      }

      const carrinho = lerCarrinho();

      const existente = carrinho.find(item =>
        String(item.id) === produto.id &&
        String(item.tamanho || "") === tamanhoSelecionado
      );

      if (existente) {
        const atual = Number(existente.quantidade) || 1;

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
          preco: produto.preco,
          imagem: produto.foto,
          quantidade: quantidade,
          tamanho: tamanhoSelecionado
        });
      }

      try {
        localStorage.setItem(
          chaveCarrinho,
          JSON.stringify(carrinho)
        );

        mensagem.textContent =
          "Produto adicionado ao carrinho com sucesso!";

        atualizarCarrinho();
      } catch (erro) {
        console.error(erro);
        mensagem.textContent =
          "Não foi possível salvar o produto no carrinho.";
      }
    });

  // PRODUTOS RELACIONADOS

  const gridRelacionados = document.getElementById("relacionadosGrid");

  const listaRelacionados = produtos
    .filter(item => item.id !== produto.id)
    .filter(item =>
      item.departamento === produto.departamento
    )
    .slice(0, 4);

  // Complementa as sugestões com outras categorias da Nike.
  if (listaRelacionados.length < 4) {
    produtos
      .filter(item =>
        item.id !== produto.id &&
        !listaRelacionados.some(outro => outro.id === item.id)
      )
      .slice(0, 4 - listaRelacionados.length)
      .forEach(item => listaRelacionados.push(item));
  }

  listaRelacionados.forEach(item => {
    const card = document.createElement("article");
    card.className = "product";

    const link = `produto.html?id=${encodeURIComponent(item.id)}`;

    const linkImagem = document.createElement("a");
    linkImagem.href = link;

    const areaImagem = document.createElement("div");
    areaImagem.className = "image";

    criarImagem(item, areaImagem);
    linkImagem.appendChild(areaImagem);

    const info = document.createElement("div");
    info.className = "info";

    const meta = document.createElement("span");
    meta.className = "meta";
    meta.textContent = `NIKE / ${item.departamento.toUpperCase()}`;

    const linkNome = document.createElement("a");
    linkNome.href = link;

    const nome = document.createElement("h3");
    nome.textContent = item.nome;
    linkNome.appendChild(nome);

    const preco = document.createElement("strong");
    preco.className = "price";
    preco.textContent = dinheiro(item.preco);

    const botao = document.createElement("a");
    botao.className = "details";
    botao.href = link;
    botao.textContent = "VER DETALHES ↗";

    info.append(meta, linkNome, preco, botao);
    card.append(linkImagem, info);

    gridRelacionados.appendChild(card);
  });

  atualizarCarrinho();
  window.addEventListener("pageshow", atualizarCarrinho);
});
