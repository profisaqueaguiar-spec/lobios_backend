// Contadores de caracteres chamados pelo HTML
function contadorDescricao() {
    const campo = document.getElementById('descricao');
    if (campo) {
        document.getElementById('contadorDescricao').textContent = campo.value.length;
    }
}

function contadorTestemunhas() {
    const campo = document.getElementById('testemunhas');
    if (campo) {
        document.getElementById('contadorTestemunhas').textContent = campo.value.length;
    }
}

// Checkbox "anônimo": esconde nome e e-mail
function semNome() {
    const anonimo = document.getElementById('campoNome').checked;
    const dadosContato = document.getElementById('dadosContato');
    
    dadosContato.style.display = anonimo ? 'none' : 'grid';
    
    if (anonimo) {
        document.getElementById('nome').value = '';
        document.getElementById('email').value = '';
    }
}

document.addEventListener('DOMContentLoaded', function () {
    const msgSucesso = document.getElementById('msgSucesso');
    if (msgSucesso) {
        msgSucesso.style.display = 'none';
    }

    const formDenuncia = document.getElementById('formDenuncia');
    if (formDenuncia) {
        formDenuncia.addEventListener('submit', function (evento) {
            evento.preventDefault();
            enviarFormulario();
        });
    }
});

async function enviarFormulario() {
    const tipoDenuncia = document.getElementById('tipoDenuncia').value;
    const setor = document.getElementById('setor').value;
    const dataOcorrido = document.getElementById('dataOcorrido').value;
    const local = document.getElementById('local').value.trim();
    const envolvidos = document.getElementById('envolvidos').value.trim();
    const descricaoTexto = document.getElementById('descricao').value.trim();
    const testemunhas = document.getElementById('testemunhas').value.trim();
    const anonimo = document.getElementById('campoNome').checked;
    const nome = document.getElementById('nome').value.trim();
    const email = document.getElementById('email').value.trim();
    const senha = document.getElementById('senhaAcompanhamento')?.value;

    if (!senha) {
        alert('Por favor, crie uma senha de acompanhamento para consultar seu protocolo depois.');
        return;
    }

    // Consolida os detalhes extras dentro da descrição para o RH visualizar tudo no painel
    const descricaoCompleta = [
        `Tipo de denúncia: ${tipoDenuncia}`,
        `Setor: ${setor}`,
        dataOcorrido ? `Data aproximada: ${dataOcorrido}` : null,
        local ? `Local: ${local}` : null,
        envolvidos ? `Pessoas envolvidas: ${envolvidos}` : null,
        testemunhas ? `Testemunhas: ${testemunhas}` : null,
        anonimo
            ? 'Identificação: Anônimo'
            : `Identificação: ${nome || 'Não informado'} (${email || 'sem e-mail'})`,
        `\nRelato:\n${descricaoTexto}`
    ]
        .filter(Boolean)
        .join('\n');

    const payload = {
        categoria: 'Denúncia',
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
            alert(dados.erro || 'Não foi possível registrar a denúncia. Tente novamente.');
            return;
        }

        // Esconde o formulário e exibe o protocolo oficial gerado pela API (ex: LOB-2026-XXXX)
        document.getElementById('formDenuncia').style.display = 'none';
        const msgSucesso = document.getElementById('msgSucesso');
        msgSucesso.classList.remove('escondido');
        msgSucesso.style.display = 'block';
        document.getElementById('numeroProtocolo').textContent = dados.protocolo;

    } catch (err) {
        console.error('Erro no fetch:', err);
        alert('Erro ao conectar com o servidor.');
    }
}