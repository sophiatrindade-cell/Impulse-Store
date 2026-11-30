
/* ==========================================
   IMPULSE STORE — DETALHES PUMA
========================================== */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const CARRINHO = "impulse_carrinho";

  const produtos = Array.isArray(window.PUMA_PRODUTOS)
    ? window.PUMA_PRODUTOS
    : [];

  const parametros = new URLSearchParams(window.location.search);
  const id = parametros.get("id");

  const produto = produtos.find((item) =>
    String(item.id) === String(id)
  );

  const dinheiro = (valor) =>
    Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });

  function mostrarErro(texto) {
    const detalhes = $("produtoDetalhes");
    const naoEncontrado = $("produtoNaoEncontrado");

    if (detalhes) {
      detalhes.hidden = true;
    }

    if (naoEncontrado) {
      naoEncontrado.hidden = false;

      const mensagem = naoEncontrado.querySelector(
        "p, h2, h3"
      );

      if (mensagem) {
        mensagem.textContent = texto;
      } else {
        naoEncontrado.textContent = texto;
      }
    } else if (detalhes) {
      detalhes.hidden = false;
      detalhes.textContent = texto;
    }

    console.error("[PUMA]", texto);
  }

  function lerCarrinho() {
    try {
      const dados = JSON.parse(
        localStorage.getItem(CARRINHO) || "[]"
      );

      return Array.isArray(dados) ? dados : [];
    } catch {
      return [];
    }
  }

  function atualizarCarrinho() {
    const total = lerCarrinho().reduce(
      (soma, item) =>
        soma + (Number(item.quantidade) || 0),
      0
    );

    if ($("cartCount")) {
      $("cartCount").textContent = total;
    }
  }

  async function encontrarImagem(item) {
    if (
      window.PUMA_IMAGENS &&
      typeof window.PUMA_IMAGENS.encontrar === "function"
    ) {
      try {
        return await window.PUMA_IMAGENS.encontrar(
          item.arquivo
        );
      } catch (erro) {
        console.warn(
          "Não foi possível localizar a imagem:",
          erro
        );
      }
    }

    if (item.imagem) {
      return item.imagem;
    }

    return item.arquivo || "";
  }

  async function colocarImagem(item, container) {
    if (!container) return;

    const caminho = await encontrarImagem(item);

    if (!caminho) {
      container.textContent = "FOTO NÃO ENCONTRADA";
      return;
    }

    const imagem = document.createElement("img");

    imagem.src = caminho;
    imagem.alt = item.nome || "Produto Puma";
    imagem.loading = "lazy";

    imagem.onerror = () => {
      container.textContent = "FOTO NÃO ENCONTRADA";
    };

    container.replaceChildren(imagem);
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

  /* ======================================
     VALIDAÇÃO DO PRODUTO
  ====================================== */

  if (!produtos.length) {
    mostrarErro(
      "Não foi possível carregar o catálogo Puma. Verifique se colecoes.js está sendo carregado antes de produto.js."
    );
    return;
  }

  if (!id) {
    mostrarErro(
      "Nenhum produto foi selecionado. Volte à coleção e clique em VER DETALHES."
    );
    return;
  }

  if (!produto) {
    mostrarErro(
      "Produto não encontrado. Verifique o ID enviado pelo botão VER DETALHES."
    );
    return;
  }

  const detalhes = $("produtoDetalhes");

  if (!detalhes) {
    console.error(
      "Elemento #produtoDetalhes não encontrado no HTML."
    );
    return;
  }

  /* ======================================
     INFORMAÇÕES
  ====================================== */

  detalhes.hidden = false;

  if ($("produtoNaoEncontrado")) {
    $("produtoNaoEncontrado").hidden = true;
  }

  if ($("secaoRelacionados")) {
    $("secaoRelacionados").hidden = false;
  }

  document.title =
    `${produto.nome} | Puma | Impulse Store`;

  if ($("breadcrumbNome")) {
    $("breadcrumbNome").textContent = produto.nome;
  }

  if ($("produtoDepartamento")) {
    $("produtoDepartamento").textContent =
      `PUMA / ${(produto.departamento || "").toUpperCase()}`;
  }

  if ($("produtoNome")) {
    $("produtoNome").textContent = produto.nome;
  }

  if ($("produtoCategoria")) {
    $("produtoCategoria").textContent =
      produto.categoria || "";
  }

  if ($("produtoPreco")) {
    $("produtoPreco").textContent =
      dinheiro(produto.preco);
  }

  if ($("produtoDescricao")) {
    $("produtoDescricao").textContent =
      produto.descricao ||
      "Conheça este produto da coleção Puma.";
  }

  colocarImagem(
    produto,
    $("produtoImagem")
  );

  /* ======================================
     TAMANHOS
  ====================================== */

  let tamanhoSelecionado = "";
  let quantidade = 1;

  const areaTamanhos = $("produtoTamanhos");

  const tamanhos = Array.isArray(produto.tamanhos)
    ? produto.tamanhos
    : [];

  if (areaTamanhos) {
    areaTamanhos.replaceChildren();

    const opcoes = tamanhos.length
      ? tamanhos
      : ["Único"];

    if (!tamanhos.length) {
      tamanhoSelecionado = "Único";
    }

    opcoes.forEach((tamanho) => {
      const botao = document.createElement("button");

      botao.type = "button";
      botao.textContent = tamanho;

      const selecionado =
        tamanho === tamanhoSelecionado;

      botao.classList.toggle(
        "selecionado",
        selecionado
      );

      botao.setAttribute(
        "aria-pressed",
        String(selecionado)
      );

      botao.addEventListener("click", () => {
        tamanhoSelecionado = tamanho;

        areaTamanhos
          .querySelectorAll("button")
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

        if ($("tamanhoSelecionado")) {
          $("tamanhoSelecionado").textContent =
            `Selecionado: ${tamanho}`;
        }

        if ($("mensagem")) {
          $("mensagem").textContent = "";
        }
      });

      areaTamanhos.appendChild(botao);
    });
  }

  if ($("tamanhoSelecionado")) {
    $("tamanhoSelecionado").textContent =
      tamanhoSelecionado
        ? `Selecionado: ${tamanhoSelecionado}`
        : "Selecione um tamanho";
  }

  /* ======================================
     QUANTIDADE
  ====================================== */

  if ($("quantidade")) {
    $("quantidade").textContent = quantidade;
  }

  if ($("menos")) {
    $("menos").addEventListener("click", () => {
      quantidade = Math.max(1, quantidade - 1);

      if ($("quantidade")) {
        $("quantidade").textContent = quantidade;
      }
    });
  }

  if ($("mais")) {
    $("mais").addEventListener("click", () => {
      if (quantidade >= 99) {
        if ($("mensagem")) {
          $("mensagem").textContent =
            "Limite de 99 unidades por tamanho.";
        }
        return;
      }

      quantidade++;

      if ($("quantidade")) {
        $("quantidade").textContent = quantidade;
      }
    });
  }

  /* ======================================
     ADICIONAR AO CARRINHO
  ====================================== */

  if ($("adicionarCarrinho")) {
    $("adicionarCarrinho").addEventListener(
      "click",
      async () => {
        if (!tamanhoSelecionado) {
          if ($("mensagem")) {
            $("mensagem").textContent =
              "Selecione um tamanho antes de adicionar ao carrinho.";
          }
          return;
        }

        const carrinho = lerCarrinho();

        const existente = carrinho.find((item) =>
          item.id === produto.id &&
          item.tamanho === tamanhoSelecionado
        );

        if (existente) {
          const atual =
            Number(existente.quantidade) || 0;

          if (atual + quantidade > 99) {
            if ($("mensagem")) {
              $("mensagem").textContent =
                "Limite de 99 unidades por tamanho.";
            }
            return;
          }

          existente.quantidade =
            atual + quantidade;
        } else {
          const imagem = await encontrarImagem(
            produto
          );

          carrinho.push({
            id: produto.id,
            nome: produto.nome,
            preco: Number(produto.preco),
            imagem: imagem || "",
            quantidade: quantidade,
            tamanho: tamanhoSelecionado
          });
        }

        try {
          localStorage.setItem(
            CARRINHO,
            JSON.stringify(carrinho)
          );

          if ($("mensagem")) {
            $("mensagem").textContent =
              "Produto adicionado ao carrinho com sucesso!";
          }

          atualizarCarrinho();
        } catch {
          if ($("mensagem")) {
            $("mensagem").textContent =
              "Não foi possível salvar o carrinho.";
          }
        }
      }
    );
  }

  /* ======================================
     PRODUTOS RELACIONADOS
  ====================================== */

  const relacionadosGrid = $("relacionadosGrid");

  if (relacionadosGrid) {
    relacionadosGrid.replaceChildren();

    const relacionados = produtos
      .filter((item) =>
        item.id !== produto.id &&
        item.departamento === produto.departamento
      )
      .slice(0, 4);

    if (relacionados.length < 4) {
      produtos
        .filter((item) =>
          item.id !== produto.id &&
          !relacionados.some(
            (outro) => outro.id === item.id
          )
        )
        .slice(0, 4 - relacionados.length)
        .forEach((item) =>
          relacionados.push(item)
        );
    }

    relacionados.forEach((item) => {
      const card = document.createElement("article");
      card.className = "product";

      const link =
        `produto.html?id=${encodeURIComponent(item.id)}`;

      const linkImagem = document.createElement("a");
      linkImagem.href = link;

      const areaImagem = document.createElement("div");
      areaImagem.className = "image";
      areaImagem.textContent = "CARREGANDO IMAGEM...";

      linkImagem.appendChild(areaImagem);

      const info = document.createElement("div");
      info.className = "info";

      const meta = document.createElement("span");
      meta.className = "meta";
      meta.textContent =
        `PUMA / ${(item.departamento || "").toUpperCase()}`;

      const linkNome = document.createElement("a");
      linkNome.href = link;

      const nome = document.createElement("h3");
      nome.textContent = item.nome;
      linkNome.appendChild(nome);

      const preco = document.createElement("strong");
      preco.className = "price";
      preco.textContent = dinheiro(item.preco);

      const botoes = document.createElement("div");
      botoes.className = "buttons";

      const detalhesLink = document.createElement("a");
      detalhesLink.className = "details";
      detalhesLink.href = link;
      detalhesLink.textContent = "VER DETALHES ↗";

      botoes.appendChild(detalhesLink);

      info.append(
        meta,
        linkNome,
        preco,
        botoes
      );

      card.append(
        linkImagem,
        info
      );

      relacionadosGrid.appendChild(card);

      colocarImagem(item, areaImagem);
    });
  }
});
