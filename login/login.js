
document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  const formulario = document.getElementById("form-login");
  const email = document.getElementById("email");
  const senha = document.getElementById("senha");
  const mensagem = document.getElementById("mensagem");
  const mostrarSenha = document.getElementById("mostrarSenha");

  if (!formulario || !email || !senha || !mensagem) {
    console.error("Elementos do formulário de login não encontrados.");
    return;
  }

  // MOSTRAR OU ESCONDER SENHA
  if (mostrarSenha) {
    mostrarSenha.addEventListener("click", function () {
      const senhaVisivel = senha.type === "text";

      senha.type = senhaVisivel ? "password" : "text";
      mostrarSenha.textContent = senhaVisivel
        ? "Mostrar"
        : "Ocultar";

      mostrarSenha.setAttribute(
        "aria-label",
        senhaVisivel ? "Mostrar senha" : "Ocultar senha"
      );
    });
  }

  // LOGIN DEMONSTRATIVO
  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const emailDigitado = email.value.trim().toLowerCase();
    const senhaDigitada = senha.value;

    mensagem.textContent = "";

    if (!emailDigitado || !senhaDigitada) {
      mensagem.textContent = "Preencha todos os campos.";
      return;
    }

    if (!email.checkValidity()) {
      mensagem.textContent = "Digite um e-mail válido.";
      return;
    }

    // Apenas uma simulação para o projeto escolar.
    // Não verifica a senha nem autentica uma conta real.
    // Não armazena a senha.
    const sessao = {
      email: emailDigitado,
      entradaEm: new Date().toISOString()
    };

    try {
      sessionStorage.setItem(
        "impulse_sessao_demo",
        JSON.stringify(sessao)
      );

      window.location.href = "../perfil/perfil.html";
    } catch (erro) {
      mensagem.textContent =
        "Não foi possível iniciar a sessão demonstrativa.";
      console.error(erro);
    }
  });
});
