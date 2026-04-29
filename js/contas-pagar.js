// Página de Contas a Pagar
let currentEditId = null;

function loadBillsPay() {
    const bills = getData(STORAGE_KEYS.BILLS_PAY);
    const categories = getCategoriesByType('saida');
    const tbody = document.getElementById('billsTableBody');
    
    if (bills.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">Nenhuma conta cadastrada</td></tr>';
        return;
    }
    
    tbody.innerHTML = bills.map(bill => {
        let statusClass = '';
        if (bill.status === 'paga') statusClass = 'status-paid';
        else if (bill.status === 'paga após vencimento') statusClass = 'status-paid-late';
        else if (bill.status === 'vencida') statusClass = 'status-overdue';
        else statusClass = 'status-pending';
        
        return `
            <tr>
                <td>${bill.descricao}</td>
                <td>${bill.categoria}</td>
                <td>${bill.fornecedor}</td>
                <td>R$ ${bill.valor.toFixed(2)}</td>
                <td>${formatDate(bill.dataVencimento)}</td>
                <td>${bill.dataPagamento ? formatDate(bill.dataPagamento) : '-'}</td>
                <td><span class="status-badge ${statusClass}">${getStatusText(bill.status)}</span></td>
                <td>
                    <button class="btn-edit" onclick="editBillPay(${bill.id})">✏️</button>
                    <button class="btn-delete" onclick="deleteBillPay(${bill.id})">🗑️</button>
                    ${bill.status === 'pendente' || bill.status === 'vencida' ? `<button class="btn-pay" onclick="markAsPaid(${bill.id})">💰 Pagar</button>` : ''}
                </td>
            </tr>
        `;
    }).join('');
}

function openBillForm() {
    currentEditId = null;
    document.getElementById('modalTitle').textContent = 'Nova Conta a Pagar';
    document.getElementById('billForm').reset();
    document.getElementById('billModal').style.display = 'flex';
}

function closeBillModal() {
    document.getElementById('billModal').style.display = 'none';
}

function saveBillPay() {
    const descricao = document.getElementById('billDesc').value;
    const categoria = document.getElementById('billCategory').value;
    const fornecedor = document.getElementById('billSupplier').value;
    const valor = parseFloat(document.getElementById('billValue').value);
    const dataVencimento = document.getElementById('billDueDate').value;
    const observacao = document.getElementById('billObservation').value;
    
    if (!descricao || !categoria || !fornecedor || !valor || !dataVencimento) {
        alert('Preencha todos os campos obrigatórios!');
        return;
    }
    
    const hoje = new Date();
    const vencimento = new Date(dataVencimento);
    let status = 'pendente';
    if (vencimento < hoje) status = 'vencida';
    
    const billData = { descricao, categoria, fornecedor, valor, dataVencimento, observacao, status };
    
    if (currentEditId) {
        updateItem(STORAGE_KEYS.BILLS_PAY, currentEditId, billData);
    } else {
        addItem(STORAGE_KEYS.BILLS_PAY, billData);
    }
    
    closeBillModal();
    loadBillsPay();
}

function editBillPay(id) {
    const bills = getData(STORAGE_KEYS.BILLS_PAY);
    const bill = bills.find(b => b.id === id);
    if (!bill) return;
    
    currentEditId = id;
    document.getElementById('modalTitle').textContent = 'Editar Conta a Pagar';
    document.getElementById('billDesc').value = bill.descricao;
    document.getElementById('billCategory').value = bill.categoria;
    document.getElementById('billSupplier').value = bill.fornecedor;
    document.getElementById('billValue').value = bill.valor;
    document.getElementById('billDueDate').value = bill.dataVencimento;
    document.getElementById('billObservation').value = bill.observacao || '';
    
    document.getElementById('billModal').style.display = 'flex';
}

function deleteBillPay(id) {
    if (confirm('Tem certeza que deseja excluir esta conta?')) {
        deleteItem(STORAGE_KEYS.BILLS_PAY, id);
        loadBillsPay();
    }
}

function markAsPaid(id) {
    const dataPagamento = prompt('Digite a data de pagamento (YYYY-MM-DD):', new Date().toISOString().split('T')[0]);
    if (!dataPagamento) return;
    
    const bills = getData(STORAGE_KEYS.BILLS_PAY);
    const bill = bills.find(b => b.id === id);
    if (!bill) return;
    
    const vencimento = new Date(bill.dataVencimento);
    const pagamento = new Date(dataPagamento);
    const status = pagamento > vencimento ? 'paga após vencimento' : 'paga';
    
    updateItem(STORAGE_KEYS.BILLS_PAY, id, { ...bill, dataPagamento, status });
    loadBillsPay();
}

function formatDate(dateStr) {
    if (!dateStr) return '-';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
}

function getStatusText(status) {
    const statusMap = {
        'pendente': 'Pendente',
        'paga': 'Paga',
        'paga após vencimento': 'Paga com Atraso',
        'vencida': 'Vencida'
    };
    return statusMap[status] || status;
}

// Carregar categorias no select
function loadCategoriesSelect() {
    const categories = getCategoriesByType('saida');
    const select = document.getElementById('billCategory');
    select.innerHTML = '<option value="">Selecione uma categoria</option>' + 
        categories.map(c => `<option value="${c.nome}">${c.nome}</option>`).join('');
}

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    loadCategoriesSelect();
    loadBillsPay();
});