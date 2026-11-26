// Contadores de caracteres chamados pelo HTML
function contadorDescricao() {
    const campo = document.getElementById('descricao');
    if (campo) {
        document.getElementById('contadorDescricao').textContent = campo.value.length;
    }
}

function contadorSolucao() {
    const campo = document.getElementById('solucao');
    if (campo) {
        document.getElementById('contadorSolucao').textContent = campo.value.length;
    }
}

// Checkbox "anônimo": esconde o campo de nome.
// No HTML o checkbox e a div têm o mesmo id (campoNome), por isso os seletores são específicos.
function semNome() {
    const anonimo = document.querySelector('input#campoNome').checked;
    const divNome = document.querySelector('div#campoNome');
    if (divNome) {
        divNome.style.display = anonimo ? 'none' : 'block';
    }
    if (anonimo) {
        document.getElementById('nome').value = '';
    }
}

function tentouResolver() {
    const marcado = document.querySelector('input[name="tentou-resolver"]:checked');
    return marcado ? marcado.value : 'Não informado';
}

document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('formReclamacao');
    if (form) {
        form.addEventListener('submit', function (evento) {
            evento.preventDefault();
            enviarFormulario();
        });
    }
});

async function enviarFormulario() {
    const subcategoria = document.getElementById('categoria').value;
    const setor = document.getElementById('setor').value;
    const dataOcorrido = document.getElementById('dataOcorrido').value;
    const urgencia = document.getElementById('urgencia').value;
    const assunto = document.getElementById('assunto').value.trim();
    const descricaoTexto = document.getElementById('descricao').value.trim();
    const tentativa = tentouResolver();
    const solucaoEsperada = document.getElementById('solucao').value.trim();
    const anonimo = document.querySelector('input#campoNome').checked;
    const nome = document.getElementById('nome').value.trim();
    const senha = document.getElementById('senhaAcompanhamento')?.value;

    if (!senha) {
        alert('Por favor, crie uma senha de acompanhamento para consultar seu protocolo depois.');
        return;
    }

    // Consolida todos os detalhes do formulário dentro da descrição para o RH
    const descricaoCompleta = [
        `Assunto: ${assunto}`,
        `Tipo de problema: ${subcategoria}`,
        `Setor responsável: ${setor}`,
        `Nível de urgência: ${urgencia}`,
        dataOcorrido ? `Data do ocorrido: ${dataOcorrido}` : null,
        `Já tentou resolver: ${tentativa}`,
        solucaoEsperada ? `Solução esperada: ${solucaoEsperada}` : null,
        anonimo
            ? 'Identificação: Anônimo'
            : `Identificação: ${nome || 'Não informado'}`,
        `\nDescrição:\n${descricaoTexto}`
    ]
        .filter(Boolean)
        .join('\n');

    const payload = {
        categoria: 'Reclamação',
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
            alert(dados.erro || 'Não foi possível registrar a reclamação. Tente novamente.');
            return;
        }

        // Esconde o formulário e exibe o protocolo oficial gerado pela API
        document.getElementById('formulario').style.display = 'none';
        document.getElementById('msgSucesso').style.display = 'block';
        document.getElementById('numeroProtocolo').textContent = dados.protocolo;

    } catch (err) {
        console.error('Erro no fetch:', err);
        alert('Erro ao conectar com o servidor.');
    }
}