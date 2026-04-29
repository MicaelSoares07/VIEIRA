// Carregar dados do dashboard
function loadDashboard() {
    loadStats();
    loadCharts();
    loadAlerts();
    loadValesSummary();
}

// Carregar estatísticas
function loadStats() {
    const billsPay = getData(STORAGE_KEYS.BILLS_PAY);
    const billsReceive = getData(STORAGE_KEYS.BILLS_RECEIVE);
    const advances = getData(STORAGE_KEYS.ADVANCES);
    
    const hoje = new Date();
    const mesAtual = hoje.getMonth();
    const anoAtual = hoje.getFullYear();
    
    // Totais do mês
    let totalPago = 0;
    let totalAPagar = 0;
    let totalRecebido = 0;
    let totalAReceber = 0;
    let contasVencidas = 0;
    let contasPendentes = 0;
    
    billsPay.forEach(conta => {
        const dataVenc = new Date(conta.dataVencimento);
        const isCurrentMonth = dataVenc.getMonth() === mesAtual && dataVenc.getFullYear() === anoAtual;
        
        if (conta.status === 'paga' || conta.status === 'paga após vencimento') {
            if (isCurrentMonth) totalPago += conta.valor;
        } else {
            if (isCurrentMonth) totalAPagar += conta.valor;
            if (dataVenc < hoje && conta.status !== 'paga') contasVencidas++;
            contasPendentes++;
        }
    });
    
    billsReceive.forEach(conta => {
        const dataVenc = new Date(dataVencimento);
        const isCurrentMonth = dataVenc.getMonth() === mesAtual && dataVenc.getFullYear() === anoAtual;
        
        if (conta.status === 'recebida' || conta.status === 'recebida em atraso') {
            if (isCurrentMonth) totalRecebido += conta.valor;
        } else {
            if (isCurrentMonth) totalAReceber += conta.valor;
        }
    });
    
    const totalValesMes = getTotalAdvancesByMonth(anoAtual, mesAtual);
    const saldo = totalRecebido - totalPago - totalValesMes;
    
    const statsGrid = document.getElementById('statsGrid');
    statsGrid.innerHTML = `
        <div class="stat-card">
            <div class="stat-icon">💰</div>
            <div class="stat-label">Total Pago no Mês</div>
            <div class="stat-value">R$ ${totalPago.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">📝</div>
            <div class="stat-label">Total a Pagar</div>
            <div class="stat-value">R$ ${totalAPagar.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">💵</div>
            <div class="stat-label">Total Recebido no Mês</div>
            <div class="stat-value positive">R$ ${totalRecebido.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">⏳</div>
            <div class="stat-label">Total a Receber</div>
            <div class="stat-value">R$ ${totalAReceber.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">⚖️</div>
            <div class="stat-label">Saldo do Período</div>
            <div class="stat-value ${saldo >= 0 ? 'positive' : 'negative'}">R$ ${saldo.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</div>
            <div class="stat-sub">Receitas - Despesas - Vales</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">💳</div>
            <div class="stat-label">Total de Vales no Mês</div>
            <div class="stat-value">R$ ${totalValesMes.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">⏰</div>
            <div class="stat-label">Contas Pendentes</div>
            <div class="stat-value">${contasPendentes}</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">⚠️</div>
            <div class="stat-label">Contas Vencidas</div>
            <div class="stat-value negative">${contasVencidas}</div>
        </div>
    `;
}

// Carregar gráficos
let inOutChart, monthlyChart;

