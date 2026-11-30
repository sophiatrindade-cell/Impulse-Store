
document.addEventListener("DOMContentLoaded", function () {

    // ELEMENTOS

    const etapaEmail = document.getElementById("etapaEmail");
    const etapaCodigo = document.getElementById("etapaCodigo");
    const etapaSenha = document.getElementById("etapaSenha");

    const formEmail = document.getElementById("formEmail");
    const formCodigo = document.getElementById("formCodigo");
    const formSenha = document.getElementById("formSenha");

    const email = document.getElementById("email");
    const codigo = document.getElementById("codigo");

    const novaSenha = document.getElementById("novaSenha");
    const confirmarSenha = document.getElementById("confirmarSenha");

    const mensagemEmail = document.getElementById("mensagemEmail");
    const mensagemCodigo = document.getElementById("mensagemCodigo");
    const mensagemSenha = document.getElementById("mensagemSenha");

    const emailDestino = document.getElementById("emailDestino");
    const codigoExibido = document.getElementById("codigoExibido");

    const indicador1 = document.getElementById("indicador1");
    const indicador2 = document.getElementById("indicador2");
    const indicador3 = document.getElementById("indicador3");

    let codigoGerado = "";
    let codigoExpiraEm = 0;
    let tentativas = 0;

    // MUDAR ETAPA

    function mostrarEtapa(numero) {

        etapaEmail.hidden = numero !== 1;
        etapaCodigo.hidden = numero !== 2;
        etapaSenha.hidden = numero !== 3;

        indicador1.classList.toggle("ativa", numero >= 1);
        indicador2.classList.toggle("ativa", numero >= 2);
        indicador3.classList.toggle("ativa", numero >= 3);

    }

    // GERAR CÓDIGO DE TESTE

    function gerarCodigo() {

        codigoGerado = String(
            Math.floor(100000 + Math.random() * 900000)
        );

        // Válido por 5 minutos
        codigoExpiraEm = Date.now() + 5 * 60 * 1000;

        tentativas = 0;

        codigoExibido.textContent = codigoGerado;
        codigo.value = "";
        mensagemCodigo.textContent = "";

    }

    // ETAPA 1: E-MAIL

    formEmail.addEventListener("submit", function (evento) {

        evento.preventDefault();

        if (!email.value.trim() || !email.checkValidity()) {
            mensagemEmail.textContent = "Digite um e-mail válido.";
            return;
        }

        emailDestino.textContent = email.value.trim();

        gerarCodigo();

        mostrarEtapa(2);
        codigo.focus();

    });

    // FORMATAR CÓDIGO

    codigo.addEventListener("input", function () {

        codigo.value = codigo.value
            .replace(/\D/g, "")
            .slice(0, 6);

    });

    // ETAPA 2: VERIFICAR CÓDIGO

    formCodigo.addEventListener("submit", function (evento) {

        evento.preventDefault();

        if (Date.now() > codigoExpiraEm) {

            mensagemCodigo.textContent =
                "O código expirou. Gere outro código.";

            return;
        }

        if (tentativas >= 5) {

            mensagemCodigo.textContent =
                "Muitas tentativas. Gere outro código.";

            return;
        }

        if (codigo.value !== codigoGerado) {

            tentativas++;

            mensagemCodigo.textContent =
                "Código incorreto. Tente novamente.";

            return;
        }

        codigoGerado = "";
        mostrarEtapa(3);
        novaSenha.focus();

    });

    // REENVIAR CÓDIGO

    document.getElementById("reenviarCodigo")
        .addEventListener("click", function () {

            gerarCodigo();

            mensagemCodigo.textContent =
                "Novo código de teste gerado!";

        });

    // ALTERAR E-MAIL

    document.getElementById("alterarEmail")
        .addEventListener("click", function () {

            codigoGerado = "";
            mostrarEtapa(1);
            email.focus();

        });

    // MOSTRAR / ESCONDER SENHA

    document.querySelectorAll(".mostrar-senha")
        .forEach(function (botao) {

            botao.addEventListener("click", function () {

                const campo = document.getElementById(
                    botao.dataset.campo
                );

                const visivel = campo.type === "text";

                campo.type = visivel ? "password" : "text";

                botao.textContent =
                    visivel ? "Mostrar" : "Ocultar";

            });

        });

    // ETAPA 3: NOVA SENHA

    formSenha.addEventListener("submit", function (evento) {

        evento.preventDefault();

        if (novaSenha.value.length < 6) {

            mensagemSenha.textContent =
                "A senha precisa ter pelo menos 6 caracteres.";

            return;
        }

        if (novaSenha.value !== confirmarSenha.value) {

            mensagemSenha.textContent =
                "As senhas não são iguais.";

            return;
        }

        // SIMULAÇÃO ESCOLAR:
        // A senha não é alterada em uma conta real.

        mensagemSenha.textContent =
            "Simulação concluída! Voltando ao login...";

        novaSenha.value = "";
        confirmarSenha.value = "";

        setTimeout(function () {
            window.location.href = "../login/login.html";
        }, 1500);

    });

});
