document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('formLoginAdm');
  const inputEmail = document.getElementById('email');
  const inputSenha = document.getElementById('senha');
  const btnMostrarSenha = document.getElementById('btnMostrarSenha');
  const mensagemErro = document.getElementById('mensagemErro');

  // 1. Mostrar / Ocultar senha
  if (btnMostrarSenha && inputSenha) {
    btnMostrarSenha.addEventListener('click', () => {
      if (inputSenha.type === 'password') {
        inputSenha.type = 'text';
        btnMostrarSenha.textContent = '◉';
        btnMostrarSenha.setAttribute('aria-label', 'Ocultar senha');
      } else {
        inputSenha.type = 'password';
        btnMostrarSenha.textContent = '◎';
        btnMostrarSenha.setAttribute('aria-label', 'Mostrar senha');
      }
    });
  }

  // 2. Envio do formulário de login para a API
  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      // Esconde mensagem de erro anterior usando a classe do seu CSS
      if (mensagemErro) {
        mensagemErro.classList.remove('visivel');
      }

      const email = inputEmail.value.trim();
      const senha = inputSenha.value;

      try {
        const resposta = await fetch('/api/v1/rh/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, senha })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
          if (mensagemErro) {
            mensagemErro.textContent = dados.erro || 'E-mail ou senha incorretos.';
            mensagemErro.classList.add('visivel');
          }
          return;
        }

        // Salva o token JWT e os dados do usuário RH
        localStorage.setItem('lobios_token', dados.token);
        localStorage.setItem('lobios_usuario', JSON.stringify(dados.usuario));

        // Redireciona para o painel administrativo
        window.location.href = 'chamadas.html';

      } catch (erro) {
        console.error('Erro na requisição de login:', erro);
        if (mensagemErro) {
          mensagemErro.textContent = 'Erro ao conectar com o servidor. Tente novamente.';
          mensagemErro.classList.add('visivel');
        }
      }
    });
  }
});