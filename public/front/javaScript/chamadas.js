/* JAVASCRIPT CHAMADAS - INTEGRADO COM API NODE/EXPRESS */
document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("lobios_token");

    // Proteção de rota: exige login do RH
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    // Configuração do botão Sair
    const btnSair = document.getElementById("btnSair");
    if (btnSair) {
        btnSair.addEventListener("click", function (evento) {
            evento.preventDefault();
            localStorage.removeItem("lobios_token");
            localStorage.removeItem("lobios_usuario");
            window.location.href = "login.html";
        });
    }

    let manifestacoes = [];
    let relatoSelecionadoId = null;

    const corpoTabela = document.getElementById("corpoTabela");
    const pesquisa = document.getElementById("pesquisaChamadas");
    const botoesFiltro = document.querySelectorAll(".btnFiltro");
    const estadoVazio = document.getElementById("estadoVazio");
    const tabela = document.getElementById("tabelaChamadas");
    const textoRegistros = document.getElementById("textoRegistros");
    const paginacao = document.getElementById("paginacao");
    const fundoModal = document.getElementById("fundoModal");
    const fecharModal = document.getElementById("fecharModal");
    const btnFecharDetalhes = document.getElementById("btnFecharDetalhes");

    const itensPorPagina = 6;
    let filtroAtual = "Todas";
    let paginaAtual = 1;

    function normalizarTexto(texto) {
        return (texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();
    }

    function formatarData(dataIso) {
        if (!dataIso) return "-";
        return new Date(dataIso).toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function obterRegistrosFiltrados() {
        const termo = normalizarTexto(pesquisa.value.trim());

        return manifestacoes.filter(function (item) {
            const correspondeTipo =
                filtroAtual === "Todas" ||
                normalizarTexto(item.categoria) === normalizarTexto(filtroAtual);

            const correspondePesquisa =
                normalizarTexto(item.protocolo).includes(termo) ||
                normalizarTexto(item.descricao).includes(termo);

            return correspondeTipo && correspondePesquisa;
        });
    }

    function classeDoTipo(categoria) {
        const cat = normalizarTexto(categoria);
        if (cat.includes("denuncia")) return "tipoDenuncia";
        if (cat.includes("critica")) return "tipoCritica";
        return "tipoReclamacao";
    }

    function criarLinha(item) {
        const linha = document.createElement("tr");
        const resumoDescricao =
            item.descricao.length > 55
                ? item.descricao.substring(0, 55) + "..."
                : item.descricao;

        linha.innerHTML = `
            <td><strong>${item.protocolo}</strong></td>
            <td>
                <span class="etiquetaTipo ${classeDoTipo(item.categoria)}">
                    ${item.categoria}
                </span>
            </td>
            <td>${resumoDescricao}</td>
            <td>${formatarData(item.criado_em)}</td>
            <td><strong>${item.status}</strong></td>
            <td>
                <button type="button" class="btnDetalhes" data-id="${item.id}">
                    Ver detalhes
                </button>
            </td>
        `;

        return linha;
    }

    function atualizarResumo() {
        document.getElementById("totalTodas").textContent = manifestacoes.length;
        document.getElementById("totalReclamacoes").textContent = manifestacoes.filter(
            (i) => normalizarTexto(i.categoria).includes("reclamacao")
        ).length;
        document.getElementById("totalDenuncias").textContent = manifestacoes.filter(
            (i) => normalizarTexto(i.categoria).includes("denuncia")
        ).length;
        document.getElementById("totalCriticas").textContent = manifestacoes.filter(
            (i) => normalizarTexto(i.categoria).includes("critica")
        ).length;
    }

    function criarPaginacao(totalRegistros) {
        const totalPaginas = Math.ceil(totalRegistros / itensPorPagina);
        paginacao.innerHTML = "";

        if (totalPaginas <= 1) return;

        const anterior = document.createElement("button");
        anterior.type = "button";
        anterior.className = "btnPagina";
        anterior.textContent = "‹";
        anterior.disabled = paginaAtual === 1;
        anterior.addEventListener("click", function () {
            paginaAtual--;
            renderizarTabela();
        });
        paginacao.appendChild(anterior);

        for (let pagina = 1; pagina <= totalPaginas; pagina++) {
            const botao = document.createElement("button");
            botao.type = "button";
            botao.className = "btnPagina" + (pagina === paginaAtual ? " ativa" : "");
            botao.textContent = pagina;
            botao.addEventListener("click", function () {
                paginaAtual = pagina;
                renderizarTabela();
            });
            paginacao.appendChild(botao);
        }

        const proximo = document.createElement("button");
        proximo.type = "button";
        proximo.className = "btnPagina";
        proximo.textContent = "›";
        proximo.disabled = paginaAtual === totalPaginas;
        proximo.addEventListener("click", function () {
            paginaAtual++;
            renderizarTabela();
        });
        paginacao.appendChild(proximo);
    }

    function renderizarTabela() {
        const registros = obterRegistrosFiltrados();
        const totalPaginas = Math.max(1, Math.ceil(registros.length / itensPorPagina));

        if (paginaAtual > totalPaginas) {
            paginaAtual = totalPaginas;
        }

        const inicio = (paginaAtual - 1) * itensPorPagina;
        const fim = inicio + itensPorPagina;
        const registrosDaPagina = registros.slice(inicio, fim);

        corpoTabela.innerHTML = "";
        registrosDaPagina.forEach((item) => corpoTabela.appendChild(criarLinha(item)));

        const semRegistros = registros.length === 0;
        tabela.style.display = semRegistros ? "none" : "table";
        estadoVazio.style.display = semRegistros ? "block" : "none";

        if (semRegistros) {
            textoRegistros.textContent = "Nenhum registro encontrado";
        } else {
            const primeiro = inicio + 1;
            const ultimo = Math.min(fim, registros.length);
            textoRegistros.textContent = `Mostrando ${primeiro} a ${ultimo} de ${registros.length} registros`;
        }

        criarPaginacao(registros.length);

        document.querySelectorAll(".btnDetalhes").forEach((botao) => {
            botao.addEventListener("click", function () {
                abrirDetalhes(botao.dataset.id);
            });
        });
    }

    function preencherTexto(id, texto) {
        const el = document.getElementById(id);
        if (el) el.textContent = texto || "Não informado";
    }

    // Busca detalhes completos do relato (GET /api/v1/rh/relatos/:id)
    async function abrirDetalhes(id) {
        relatoSelecionadoId = id;

        try {
            const resposta = await fetch(`/api/v1/rh/relatos/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (resposta.status === 401) {
                localStorage.removeItem("lobios_token");
                window.location.href = "login.html";
                return;
            }

            const relato = await resposta.json();

            preencherTexto("modalProtocolo", relato.protocolo);
            preencherTexto("modalTipo", relato.categoria);
            preencherTexto("modalData", formatarData(relato.criado_em));
            preencherTexto("modalStatusAtual", relato.status);
            preencherTexto("modalDescricao", relato.descricao);

            const selectStatus = document.getElementById("selectNovoStatus");
            const inputObs = document.getElementById("inputObsStatus");
            if (selectStatus) selectStatus.value = relato.status;
            if (inputObs) inputObs.value = "";

            // Renderiza histórico de mensagens
            const listaMensagens = document.getElementById("listaMensagensModal");
            if (listaMensagens) {
                if (!relato.mensagens || relato.mensagens.length === 0) {
                    listaMensagens.innerHTML =
                        '<small style="color:#888;">Nenhuma mensagem enviada ainda.</small>';
                } else {
                    listaMensagens.innerHTML = relato.mensagens
                        .map(
                            (m) => `
                            <div style="margin-bottom: 8px; padding: 8px; background: white; border-radius: 6px; border: 1px solid #eee;">
                                <strong>${m.remetente_tipo}</strong> <small style="color:#888;">(${formatarData(m.criado_em)})</small>
                                <p style="margin: 4px 0 0; border: none; padding: 0; background: transparent;">${m.mensagem}</p>
                            </div>
                        `
                        )
                        .join("");
                }
            }

            fundoModal.classList.add("aberto");
            fundoModal.setAttribute("aria-hidden", "false");
            document.body.style.overflow = "hidden";
        } catch (erro) {
            console.error("Erro ao carregar detalhes do relato:", erro);
            alert("Não foi possível carregar os detalhes desta manifestação.");
        }
    }

    function fecharDetalhes() {
        fundoModal.classList.remove("aberto");
        fundoModal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        relatoSelecionadoId = null;
    }

    // Salvar alteração de status (PATCH /api/v1/rh/relatos/:id/status)
    const btnSalvarStatus = document.getElementById("btnSalvarStatus");
    if (btnSalvarStatus) {
        btnSalvarStatus.addEventListener("click", async function () {
            if (!relatoSelecionadoId) return;

            const nuevo_status = document.getElementById("selectNovoStatus").value;
            const observacao_interna = document.getElementById("inputObsStatus").value.trim();

            try {
                const resposta = await fetch(`/api/v1/rh/relatos/${relatoSelecionadoId}/status`, {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ nuevo_status, observacao_interna })
                });

                const dados = await resposta.json();
                if (!resposta.ok) {
                    alert(dados.erro || "Erro ao atualizar status.");
                    return;
                }

                alert("Status atualizado com sucesso!");
                await abrirPainelAdministrativo();
                await abrirDetalhes(relatoSelecionadoId);
            } catch (erro) {
                console.error("Erro ao atualizar status:", erro);
                alert("Erro de conexão ao atualizar status.");
            }
        });
    }

    // Enviar resposta ao colaborador (POST /api/v1/rh/relatos/:id/mensagens)
    const btnEnviarMensagem = document.getElementById("btnEnviarMensagem");
    if (btnEnviarMensagem) {
        btnEnviarMensagem.addEventListener("click", async function () {
            if (!relatoSelecionadoId) return;

            const inputMsg = document.getElementById("inputNovaMensagem");
            const mensagem = inputMsg.value.trim();
            if (!mensagem) return;

            try {
                const resposta = await fetch(`/api/v1/rh/relatos/${relatoSelecionadoId}/mensagens`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ mensagem })
                });

                const dados = await resposta.json();
                if (!resposta.ok) {
                    alert(dados.erro || "Erro ao enviar mensagem.");
                    return;
                }

                inputMsg.value = "";
                await abrirDetalhes(relatoSelecionadoId);
            } catch (erro) {
                console.error("Erro ao enviar mensagem:", erro);
                alert("Erro de conexão ao enviar mensagem.");
            }
        });
    }

    function carregarManifestacoes(dados) {
        if (!Array.isArray(dados)) {
            console.error("Os dados das manifestações precisam ser uma lista.");
            return;
        }
        manifestacoes = dados;
        paginaAtual = 1;

        atualizarResumo();
        renderizarTabela();
    }

    window.carregarManifestacoes = carregarManifestacoes;

    // Lista inicial de relatos da API Node/Express (GET /api/v1/rh/relatos)
    async function abrirPainelAdministrativo() {
        try {
            const resposta = await fetch("/api/v1/rh/relatos", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (resposta.status === 401) {
                localStorage.removeItem("lobios_token");
                window.location.href = "login.html";
                return;
            }

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(dados.erro || "Erro ao carregar manifestações");
            }

            carregarManifestacoes(dados);
        } catch (erro) {
            console.error("Erro ao carregar manifestações:", erro);
            alert("Não foi possível carregar as manifestações.");
        }
    }

    // Filtros por botão
    botoesFiltro.forEach((botao) => {
        botao.addEventListener("click", function () {
            botoesFiltro.forEach((outroBotao) => outroBotao.classList.remove("ativo"));
            botao.classList.add("ativo");
            filtroAtual = botao.dataset.tipo;
            paginaAtual = 1;
            renderizarTabela();
        });
    });

    // Filtro por caixa de pesquisa
    pesquisa.addEventListener("input", function () {
        paginaAtual = 1;
        renderizarTabela();
    });

    // Fechar modal
    fecharModal.addEventListener("click", fecharDetalhes);
    btnFecharDetalhes.addEventListener("click", fecharDetalhes);
    fundoModal.addEventListener("click", function (evento) {
        if (evento.target === fundoModal) fecharDetalhes();
    });
    document.addEventListener("keydown", function (evento) {
        if (evento.key === "Escape") fecharDetalhes();
    });

    // Chamada inicial para buscar no MySQL
    abrirPainelAdministrativo();
});