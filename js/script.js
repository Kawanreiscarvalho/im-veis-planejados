// ========== VARIÁVEIS GLOBAIS ==========
let dashboardAberto = false;

// ========== MODAL LOGIN ==========
function abrirLogin() {
    document.getElementById('loginModal').style.display = 'block';
}

function fecharLogin() {
    document.getElementById('loginModal').style.display = 'none';
    // Limpar campos de senha em todos os formulários possíveis
    const senhaInputs = ['senha', 'senhaSobre', 'senhaAgendar'];
    senhaInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) input.value = '';
    });
}

// ========== DASHBOARD ADM ==========
function abrirDashboard() {
    fecharLogin();
    carregarListaAgendamentos();
    document.getElementById('dashboardModal').style.display = 'block';
    dashboardAberto = true;
}

function fecharDashboard() {
    document.getElementById('dashboardModal').style.display = 'none';
    dashboardAberto = false;
}

function carregarListaAgendamentos() {
    const agendamentos = JSON.parse(localStorage.getItem('agendamentos')) || [];
    const containers = ['listaAgendamentos', 'listaAgendamentosDashboard'];
    
    containers.forEach(containerId => {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        if (agendamentos.length === 0) {
            container.innerHTML = `
                <div class="agendamento-item" style="text-align: center; color: #999;">
                    <i class="fas fa-inbox"></i> Nenhum agendamento encontrado ainda.
                </div>`;
            return;
        }
        
        container.innerHTML = agendamentos.map((item, index) => `
            <div class="agendamento-item">
                <p><strong><i class="fas fa-user"></i> Nome:</strong> ${item.nome}</p>
                <p><strong><i class="fas fa-envelope"></i> E-mail:</strong> ${item.email}</p>
                <p><strong><i class="fas fa-id-card"></i> CPF:</strong> ${item.cpf}</p>
                <p><strong><i class="fas fa-calendar"></i> Data do agendamento:</strong> ${item.dataAgendamento || item.data || 'Não informada'}</p>
                <p><strong><i class="fas fa-clock"></i> Horário:</strong> ${item.horarioAgendamento || item.horario || 'Não informado'}</p>
            </div>
        `).join('');
    });
}

