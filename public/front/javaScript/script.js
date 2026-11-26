/* Funções globais seguras para todas as páginas */
function contadorDescricao() {
    const campo = document.getElementById('descricao');
    const contador = document.getElementById('contadorDescricao');
    if (campo && contador) {
        contador.textContent = campo.value.length;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // 1. Menu mobile (executa apenas se existir na página)
    const botaoMobile = document.getElementById("botao-mobile");
    const menu = document.getElementById("menu");

    if (botaoMobile && menu) {
        botaoMobile.addEventListener("click", function () {
            menu.classList.toggle("aberto");
        });

        menu.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                menu.classList.remove("aberto");
            });
        });
    }

    // 2. Seleção antiga de cartões (executa apenas se existir)
    const cartoes = document.querySelectorAll(".cartao-opcao");
    const areaContinuar = document.getElementById("area-continuar");
    const tipoSelecionado = document.getElementById("tipo-selecionado");
    const botaoContinuar = document.getElementById("botao-continuar");
    let escolha = "";

    if (cartoes.length > 0 && areaContinuar && tipoSelecionado) {
        cartoes.forEach(function (cartao) {
            cartao.addEventListener("click", function () {
                cartoes.forEach(function (outroCartao) {
                    outroCartao.classList.remove("selecionado");
                });
                cartao.classList.add("selecionado");
                escolha = cartao.dataset.tipo;
                tipoSelecionado.textContent = escolha;
                areaContinuar.classList.add("visivel");
            });
        });
    }

    if (botaoContinuar) {
        botaoContinuar.addEventListener("click", function () {
            if (escolha === "") {
                alert("Escolha um tipo de manifestação.");
                return;
            }
            localStorage.setItem("tipoManifestacao", escolha);
            window.location.href = "denuncia.html";
        });
    }

    // 3. Consulta e acompanhamento de protocolo no index.html
    const formAcompanhar = document.getElementById('formAcompanhar');
    const erroConsulta = document.getElementById('erroConsulta');
    const resultadoConsulta = document.getElementById('resultadoConsulta');
    const btnEnviarReplica = document.getElementById('btnEnviarReplica');

    let protocoloAtual = '';
    let senhaAtual = '';

    function formatarDataBr(dataIso) {
        if (!dataIso) return '-';
        return new Date(dataIso).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    async function consultarManifestacao(protocolo, senha) {
        if (erroConsulta) erroConsulta.style.display = 'none';

        try {
            const resposta = await fetch('/api/v1/manifestacoes/acompanhar', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ protocolo, senha })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                if (resultadoConsulta) resultadoConsulta.style.display = 'none';
                if (erroConsulta) {
                    erroConsulta.textContent = dados.erro || 'Protocolo ou senha inválidos.';
                    erroConsulta.style.display = 'block';
                }
                return;
            }

            protocoloAtual = protocolo;
            senhaAtual = senha;

            document.getElementById('resProtocolo').textContent = dados.protocolo;
            document.getElementById('resStatus').textContent = dados.status;
            document.getElementById('resCategoria').textContent = dados.categoria;
            document.getElementById('resData').textContent = formatarDataBr(dados.criado_em);
            document.getElementById('resDescricao').textContent = dados.descricao;

            const boxMensagens = document.getElementById('resMensagens');
            if (!dados.mensagens || dados.mensagens.length === 0) {
                boxMensagens.innerHTML =
                    '<p style="color: #6c757d; font-size: 13px;">Ainda não há respostas registradas para este protocolo.</p>';
            } else {
                boxMensagens.innerHTML = dados.mensagens
                    .map((m) => {
                        const ehRh = m.remetente_tipo === 'RH';
                        return `
                            <div style="padding: 12px; border-radius: 8px; background: ${ehRh ? '#e6f2ff' : '#f1f3f5'}; border-left: 4px solid ${ehRh ? '#0056b3' : '#6c757d'};">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                                    <strong style="font-size: 13px; color: ${ehRh ? '#004085' : '#343a40'};">
                                        ${ehRh ? 'Equipe RH Lobios' : 'Você (Colaborador)'}
                                    </strong>
                                    <small style="color: #6c757d;">${formatarDataBr(m.criado_em)}</small>
                                </div>
                                <p style="margin: 0; font-size: 14px; color: #212529;">${m.mensagem}</p>
                            </div>
                        `;
                    })
                    .join('');
            }

            resultadoConsulta.style.display = 'block';
        } catch (erro) {
            console.error('Erro ao consultar protocolo:', erro);
            if (erroConsulta) {
                erroConsulta.textContent = 'Erro ao conectar com o servidor. Tente novamente.';
                erroConsulta.style.display = 'block';
            }
        }
    }

    if (formAcompanhar) {
        formAcompanhar.addEventListener('submit', async (e) => {
            e.preventDefault();
            const protocolo = document.getElementById('inputProtocoloConsulta').value.trim().toUpperCase();
            const senha = document.getElementById('inputSenhaConsulta').value;
            await consultarManifestacao(protocolo, senha);
        });
    }

    if (btnEnviarReplica) {
        btnEnviarReplica.addEventListener('click', async () => {
            const inputReplica = document.getElementById('inputReplicaColaborador');
            const mensagem = inputReplica.value.trim();
            if (!mensagem || !protocoloAtual || !senhaAtual) return;

            try {
                const resposta = await fetch(`/api/v1/manifestacoes/${protocoloAtual}/mensagens`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        senha: senhaAtual,
                        mensagem: mensagem
                    })
                });

                const dados = await resposta.json();
                if (!resposta.ok) {
                    alert(dados.erro || 'Não foi possível enviar a mensagem.');
                    return;
                }

                inputReplica.value = '';
                await consultarManifestacao(protocoloAtual, senhaAtual);
            } catch (erro) {
                console.error('Erro ao enviar réplica:', erro);
                alert('Erro de conexão ao enviar mensagem.');
            }
        });
    }
});