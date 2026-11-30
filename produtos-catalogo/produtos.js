
document.addEventListener("DOMContentLoaded", () => {
  const grid = document.querySelector("#productGrid");
  const busca = document.querySelector("#search");
  const contador = document.querySelector("#resultCount");
  const vazio = document.querySelector("#emptyState");
  const botoes = [...document.querySelectorAll("[data-brand]")];
  const contadorCarrinho = document.querySelector("#contadorCarrinho");

  let marcaAtiva = "Todas";

  function normalizar(texto) {
    return String(texto)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function atualizarContadorCarrinho() {
    try {
      const itens = JSON.parse(
        localStorage.getItem("impulse_carrinho") || "[]"
      );

      contadorCarrinho.textContent = Array.isArray(itens)
        ? itens.reduce(
            (soma, item) => soma + (Number(item.quantidade) || 1),
            0
          )
        : 0;
    } catch {
      contadorCarrinho.textContent = "0";
    }
  }

  function renderizar() {
    const termo = normalizar(busca.value.trim());

    const lista = PRODUTOS_IMPULSE.filter(produto => {
      const correspondeMarca =
        marcaAtiva === "Todas" || produto.marca === marcaAtiva;

      const correspondeBusca = normalizar(
        `${produto.nome} ${produto.marca} ${produto.categoria}`
      ).includes(termo);

      return correspondeMarca && correspondeBusca;
    });

    grid.replaceChildren();

    lista.forEach(produto => {
      const card = document.createElement("article");
      card.className = "product-card";

      const foto = document.createElement("div");
      foto.className = "product-image";

      const img = document.createElement("img");
      img.src = "../imagens/" + produto.foto;
      img.alt = produto.nome;
      img.loading = "lazy";

      img.addEventListener("error", () => {
        foto.replaceChildren();

        const alternativa = document.createElement("span");
        alternativa.className = "image-fallback";
        alternativa.textContent = produto.marca.toUpperCase();

        foto.appendChild(alternativa);
      }, { once: true });

      foto.appendChild(img);

      const info = document.createElement("div");
      info.className = "product-info";

      const marca = document.createElement("small");
      marca.textContent = produto.marca.toUpperCase();

      const titulo = document.createElement("h3");
      titulo.textContent = produto.nome;

      const preco = document.createElement("strong");
      preco.textContent = formatarMoedaImpulse(produto.preco);

      const link = document.createElement("a");
      link.href = "../produto-detalhe/produto.html?id=" +
        encodeURIComponent(produto.id);
      link.textContent = "VER DETALHES ↗";
      link.setAttribute(
        "aria-label",
        "Ver detalhes de " + produto.nome
      );

      info.append(marca, titulo, preco, link);
      card.append(foto, info);
      grid.appendChild(card);
    });

    contador.textContent =
      `${lista.length} produto${lista.length !== 1 ? "s" : ""} ` +
      `encontrado${lista.length !== 1 ? "s" : ""}`;

    vazio.hidden = lista.length !== 0;
  }

  busca.addEventListener("input", renderizar);

  botoes.forEach(botao => {
    botao.addEventListener("click", () => {
      marcaAtiva = botao.dataset.brand;

      botoes.forEach(outro => {
        const ativo = outro === botao;
        outro.classList.toggle("active", ativo);
        outro.setAttribute("aria-pressed", String(ativo));
      });

      renderizar();
    });
  });

  // Recebe a pesquisa enviada pela Home ou pelo carrinho.
  const parametros = new URLSearchParams(window.location.search);
  const termoURL = parametros.get("busca");

  if (termoURL) {
    busca.value = termoURL;
  }

  atualizarContadorCarrinho();
  renderizar();

  window.addEventListener("pageshow", atualizarContadorCarrinho);

  window.addEventListener("storage", evento => {
    if (evento.key === "impulse_carrinho") {
      atualizarContadorCarrinho();
    }
  });
});