function exportarAgendamentos() {
    const agendamentos = JSON.parse(localStorage.getItem('agendamentos')) || [];
    if (agendamentos.length === 0) {
        alert('⚠️ Não há agendamentos para exportar!');
        return;
    }
    
    let csv = "Nome,Email,CPF,Data do Agendamento,Horário\n";
    agendamentos.forEach(item => {
        csv += `"${item.nome}","${item.email}","${item.cpf}","${item.dataAgendamento || item.data || ''}","${item.horarioAgendamento || item.horario || ''}"\n`;
    });
    
    const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `agendamentos_${new Date().toISOString().slice(0,19)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    alert('✅ Agendamentos exportados com sucesso!');
}

function limparAgendamentos() {
    if (confirm('⚠️ ATENÇÃO: Isso irá apagar TODOS os agendamentos permanentemente. Continuar?')) {
        localStorage.removeItem('agendamentos');
        carregarListaAgendamentos();
        alert('🗑️ Todos os agendamentos foram removidos!');
    }
}

// ========== LOGIN COM SENHA FIXA (para todas as páginas) ==========
function setupLoginForm(formId, senhaId) {
    const form = document.getElementById(formId);
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const senha = document.getElementById(senhaId).value;
        
        if (senha === 'adm123') {
            abrirDashboard();
        } else {
            alert('❌ Senha incorreta! Acesso negado.');
            document.getElementById(senhaId).value = '';
        }
    });
}

// Configurar todos os formulários de login
setupLoginForm('loginForm', 'senha');
setupLoginForm('loginFormSobre', 'senhaSobre');
setupLoginForm('loginFormAgendar', 'senhaAgendar');

// ========== MOBILE MENU ==========
const mobileBtn = document.getElementById('mobileMenuBtn');
const navMenu = document.querySelector('.nav-menu');

if (mobileBtn) {
    mobileBtn.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });
}

// ========== FUNÇÃO PARA SALVAR AGENDAMENTO ==========
function salvarAgendamento(dados) {
    const agendamentos = JSON.parse(localStorage.getItem('agendamentos')) || [];
    
    const now = new Date();
    const dataFormatada = now.toLocaleDateString('pt-BR');
    const horaFormatada = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    
    agendamentos.push({
        nome: dados.nome,
        email: dados.email,
        cpf: dados.cpf,
        data: dados.data || '',
        horario: dados.horario || '',
        dataAgendamento: dataFormatada,
        horarioAgendamento: horaFormatada
    });
    
    localStorage.setItem('agendamentos', JSON.stringify(agendamentos));
}

// ========== FORMULÁRIO DE AGENDAMENTO ==========
const formAgendamento = document.getElementById('formAgendamento');
if (formAgendamento) {
    formAgendamento.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const nome = document.getElementById('nome').value.trim();
        const email = document.getElementById('email').value.trim();
        const cpf = document.getElementById('cpf').value.trim();
        const data = document.getElementById('data')?.value || '';
        const horario = document.getElementById('horario')?.value || '';
        
        if (!nome || !email || !cpf) {
            mostrarFeedback('❌ Por favor, preencha todos os campos obrigatórios!', 'erro');
            return;
        }
        
        if (!validarEmail(email)) {
            mostrarFeedback('❌ E-mail inválido! Digite um e-mail válido.', 'erro');
            return;
        }
        
        if (!validarCPF(cpf)) {
            mostrarFeedback('❌ CPF inválido! Digite um CPF válido (apenas números ou com pontos e traço).', 'erro');
            return;
        }
        
        salvarAgendamento({ nome, email, cpf, data, horario });
        mostrarFeedback('✅ Agendamento realizado com sucesso! Aguarde nosso contato.', 'sucesso');
        formAgendamento.reset();
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
    });
}

function mostrarFeedback(mensagem, tipo) {
    const feedbackDiv = document.getElementById('mensagemFeedback');
    if (!feedbackDiv) return;
    
    feedbackDiv.textContent = mensagem;
    feedbackDiv.className = `mensagem-feedback ${tipo}`;
    
    setTimeout(() => {
        feedbackDiv.textContent = '';
        feedbackDiv.className = 'mensagem-feedback';
    }, 3000);
}

function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function validarCPF(cpf) {
    cpf = cpf.replace(/[^\d]/g, '');
    if (cpf.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(cpf)) return false;
    
    let soma = 0;
    for (let i = 0; i < 9; i++) {
        soma += parseInt(cpf.charAt(i)) * (10 - i);
    }
    let resto = 11 - (soma % 11);
    let digito1 = resto === 10 || resto === 11 ? 0 : resto;
    if (digito1 !== parseInt(cpf.charAt(9))) return false;
    
    soma = 0;
    for (let i = 0; i < 10; i++) {
        soma += parseInt(cpf.charAt(i)) * (11 - i);
    }
    resto = 11 - (soma % 11);
    let digito2 = resto === 10 || resto === 11 ? 0 : resto;
    return digito2 === parseInt(cpf.charAt(10));
}

// ========== MÁSCARA PARA CPF ==========
const cpfInput = document.getElementById('cpf');
if (cpfInput) {
    cpfInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 11) value = value.slice(0, 11);
        
        if (value.length > 9) {
            value = value.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
        } else if (value.length > 6) {
            value = value.replace(/(\d{3})(\d{3})(\d{3})/, '$1.$2.$3');
        } else if (value.length > 3) {
            value = value.replace(/(\d{3})(\d{3})/, '$1.$2');
        } else if (value.length > 0) {
            value = value.replace(/(\d{3})/, '$1');
        }
        
        e.target.value = value;
    });
}

// ========== FECHAR MODAIS CLICANDO FORA ==========
window.onclick = function(event) {
    const loginModal = document.getElementById('loginModal');
    const dashboardModal = document.getElementById('dashboardModal');
    
    if (event.target === loginModal) {
        fecharLogin();
    }
    if (event.target === dashboardModal) {
        fecharDashboard();
    }
}