// Autenticação do Sistema
const VALID_USER = 'admin';
const VALID_PASS = '123';

// Verificar se está logado
function checkAuth() {
    const loggedIn = sessionStorage.getItem('loggedIn');
    if (!loggedIn && window.location.pathname.indexOf('login.html') === -1) {
        window.location.href = '../login.html';
    }
}

// Fazer login
function doLogin(username, password) {
    if (username === VALID_USER && password === VALID_PASS) {
        sessionStorage.setItem('loggedIn', 'true');
        return true;
    }
    return false;
}

// Fazer logout
function doLogout() {
    sessionStorage.removeItem('loggedIn');
    window.location.href = '../login.html';
}

// Event listener para login
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        if (doLogin(username, password)) {
            window.location.href = 'index.html';
        } else {
            const errorMsg = document.getElementById('errorMessage');
            errorMsg.style.display = 'block';
            setTimeout(() => {
                errorMsg.style.display = 'none';
            }, 3000);
        }
    });
}