// Gerenciamento de dados no localStorage
const STORAGE_KEYS = {
    CATEGORIES: 'sm_categories',
    EMPLOYEES: 'sm_employees',
    BILLS_PAY: 'sm_bills_pay',
    BILLS_RECEIVE: 'sm_bills_receive',
    ADVANCES: 'sm_advances'
};

// Dados iniciais
const initialCategories = [
    { id: 1, nome: 'Fornecedor', tipo: 'saida', cor: '#dc3545' },
    { id: 2, nome: 'Energia', tipo: 'saida', cor: '#fd7e14' },
    { id: 3, nome: 'Água', tipo: 'saida', cor: '#20c997' },
    { id: 4, nome: 'Aluguel', tipo: 'saida', cor: '#6c757d' },
    { id: 5, nome: 'Manutenção', tipo: 'saida', cor: '#ffc107' },
    { id: 6, nome: 'Impostos', tipo: 'saida', cor: '#dc3545' },
    { id: 7, nome: 'Folha de Pagamento', tipo: 'saida', cor: '#007bff' },
    { id: 8, nome: 'Vendas', tipo: 'entrada', cor: '#28a745' },
    { id: 9, nome: 'Recebimento de Cliente', tipo: 'entrada', cor: '#17a2b8' },
    { id: 10, nome: 'PIX', tipo: 'entrada', cor: '#6f42c1' },
    { id: 11, nome: 'Cartão', tipo: 'entrada', cor: '#e83e8c' },
    { id: 12, nome: 'Dinheiro', tipo: 'entrada', cor: '#28a745' }
];

const initialEmployees = [
    { id: 1, nome: 'Maria Silva', cpf: '123.456.789-00', cargo: 'Gerente', telefone: '(11) 99999-9999', admissao: '2024-01-15', status: 'ativo' },
    { id: 2, nome: 'João Santos', cpf: '987.654.321-00', cargo: 'Caixa', telefone: '(11) 98888-8888', admissao: '2024-02-01', status: 'ativo' },
    { id: 3, nome: 'Ana Oliveira', cpf: '456.789.123-00', cargo: 'Estoquista', telefone: '(11) 97777-7777', admissao: '2024-03-10', status: 'ativo' }
];

// Inicializar dados
function initStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(initialCategories));
    }
    if (!localStorage.getItem(STORAGE_KEYS.EMPLOYEES)) {
        localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(initialEmployees));
    }
    if (!localStorage.getItem(STORAGE_KEYS.BILLS_PAY)) {
        localStorage.setItem(STORAGE_KEYS.BILLS_PAY, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.BILLS_RECEIVE)) {
        localStorage.setItem(STORAGE_KEYS.BILLS_RECEIVE, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ADVANCES)) {
        localStorage.setItem(STORAGE_KEYS.ADVANCES, JSON.stringify([]));
    }
}

// Funções CRUD genéricas
function getData(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function addItem(key, item) {
    const items = getData(key);
    item.id = Date.now();
    items.push(item);
    saveData(key, items);
    return item;
}

function updateItem(key, id, updatedItem) {
    const items = getData(key);
    const index = items.findIndex(i => i.id == id);
    if (index !== -1) {
        items[index] = { ...items[index], ...updatedItem, id: parseInt(id) };
        saveData(key, items);
        return true;
    }
    return false;
}

function deleteItem(key, id) {
    const items = getData(key);
    const filtered = items.filter(i => i.id != id);
    saveData(key, filtered);
    return true;
}

// Funções específicas
function getCategoriesByType(tipo) {
    const categories = getData(STORAGE_KEYS.CATEGORIES);
    return categories.filter(c => c.tipo === tipo);
}

function getEmployeesByStatus(status) {
    const employees = getData(STORAGE_KEYS.EMPLOYEES);
    return employees.filter(e => e.status === status);
}

function getAdvancesByEmployee(employeeId, year, month) {
    const advances = getData(STORAGE_KEYS.ADVANCES);
    return advances.filter(a => {
        const date = new Date(a.data);
        return a.funcionarioId == employeeId && 
               date.getFullYear() == year && 
               date.getMonth() == month;
    });
}

function getTotalAdvancesByMonth(year, month) {
    const advances = getData(STORAGE_KEYS.ADVANCES);
    return advances.filter(a => {
        const date = new Date(a.data);
        return date.getFullYear() == year && date.getMonth() == month;
    }).reduce((sum, a) => sum + a.valor, 0);
}

// Inicializar
initStorage();