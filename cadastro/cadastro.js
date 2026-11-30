
document.addEventListener("DOMContentLoaded", function () {

    // ======================================
    // ELEMENTOS DO FORMULÁRIO
    // ======================================

    const formulario = document.getElementById("form-cadastro");

    const campoNome = document.getElementById("nome");
    const campoCpf = document.getElementById("cpf");
    const campoEmail = document.getElementById("email");
    const campoSenha = document.getElementById("senha");

    const mensagem = document.getElementById("mensagem");
    const mostrarSenha = document.getElementById("mostrarSenha");


    // ======================================
    // FORMATAÇÃO AUTOMÁTICA DO CPF
    // ======================================

    campoCpf.addEventListener("input", function () {

        let cpf = campoCpf.value.replace(/\D/g, "").slice(0, 11);

        cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2");
        cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2");
        cpf = cpf.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

        campoCpf.value = cpf;

    });


    // ======================================
    // MOSTRAR OU ESCONDER SENHA
    // ======================================

    mostrarSenha.addEventListener("click", function () {

        const senhaVisivel = campoSenha.type === "text";

        campoSenha.type = senhaVisivel ? "password" : "text";

        mostrarSenha.textContent =
            senhaVisivel ? "Mostrar" : "Ocultar";

        mostrarSenha.setAttribute(
            "aria-label",
            senhaVisivel ? "Mostrar senha" : "Ocultar senha"
        );

    });


    // ======================================
    // VALIDAÇÃO DOS CAMPOS
    // ======================================

    formulario.addEventListener("submit", function (evento) {

        evento.preventDefault();

        const nome = campoNome.value.trim();
        const cpf = campoCpf.value.replace(/\D/g, "");
        const email = campoEmail.value.trim();
        const senha = campoSenha.value;

        mensagem.textContent = "";

        // VERIFICAR CAMPOS VAZIOS
        if (
            nome === "" ||
            cpf === "" ||
            email === "" ||
            senha === ""
        ) {

            mensagem.textContent = "Preencha todos os campos.";
            return;

        }

        // VERIFICAR CPF
        if (cpf.length !== 11) {

            mensagem.textContent =
                "O CPF precisa ter 11 números.";
            return;

        }

        // VERIFICAR SENHA
        if (senha.length < 6) {

            mensagem.textContent =
                "A senha precisa ter pelo menos 6 caracteres.";
            return;

        }

        // ======================================
        // CADASTRO SIMULADO
        // ======================================

        // Projeto escolar:
        // nenhum dado pessoal é salvo.
        // Após preencher os campos, o usuário
        // é direcionado para a página de login.

        mensagem.textContent =
            "Cadastro simulado com sucesso!";

        window.location.href =
            "../login/login.html";

    });

});
