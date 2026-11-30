
document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const CHAVE_CARRINHO = "impulse_carrinho";

  const parametros = new URLSearchParams(window.location.search);
  const idProduto = parametros.get("id");

  const produto = PRODUTOS_IMPULSE.find(
    item => item.id === idProduto
  );

  const areaDetalhes = document.getElementById("detalhesProduto");
  const naoEncontrado = document.getElementById("produtoNaoEncontrado");
  const secaoRelacionados = document.getElementById("secaoRelacionados");

  if (!produto) {
    naoEncontrado.hidden = false;
    return;
  }

  areaDetalhes.hidden = false;
  secaoRelacionados.hidden = false;

  let tamanhoSelecionado = "";
  let quantidade = 1;

  const mensagem = document.getElementById("mensagemProduto");
  const contadorCarrinho = document.getElementById("contadorCarrinho");

  // INFORMAÇÕES DO PRODUTO

  document.title = produto.nome + " | Impulse Store";

  document.getElementById("breadcrumbProduto").textContent =
    produto.nome;

  document.getElementById("marcaProduto").textContent =
    produto.marca.toUpperCase();

  document.getElementById("nomeProduto").textContent =
    produto.nome;

  document.getElementById("categoriaProduto").textContent =
    produto.categoria;

  document.getElementById("precoProduto").textContent =
    formatarMoedaImpulse(produto.preco);

  document.getElementById("descricaoProduto").textContent =
    produto.descricao;

  // FOTO PRINCIPAL

  function criarImagem(produtoAtual, destino) {
    const imagem = document.createElement("img");
    imagem.src = "../imagens/" + produtoAtual.foto;
    imagem.alt = produtoAtual.nome;

    imagem.addEventListener("error", () => {
      destino.replaceChildren();

      const alternativa = document.createElement("span");
      alternativa.className = "fallback";
      alternativa.textContent = produtoAtual.marca.toUpperCase();

      destino.appendChild(alternativa);
    }, { once: true });

    destino.appendChild(imagem);
  }

  const imagemPrincipal = document.getElementById("imagemPrincipal");
  criarImagem(produto, imagemPrincipal);

  // TAMANHOS

  const listaTamanhos = document.getElementById("listaTamanhos");
  const tamanhoEscolhido = document.getElementById("tamanhoEscolhido");

  produto.tamanhos.forEach(tamanho => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = tamanho;
    botao.setAttribute("aria-pressed", "false");

    botao.addEventListener("click", () => {
      tamanhoSelecionado = tamanho;
      tamanhoEscolhido.textContent = "Selecionado: " + tamanho;

      listaTamanhos.querySelectorAll("button").forEach(outro => {
        const ativo = outro === botao;
        outro.classList.toggle("selecionado", ativo);
        outro.setAttribute("aria-pressed", String(ativo));
      });

      mensagem.textContent = "";
    });

    listaTamanhos.appendChild(botao);
  });

  // QUANTIDADE

  const quantidadeElemento = document.getElementById("quantidade");

  document.getElementById("diminuir").addEventListener("click", () => {
    if (quantidade > 1) {
      quantidade--;
      quantidadeElemento.textContent = quantidade;
    }
  });

  document.getElementById("aumentar").addEventListener("click", () => {
    if (quantidade < 99) {
      quantidade++;
      quantidadeElemento.textContent = quantidade;
    } else {
      mensagem.textContent = "Limite de 99 unidades por produto.";
    }
  });

  // CARRINHO

  function carregarCarrinho() {
    try {
      const dados = JSON.parse(
        localStorage.getItem(CHAVE_CARRINHO) || "[]"
      );

      return Array.isArray(dados) ? dados : [];
    } catch {
      return [];
    }
  }

  function atualizarContador() {
    const carrinho = carregarCarrinho();

    const total = carrinho.reduce(
      (soma, item) => soma + (Number(item.quantidade) || 1),
      0
    );

    contadorCarrinho.textContent = total;
  }

  document.getElementById("adicionarCarrinho")
    .addEventListener("click", () => {

      if (!tamanhoSelecionado) {
        mensagem.textContent =
          "Selecione um tamanho antes de adicionar ao carrinho.";
        return;
      }

      const carrinho = carregarCarrinho();

      const existente = carrinho.find(item =>
        String(item.id) === produto.id &&
        String(item.tamanho || "") === tamanhoSelecionado
      );

      if (existente) {
        const quantidadeAtual = Number(existente.quantidade) || 1;

        if (quantidadeAtual + quantidade > 99) {
          mensagem.textContent =
            "Você pode adicionar até 99 unidades deste tamanho.";
          return;
        }

        existente.quantidade = quantidadeAtual + quantidade;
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
          CHAVE_CARRINHO,
          JSON.stringify(carrinho)
        );

        mensagem.textContent =
          "Produto adicionado ao carrinho com sucesso!";

        atualizarContador();
      } catch (erro) {
        console.error("Erro ao salvar carrinho:", erro);
        mensagem.textContent =
          "Não foi possível adicionar o produto.";
      }
    });

  // PRODUTOS RELACIONADOS

  const relacionados = PRODUTOS_IMPULSE
    .filter(item =>
      item.id !== produto.id &&
      item.marca === produto.marca
    )
    .slice(0, 4);

  const gridRelacionados = document.getElementById(
    "produtosRelacionados"
  );

  relacionados.forEach(item => {
    const card = document.createElement("article");
    card.className = "card-relacionado";

    const foto = document.createElement("div");
    foto.className = "card-imagem";
    criarImagem(item, foto);

    const info = document.createElement("div");
    info.className = "card-info";

    const marca = document.createElement("small");
    marca.textContent = item.marca.toUpperCase();

    const nome = document.createElement("h3");
    nome.textContent = item.nome;

    const preco = document.createElement("strong");
    preco.textContent = formatarMoedaImpulse(item.preco);

    const link = document.createElement("a");
    link.href = "produto.html?id=" + encodeURIComponent(item.id);
    link.textContent = "VER DETALHES ↗";

    info.append(marca, nome, preco, link);
    card.append(foto, info);
    gridRelacionados.appendChild(card);
  });

  atualizarContador();

  window.addEventListener("pageshow", atualizarContador);
});
