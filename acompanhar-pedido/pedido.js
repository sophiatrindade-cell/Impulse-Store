
/* ==========================================
   IMPULSE STORE
   ACOMPANHAMENTO DE PEDIDOS
========================================== */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const CHAVE_PEDIDOS = "impulse_pedidos";

  const $ = (id) => document.getElementById(id);

  const resultado = $("resultado");
  const semPedido = $("semPedido");
  const campoBusca = $("numeroBusca");
  const mensagemBusca = $("mensagemBusca");
  const historico = $("historico");

  /* ========================================
     FUNÇÕES UTILITÁRIAS
  ======================================== */

  function obterPedidos() {
    try {
      const dados = JSON.parse(
        localStorage.getItem(CHAVE_PEDIDOS) || "[]"
      );

      return Array.isArray(dados) ? dados : [];
    } catch (erro) {
      console.error(
        "Erro ao carregar pedidos:",
        erro
      );

      return [];
    }
  }

  function formatarMoeda(valor) {
    const numero = Number(valor);

    return (
      Number.isFinite(numero) ? numero : 0
    ).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function texto(id, valor) {
    const elemento = $(id);

    if (elemento) {
      elemento.textContent = String(valor ?? "");
    }
  }

  function formatarData(valor) {
    const data = new Date(valor);

    if (Number.isNaN(data.getTime())) {
      return "Data não disponível";
    }

    return data.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function numeroSeguro(valor) {
    const numero = Number(valor);

    return Number.isFinite(numero)
      ? Math.max(0, numero)
      : 0;
  }

  /* ========================================
     CARREGAR PEDIDOS
  ======================================== */

  let pedidos = obterPedidos();

  function atualizarPedidos() {
    pedidos = obterPedidos();
  }

  /* ========================================
     VALORES DO PEDIDO
  ======================================== */

  function calcularSubtotal(pedido) {
    if (pedido.subtotal !== undefined) {
      return numeroSeguro(pedido.subtotal);
    }

    const itens = Array.isArray(pedido.itens)
      ? pedido.itens
      : [];

    return itens.reduce((soma, item) => {
      const preco = numeroSeguro(item.preco);
      const quantidade = Math.max(
        1,
        Math.floor(Number(item.quantidade) || 1)
      );

      return soma + preco * quantidade;
    }, 0);
  }

  function atualizarValores(pedido) {
    const subtotal = calcularSubtotal(pedido);

    const desconto = numeroSeguro(
      pedido.desconto
    );

    const frete = numeroSeguro(
      pedido.frete
    );

    const total = pedido.total !== undefined
      ? numeroSeguro(pedido.total)
      : Math.max(0, subtotal - desconto + frete);

    texto(
      "subtotalPedido",
      formatarMoeda(subtotal)
    );

    texto(
      "descontoPedido",
      desconto > 0
        ? `− ${formatarMoeda(desconto)}`
        : formatarMoeda(0)
    );

    texto(
      "fretePedido",
      frete === 0
        ? "GRÁTIS"
        : formatarMoeda(frete)
    );

    texto(
      "valorTotal",
      formatarMoeda(total)
    );
  }

  /* ========================================
     STATUS DO PEDIDO
  ======================================== */

  const etapasStatus = [
    "Pedido confirmado",
    "Em preparação",
    "Enviado",
    "Entregue"
  ];

  function atualizarStatus(pedido) {
    const status = String(
      pedido.status || "Pedido confirmado"
    ).trim();

    texto("statusPedido", status.toUpperCase());

    const indiceAtual = etapasStatus.findIndex(
      (etapa) =>
        etapa.toLowerCase() === status.toLowerCase()
    );

    const etapas = document.querySelectorAll(
      ".etapas .etapa"
    );

    etapas.forEach((etapa, indice) => {
      const concluida =
        indiceAtual >= 0 && indice <= indiceAtual;

      etapa.classList.toggle(
        "ativa",
        concluida
      );

      const circulo = etapa.querySelector(
        ".circulo"
      );

      if (circulo) {
        circulo.textContent = concluida
          ? "✓"
          : String(indice + 1);
      }
    });

    const confirmacao = document.querySelector(
      ".confirmacao"
    );

    if (confirmacao) {
      const titulo = confirmacao.querySelector("h2");

      if (titulo) {
        titulo.textContent =
          status.toLowerCase() === "pedido confirmado"
            ? "PEDIDO CONFIRMADO!"
            : `STATUS: ${status.toUpperCase()}`;
      }
    }
  }

  /* ========================================
     ENDEREÇO DE ENTREGA
  ======================================== */

  function formatarEndereco(entrega) {
    if (!entrega || typeof entrega !== "object") {
      return "Endereço não informado";
    }

    const endereco = [
      entrega.endereco,
      entrega.numero,
      entrega.complemento,
      entrega.bairro,
      entrega.cidade,
      entrega.estado
    ]
      .filter(Boolean)
      .join(", ");

    const cep = String(entrega.cep || "")
      .replace(/\D/g, "");

    const cepFormatado = cep.length === 8
      ? `${cep.slice(0, 5)}-${cep.slice(5)}`
      : cep;

    return [
      endereco,
      cepFormatado ? `CEP: ${cepFormatado}` : ""
    ]
      .filter(Boolean)
      .join(" — ") || "Endereço não informado";
  }

  /* ========================================
     PRODUTOS DO PEDIDO
  ======================================== */

  function renderizarProdutos(pedido) {
    const lista = $("produtosPedido");

    if (!lista) return;

    lista.replaceChildren();

    const itens = Array.isArray(pedido.itens)
      ? pedido.itens
      : [];

    if (itens.length === 0) {
      const vazio = document.createElement("p");

      vazio.className = "descricao";
      vazio.textContent =
        "Nenhum produto registrado neste pedido.";

      lista.appendChild(vazio);
      return;
    }

    itens.forEach((item) => {
      const linha = document.createElement("div");
      linha.className = "produto";

      const descricao = document.createElement("div");

      const nome = document.createElement("strong");
      nome.textContent = String(
        item.nome || "Produto"
      );

      const detalhe = document.createElement("small");

      const quantidade = Math.max(
        1,
        Math.floor(Number(item.quantidade) || 1)
      );

      detalhe.textContent =
        `Quantidade: ${quantidade}` +
        (
          item.tamanho
            ? ` • Tamanho: ${item.tamanho}`
            : ""
        );

      descricao.append(nome, detalhe);

      const preco = document.createElement("strong");

      preco.textContent = formatarMoeda(
        numeroSeguro(item.preco) * quantidade
      );

      linha.append(descricao, preco);

      lista.appendChild(linha);
    });
  }

  /* ========================================
     EXIBIR PEDIDO
  ======================================== */

  function exibirPedido(pedido) {
    if (!pedido) return;

    resultado.hidden = false;
    semPedido.hidden = true;

    mensagemBusca.textContent = "";

    texto("numeroPedido", pedido.numero);

    texto(
      "dataPedido",
      `Realizado em ${formatarData(pedido.data)}`
    );

    atualizarStatus(pedido);

    const cliente = pedido.cliente || {};

    texto(
      "cliente",
      [
        cliente.nome,
        cliente.email
      ]
        .filter(Boolean)
        .join(" — ") || "Não informado"
    );

    texto(
      "enderecoEntrega",
      formatarEndereco(pedido.entrega)
    );

    texto(
      "tipoEntrega",
      pedido.tipoFrete || "Entrega econômica"
    );

    texto(
      "formaPagamento",
      pedido.pagamento || "Não informado"
    );

    texto(
      "cupomPedido",
      pedido.cupom || "Nenhum cupom aplicado"
    );

    renderizarProdutos(pedido);
    atualizarValores(pedido);

    campoBusca.value = String(
      pedido.numero || ""
    );

    // Atualiza a URL sem recarregar a página.
    const url = new URL(window.location.href);

    url.searchParams.set(
      "numero",
      String(pedido.numero)
    );

    window.history.replaceState(
      null,
      "",
      url.toString()
    );
  }

  /* ========================================
     BUSCAR PEDIDO
  ======================================== */

  function buscarPedido(numero) {
    const codigo = String(numero || "")
      .trim()
      .toUpperCase();

    if (!codigo) {
      resultado.hidden = true;
      semPedido.hidden = false;

      mensagemBusca.textContent =
        "Digite o número do pedido para pesquisar.";

      return;
    }

    atualizarPedidos();

    const pedido = pedidos.find(
      (item) =>
        String(item.numero || "")
          .trim()
          .toUpperCase() === codigo
    );

    if (!pedido) {
      resultado.hidden = true;
      semPedido.hidden = false;

      mensagemBusca.textContent =
        "Pedido não encontrado neste navegador.";

      return;
    }

    exibirPedido(pedido);
  }

  $("buscarPedido").addEventListener(
    "click",
    () => {
      buscarPedido(campoBusca.value);
    }
  );

  campoBusca.addEventListener(
    "keydown",
    (evento) => {
      if (evento.key === "Enter") {
        evento.preventDefault();
        buscarPedido(campoBusca.value);
      }
    }
  );

  /* ========================================
     HISTÓRICO DE PEDIDOS
  ======================================== */

  function renderizarHistorico() {
    atualizarPedidos();

    historico.replaceChildren();

    if (pedidos.length === 0) {
      const vazio = document.createElement("p");

      vazio.className = "descricao";
      vazio.textContent =
        "Você ainda não possui pedidos salvos neste navegador.";

      historico.appendChild(vazio);
      return;
    }

    pedidos.forEach((pedido) => {
      const botao = document.createElement("button");

      botao.type = "button";
      botao.className = "historico-item";

      const numero = document.createElement("strong");
      numero.textContent = String(
        pedido.numero || "Pedido"
      );

      const detalhes = document.createElement("small");

      detalhes.textContent =
        `${formatarData(pedido.data)} • ` +
        `${formatarMoeda(pedido.total)}`;

      botao.append(numero, detalhes);

      botao.addEventListener(
        "click",
        () => exibirPedido(pedido)
      );

      historico.appendChild(botao);
    });
  }

  /* ========================================
     SINCRONIZAÇÃO
  ======================================== */

  window.addEventListener("storage", (evento) => {
    if (evento.key === CHAVE_PEDIDOS) {
      renderizarHistorico();
    }
  });

  /* ========================================
     INICIALIZAÇÃO
  ======================================== */

  renderizarHistorico();

  const parametros = new URLSearchParams(
    window.location.search
  );

  const numeroURL = parametros.get("numero");

  if (numeroURL) {
    buscarPedido(numeroURL);
  }
});
