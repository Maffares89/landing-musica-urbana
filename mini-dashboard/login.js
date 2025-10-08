const loginForm = document.getElementById('loginForm');
const errorMsg = document.getElementById('error');

// Usuario y contraseña de prueba
const USER = "admin";
const PASS = "1234";

loginForm.addEventListener('submit', function(e){
  e.preventDefault();

  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  if(username === USER && password === PASS){
     localStorage.setItem("logeado", "true");
    // Login correcto → redirigir al dashboard
    window.location.href = "index.html";
  } else {
    // Mostrar error
    errorMsg.textContent = "Usuario o contraseña incorrectos";
  }
});
