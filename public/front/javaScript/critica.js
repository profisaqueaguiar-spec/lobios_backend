// Contadores de caracteres chamados pelo HTML
function contadorDescricao() {
    const campo = document.getElementById('descricao');
    if (campo) {
        document.getElementById('contadorDescricao').textContent = campo.value.length;
    }
}

function contadorSugestao() {
    const campo = document.getElementById('sugestao');
    if (campo) {
        document.getElementById('contadorSugestao').textContent = campo.value.length;
    }
}

// Checkbox "anônimo": esconde o campo de nome
function semNome() {
    const anonimo = document.getElementById('anonimo').checked;
    const campoNome = document.getElementById('campoNome');
    if (campoNome) {
        campoNome.style.display = anonimo ? 'none' : 'flex';
    }
    if (anonimo) {
        document.getElementById('nome').value = '';
    }
}

async function enviarFormulario() {
    const setor = document.getElementById('setor').value;
    const assunto = document.getElementById('assunto').value.trim();
    const descricaoTexto = document.getElementById('descricao').value.trim();
    const sugestao = document.getElementById('sugestao').value.trim();
    const anonimo = document.getElementById('anonimo').checked;
    const nome = document.getElementById('nome').value.trim();
    const senha = document.getElementById('senhaAcompanhamento')?.value;

    // Como o botão é type="button", validamos os campos obrigatórios aqui
    if (!setor || !assunto || !descricaoTexto || !senha) {
        alert('Por favor, preencha o setor, o assunto, a descrição e crie uma senha de acompanhamento.');
        return;
    }

    // Consolida os campos extras dentro da descrição para o RH visualizar no painel
    const descricaoCompleta = [
        `Assunto: ${assunto}`,
        `Setor relacionado: ${setor}`,
        sugestao ? `Sugestão de melhoria: ${sugestao}` : null,
        anonimo
            ? 'Identificação: Anônimo'
            : `Identificação: ${nome || 'Não informado'}`,
        `\nDescrição da crítica:\n${descricaoTexto}`
    ]
        .filter(Boolean)
        .join('\n');

    const payload = {
        categoria: 'Crítica',
        descricao: descricaoCompleta,
        senha: senha
    };

    try {
        const resposta = await fetch('/api/v1/manifestacoes', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(dados.erro || 'Não foi possível enviar a crítica. Tente novamente.');
            return;
        }

        document.getElementById('formulario').style.display = 'none';
        document.getElementById('mensagemSucesso').style.display = 'block';
        document.getElementById('mensagem').textContent =
            'Sua crítica foi registrada. Guarde o protocolo e a senha criada para acompanhar:';
        document.getElementById('numeroProtocolo').textContent = dados.protocolo;

    } catch (err) {
        console.error('Erro no fetch:', err);
        alert('Erro ao conectar com o servidor.');
    }
}