function loadCharts() {
    const billsPay = getData(STORAGE_KEYS.BILLS_PAY);
    const billsReceive = getData(STORAGE_KEYS.BILLS_RECEIVE);
    
    // Dados para os últimos 6 meses
    const meses = [];
    const entradas = [];
    const saidas = [];
    
    for (let i = 5; i >= 0; i--) {
        const data = new Date();
        data.setMonth(data.getMonth() - i);
        const mes = data.getMonth();
        const ano = data.getFullYear();
        const nomeMes = data.toLocaleString('pt-BR', { month: 'short' });
        meses.push(`${nomeMes}/${ano}`);
        
        let totalEntrada = 0;
        let totalSaida = 0;
        
        billsReceive.forEach(conta => {
            const dataConta = new Date(conta.dataVencimento);
            if (dataConta.getMonth() === mes && dataConta.getFullYear() === ano) {
                if (conta.status === 'recebida' || conta.status === 'recebida em atraso') {
                    totalEntrada += conta.valor;
                }
            }
        });
        
        billsPay.forEach(conta => {
            const dataConta = new Date(conta.dataVencimento);
            if (dataConta.getMonth() === mes && dataConta.getFullYear() === ano) {
                if (conta.status === 'paga' || conta.status === 'paga após vencimento') {
                    totalSaida += conta.valor;
                }
            }
        });
        
        entradas.push(totalEntrada);
        saidas.push(totalSaida);
    }
    
    // Gráfico Entradas vs Saídas
    const ctx1 = document.getElementById('inOutChart').getContext('2d');
    if (inOutChart) inOutChart.destroy();
    inOutChart = new Chart(ctx1, {
        type: 'bar',
        data: {
            labels: meses,
            datasets: [
                {
                    label: 'Entradas',
                    data: entradas,
                    backgroundColor: 'rgba(40, 167, 69, 0.8)',
                    borderColor: '#28a745',
                    borderWidth: 1
                },
                {
                    label: 'Saídas',
                    data: saidas,
                    backgroundColor: 'rgba(220, 53, 69, 0.8)',
                    borderColor: '#dc3545',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' },
                tooltip: { callbacks: { label: (ctx) => `R$ ${ctx.raw.toLocaleString('pt-BR', {minimumFractionDigits: 2})}` } }
            }
        }
    });
    
    // Gráfico de evolução (saldo)
    const saldos = entradas.map((e, i) => e - saidas[i]);
    
    const ctx2 = document.getElementById('monthlyChart').getContext('2d');
    if (monthlyChart) monthlyChart.destroy();
    monthlyChart = new Chart(ctx2, {
        type: 'line',
        data: {
            labels: meses,
            datasets: [{
                label: 'Saldo do Mês',
                data: saldos,
                borderColor: '#1e5c3b',
                backgroundColor: 'rgba(30, 92, 59, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                tooltip: { callbacks: { label: (ctx) => `R$ ${ctx.raw.toLocaleString('pt-BR', {minimumFractionDigits: 2})}` } }
            }
        }
    });
}

// Carregar alertas
function loadAlerts() {
    const billsPay = getData(STORAGE_KEYS.BILLS_PAY);
    const hoje = new Date();
    const alerts = [];
    
    billsPay.forEach(conta => {
        const dataVenc = new Date(conta.dataVencimento);
        const diffDays = Math.ceil((dataVenc - hoje) / (1000 * 60 * 60 * 24));
        
        if (conta.status !== 'paga' && conta.status !== 'paga após vencimento') {
            if (diffDays < 0) {
                alerts.push({ type: 'overdue', title: 'Conta Vencida', detail: `${conta.descricao} - Venceu há ${Math.abs(diffDays)} dias - R$ ${conta.valor.toFixed(2)}` });
            } else if (diffDays <= 3) {
                alerts.push({ type: 'pending', title: 'Vencimento Próximo', detail: `${conta.descricao} - Vence em ${diffDays} dias - R$ ${conta.valor.toFixed(2)}` });
            }
        }
    });
    
    const alertsList = document.getElementById('alertsList');
    if (alerts.length === 0) {
        alertsList.innerHTML = '<p style="padding: 20px; text-align: center; color: #666;">✅ Nenhum alerta no momento</p>';
    } else {
        alertsList.innerHTML = alerts.map(alert => `
            <div class="alert-item ${alert.type}">
                <div class="alert-title">${alert.title}</div>
                <div class="alert-detail">${alert.detail}</div>
            </div>
        `).join('');
    }
}

// Carregar resumo de vales
function loadValesSummary() {
    const employees = getData(STORAGE_KEYS.EMPLOYEES);
    const advances = getData(STORAGE_KEYS.ADVANCES);
    const hoje = new Date();
    const mesAtual = hoje.getMonth();
    const anoAtual = hoje.getFullYear();
    
    const summary = employees.map(emp => {
        const valesMes = advances.filter(a => {
            const data = new Date(a.data);
            return a.funcionarioId === emp.id && data.getMonth() === mesAtual && data.getFullYear() === anoAtual;
        });
        const total = valesMes.reduce((sum, v) => sum + v.valor, 0);
        return { ...emp, totalVales: total, qtdVales: valesMes.length };
    }).filter(emp => emp.totalVales > 0);
    
    const valesSummary = document.getElementById('valesSummary');
    if (summary.length === 0) {
        valesSummary.innerHTML = '<p style="padding: 20px; text-align: center; color: #666;">📭 Nenhum vale registrado neste mês</p>';
    } else {
        valesSummary.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Funcionário</th>
                        <th>Cargo</th>
                        <th>Quantidade de Vales</th>
                        <th>Total Retirado</th>
                    </tr>
                </thead>
                <tbody>
                    ${summary.map(emp => `
                        <tr>
                            <td>${emp.nome}</td>
                            <td>${emp.cargo}</td>
                            <td>${emp.qtdVales}</td>
                            <td><strong>R$ ${emp.totalVales.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</strong></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }
}

// Inicializar
document.addEventListener('DOMContentLoaded', loadDashboard);