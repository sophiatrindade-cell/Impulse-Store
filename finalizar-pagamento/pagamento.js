
/* ==========================================
   IMPULSE STORE
   FINALIZAÇÃO DE PAGAMENTO
========================================== */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  /* ========================================
     CONFIGURAÇÕES
  ======================================== */

  const CHAVE_CARRINHO = "impulse_carrinho";
  const CHAVE_PEDIDOS = "impulse_pedidos";

  const PAGINA_CARRINHO = "../carrinho/carrinho.html";

  const PAGINA_PEDIDO =
    "../acompanhar-pedido/pedido.html";

  const CUPOM_VALIDO = "IMPULSE10";
  const DESCONTO_CUPOM = 0.10;

  const FRETE_ECONOMICO = 0;
  const FRETE_EXPRESSO = 19.90;

  const $ = (id) => document.getElementById(id);

  const lista = $("itensPedido");
  const formulario = $("formPagamento");
  const mensagem = $("mensagem");
  const botaoConfirmar = $("confirmarPedido");

  const subtotalElemento = $("subtotal");
  const descontoElemento = $("desconto");
  const freteElemento = $("valorFrete");
  const totalElemento = $("total");

  const campoCupom = $("cupom");
  const botaoCupom = $("aplicarCupom");
  const mensagemCupom = $("mensagemCupom");

  const campoCEP = $("cep");
  const campoEstado = $("estado");

  let cupomAplicado = "";
  let pedidoEmProcessamento = false;

  /* ========================================
     FUNÇÕES UTILITÁRIAS
  ======================================== */

  function moeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function lerJSON(chave, padrao) {
    try {
      const texto = localStorage.getItem(chave);

      if (texto === null) return padrao;

      const dados = JSON.parse(texto);

      return dados ?? padrao;
    } catch {
      return padrao;
    }
  }

  function normalizarPreco(valor) {
    if (typeof valor === "number") {
      return Number.isFinite(valor)
        ? Math.max(0, valor)
        : 0;
    }

    const texto = String(valor ?? "0")
      .replace(/[^\d,.-]/g, "");

    let numero;

    if (texto.includes(",")) {
      numero = Number(
        texto.replace(/\./g, "").replace(",", ".")
      );
    } else {
      numero = Number(texto);
    }

    return Number.isFinite(numero)
      ? Math.max(0, numero)
      : 0;
  }

  function arredondar(valor) {
    return Math.round(
      (valor + Number.EPSILON) * 100
    ) / 100;
  }

  function obterCarrinho() {
    const dados = lerJSON(CHAVE_CARRINHO, []);

    return Array.isArray(dados) ? dados : [];
  }

  function normalizarItens(carrinho) {
    return carrinho
      .filter(
        (item) => item && typeof item === "object"
      )
      .map((item) => ({
        id: String(item.id ?? ""),
        nome: String(
          item.nome ?? item.name ?? "Produto"
        ),
        preco: normalizarPreco(
          item.preco ?? item.price
        ),
        quantidade: Math.min(
          99,
          Math.max(
            1,
            Math.floor(
              Number(
                item.quantidade ?? item.qtd ?? 1
              ) || 1
            )
          )
        ),
        tamanho: String(item.tamanho ?? ""),
        foto: String(
          item.foto ?? item.imagem ?? ""
        )
      }))
      .filter(
        (item) => item.id && item.preco > 0
      );
  }

  /* ========================================
     CARREGAR PRODUTOS
  ======================================== */

  const itens = normalizarItens(
    obterCarrinho()
  );

  function calcularSubtotal() {
    return arredondar(
      itens.reduce(
        (soma, item) =>
          soma + item.preco * item.quantidade,
        0
      )
    );
  }

  function obterFrete() {
    const selecionado = document.querySelector(
      'input[name="frete"]:checked'
    );

    return selecionado?.value === "expresso"
      ? FRETE_EXPRESSO
      : FRETE_ECONOMICO;
  }

  function obterTipoFrete() {
    const selecionado = document.querySelector(
      'input[name="frete"]:checked'
    );

    return selecionado?.value === "expresso"
      ? "Entrega expressa"
      : "Entrega econômica";
  }

  function calcularValores() {
    const subtotal = calcularSubtotal();

    const desconto = cupomAplicado === CUPOM_VALIDO
      ? arredondar(
          subtotal * DESCONTO_CUPOM
        )
      : 0;

    const frete = obterFrete();

    const total = arredondar(
      subtotal - desconto + frete
    );

    return {
      subtotal,
      desconto,
      frete,
      total
    };
  }

  /* ========================================
     RESUMO DOS PRODUTOS
  ======================================== */

  function renderizarItens() {
    lista.replaceChildren();

    if (itens.length === 0) {
      const vazio = document.createElement("p");
      vazio.className = "vazio";

      vazio.textContent =
        "Seu carrinho está vazio. Adicione produtos antes de finalizar a compra.";

      const voltar = document.createElement("a");
      voltar.href = PAGINA_CARRINHO;
      voltar.textContent = "VOLTAR AO CARRINHO ↗";

      vazio.appendChild(
        document.createElement("br")
      );

      vazio.appendChild(voltar);
      lista.appendChild(vazio);

      botaoConfirmar.disabled = true;
      return;
    }

    itens.forEach((item) => {
      const linha = document.createElement("div");
      linha.className = "item";

      const descricao = document.createElement("div");

      const nome = document.createElement("strong");
      nome.textContent = item.nome;

      const detalhe = document.createElement("small");

      detalhe.textContent =
        `Qtd: ${item.quantidade}` +
        (
          item.tamanho
            ? ` • Tam: ${item.tamanho}`
            : ""
        );

      descricao.append(nome, detalhe);

      const preco = document.createElement("strong");

      preco.textContent = moeda(
        item.preco * item.quantidade
      );

      linha.append(descricao, preco);
      lista.appendChild(linha);
    });
  }

  /* ========================================
     ATUALIZAR VALORES
  ======================================== */

  function atualizarResumo() {
    const valores = calcularValores();

    subtotalElemento.textContent = moeda(
      valores.subtotal
    );

    descontoElemento.textContent =
      valores.desconto > 0
        ? `− ${moeda(valores.desconto)}`
        : moeda(0);

    freteElemento.textContent =
      valores.frete === 0
        ? "GRÁTIS"
        : moeda(valores.frete);

    totalElemento.textContent = moeda(
      valores.total
    );
  }

  /* ========================================
     CUPOM DE DESCONTO
  ======================================== */

  function aplicarCupom() {
    const codigo = campoCupom.value
      .trim()
      .toUpperCase();

    if (!codigo) {
      cupomAplicado = "";

      mensagemCupom.textContent =
        "Digite um cupom de desconto.";

      atualizarResumo();
      return;
    }

    if (codigo === CUPOM_VALIDO) {
      cupomAplicado = CUPOM_VALIDO;

      campoCupom.value = CUPOM_VALIDO;

      mensagemCupom.textContent =
        "Cupom aplicado! Você ganhou 10% de desconto.";
    } else {
      cupomAplicado = "";

      mensagemCupom.textContent =
        "Cupom inválido ou indisponível.";
    }

    atualizarResumo();
  }

  botaoCupom.addEventListener(
    "click",
    aplicarCupom
  );

  campoCupom.addEventListener(
    "keydown",
    (evento) => {
      if (evento.key === "Enter") {
        evento.preventDefault();
        aplicarCupom();
      }
    }
  );

  campoCupom.addEventListener(
    "input",
    () => {
      const digitado = campoCupom.value
        .trim()
        .toUpperCase();

      if (
        cupomAplicado &&
        digitado !== cupomAplicado
      ) {
        cupomAplicado = "";
        mensagemCupom.textContent =
          "Cupom removido. Clique em aplicar para validar novamente.";
        atualizarResumo();
      }
    }
  );

  /* ========================================
     ALTERAÇÃO DO FRETE
  ======================================== */

  document.querySelectorAll(
    'input[name="frete"]'
  ).forEach((opcao) => {
    opcao.addEventListener(
      "change",
      atualizarResumo
    );
  });

  /* ========================================
     MÁSCARA DO CEP
  ======================================== */

  campoCEP.addEventListener("input", () => {
    const numeros = campoCEP.value
      .replace(/\D/g, "")
      .slice(0, 8);

    campoCEP.value = numeros.length > 5
      ? `${numeros.slice(0, 5)}-${numeros.slice(5)}`
      : numeros;
  });

  campoEstado.addEventListener(
    "input",
    () => {
      campoEstado.value = campoEstado.value
        .replace(/[^a-zA-Z]/g, "")
        .toUpperCase()
        .slice(0, 2);
    }
  );

  /* ========================================
     VALIDAÇÃO DOS DADOS
  ======================================== */

  function obterDadosEntrega() {
    return {
      cep: campoCEP.value.replace(/\D/g, ""),
      endereco: $("endereco").value.trim(),
      numero: $("numero").value.trim(),
      complemento: $("complemento").value.trim(),
      bairro: $("bairro").value.trim(),
      cidade: $("cidade").value.trim(),
      estado: campoEstado.value
        .trim()
        .toUpperCase()
    };
  }

  function validarEntrega(entrega) {
    if (!/^\d{8}$/.test(entrega.cep)) {
      mensagem.textContent =
        "Digite um CEP válido com 8 números.";
      campoCEP.focus();
      return false;
    }

    const estadosValidos = [
      "AC", "AL", "AP", "AM", "BA", "CE",
      "DF", "ES", "GO", "MA", "MT", "MS",
      "MG", "PA", "PB", "PR", "PE", "PI",
      "RJ", "RN", "RS", "RO", "RR", "SC",
      "SP", "SE", "TO"
    ];

    if (!estadosValidos.includes(entrega.estado)) {
      mensagem.textContent =
        "Informe uma UF brasileira válida.";
      campoEstado.focus();
      return false;
    }

    return true;
  }

  /* ========================================
     CRIAR NÚMERO DO PEDIDO
  ======================================== */

  function gerarNumeroPedido() {
    const data = Date.now();

    const aleatorio = Math.floor(
      Math.random() * 9000
    ) + 1000;

    return `IMP-${data}-${aleatorio}`;
  }

  /* ========================================
     FINALIZAR COMPRA
  ======================================== */

  formulario.addEventListener(
    "submit",
    (evento) => {
      evento.preventDefault();

      if (pedidoEmProcessamento) return;

      mensagem.textContent = "";

      if (itens.length === 0) {
        mensagem.textContent =
          "Seu carrinho está vazio.";
        return;
      }

      if (!formulario.reportValidity()) {
        return;
      }

      const entrega = obterDadosEntrega();

      if (!validarEntrega(entrega)) {
        return;
      }

      const pagamentoSelecionado =
        document.querySelector(
          'input[name="pagamento"]:checked'
        );

      if (!pagamentoSelecionado) {
        mensagem.textContent =
          "Escolha uma forma de pagamento.";
        return;
      }

      const valores = calcularValores();

      const pedido = {
        numero: gerarNumeroPedido(),
        data: new Date().toISOString(),

        status: "Pedido confirmado",

        pagamento: pagamentoSelecionado.value,

        cliente: {
          nome: $("nome").value.trim(),
          email: $("email").value.trim()
        },

        entrega,

        tipoFrete: obterTipoFrete(),

        frete: valores.frete,

        cupom: cupomAplicado,

        desconto: valores.desconto,

        itens: itens.map((item) => ({
          ...item
        })),

        subtotal: valores.subtotal,

        total: valores.total,

        demonstrativo: true
      };

      pedidoEmProcessamento = true;
      botaoConfirmar.disabled = true;

      try {
        const dadosPedidos = lerJSON(
          CHAVE_PEDIDOS,
          []
        );

        const historico = Array.isArray(dadosPedidos)
          ? dadosPedidos
          : [];

        historico.unshift(pedido);

        // Primeiro salva o pedido.
        localStorage.setItem(
          CHAVE_PEDIDOS,
          JSON.stringify(historico)
        );

        // Depois esvazia o carrinho.
        try {
          localStorage.removeItem(
            CHAVE_CARRINHO
          );
        } catch (erro) {
          console.warn(
            "Pedido salvo, mas não foi possível limpar o carrinho:",
            erro
          );
        }

        // Remove o resumo temporário.
        try {
          sessionStorage.removeItem(
            "impulse_checkout"
          );
        } catch (erro) {
          console.warn(
            "Não foi possível limpar o checkout temporário:",
            erro
          );
        }

        // Abre o acompanhamento do pedido.
        window.location.href =
          PAGINA_PEDIDO +
          "?numero=" +
          encodeURIComponent(pedido.numero);

      } catch (erro) {
        console.error(
          "Erro ao salvar pedido:",
          erro
        );

        mensagem.textContent =
          "Não foi possível salvar o pedido. Tente novamente.";

        pedidoEmProcessamento = false;
        botaoConfirmar.disabled = false;
      }
    }
  );

  /* ========================================
     INICIALIZAÇÃO
  ======================================== */

  renderizarItens();
  atualizarResumo();
});
