function createLoginLayout() {
  const mainCard = document.createElement('div');
  mainCard.id = 'mainCard';

  const tabSelector = document.createElement('div');
  tabSelector.id = 'tabSelector';
  mainCard.appendChild(tabSelector);

  // tabs
  const loginTabSwitch = document.createElement('button');
  loginTabSwitch.id = 'loginSwitch';
  loginTabSwitch.className = 'tab';
  loginTabSwitch.textContent = 'Login';
  tabSelector.appendChild(loginTabSwitch);

  const registerTabSwitch = document.createElement('button');
  registerTabSwitch.id = 'registerSwitch';
  registerTabSwitch.className = 'tab';
  registerTabSwitch.textContent = 'Register';
  tabSelector.appendChild(registerTabSwitch);

  // message
  const message = document.createElement('h2');
  message.id = 'welcomeMessage';
  mainCard.appendChild(message);

  // form
  mainCard.appendChild(createLoginForm());
  mainCard.appendChild(createRegisterForm());

  // switch listeners
  loginTabSwitch.addEventListener('click', switchToLogin);
  registerTabSwitch.addEventListener('click', switchToRegister);

  return mainCard;
}

function toggleActiveTab(tab) {
  document
    .querySelector('#loginForm')
    ?.classList.toggle('hidden', tab === 'register');
  document
    .querySelector('#registerForm')
    ?.classList.toggle('hidden', tab === 'login');
  document
    .querySelector('#loginSwitch')
    .classList.toggle('active', tab === 'login');
  document
    .querySelector('#registerSwitch')
    .classList.toggle('active', tab === 'register');
}

function switchToLogin() {
  document.querySelector('#welcomeMessage').textContent = 'Welcome!';
  toggleActiveTab('login');
}
function switchToRegister() {
  document.querySelector('#welcomeMessage').textContent = 'Sign up!';
  toggleActiveTab('register');
}

function createLoginForm() {
  const loginForm = document.createElement('form');
  loginForm.id = 'loginForm';
  loginForm.action = '';
  loginForm.method = 'POST';

  const userLabel = document.createElement('label');
  userLabel.htmlFor = 'loginUsername';
  userLabel.textContent = 'Username *:';

  const user = document.createElement('input');
  user.type = 'text';
  user.required = true;
  user.name = 'username';
  user.id = 'loginUsername';
  user.placeholder = 'Username';
  user.minLength = 4;
  user.maxLength = 50;

  const passLabel = document.createElement('label');
  passLabel.htmlFor = 'loginPassword';
  passLabel.textContent = 'Password *:';

  const pass = document.createElement('input');
  pass.type = 'password';
  pass.required = true;
  pass.name = 'password';
  pass.id = 'loginPassword';
  pass.placeholder = 'Password';
  pass.minLength = 4;

  const loginButton = document.createElement('button');
  loginButton.type = 'submit';
  loginButton.textContent = 'Login';

  const userDiv = document.createElement('div');
  userDiv.appendChild(userLabel);
  userDiv.appendChild(user);
  userDiv.appendChild(document.createElement('span'));

  const passDiv = document.createElement('div');
  passDiv.appendChild(passLabel);
  passDiv.appendChild(pass);
  passDiv.appendChild(document.createElement('span'));

  loginForm.appendChild(userDiv);
  loginForm.appendChild(passDiv);
  loginForm.appendChild(loginButton);

  return loginForm;
}

function createRegisterForm() {
  const registerForm = document.createElement('form');
  registerForm.id = 'registerForm';
  registerForm.action = '';
  registerForm.method = 'POST';

  const userLabel = document.createElement('label');
  userLabel.htmlFor = 'registerUsername';
  userLabel.textContent = 'Username *:';

  const user = document.createElement('input');
  user.type = 'text';
  user.required = true;
  user.name = 'username';
  user.id = 'registerUsername';
  user.placeholder = 'Username';
  user.minLength = 4;
  user.maxLength = 50;

  const passLabel = document.createElement('label');
  passLabel.htmlFor = 'registerPassword';
  passLabel.textContent = 'Password *:';

  const pass = document.createElement('input');
  pass.type = 'password';
  pass.required = true;
  pass.name = 'password';
  pass.id = 'registerPassword';
  pass.placeholder = 'Password';
  pass.minLength = 4;

  const nameLabel = document.createElement('label');
  nameLabel.htmlFor = 'fullName';
  nameLabel.textContent = 'Full Name *:';

  const name = document.createElement('input');
  name.type = 'text';
  name.required = true;
  name.name = 'fullName';
  name.id = 'fullName';
  name.placeholder = 'Full_Name';
  name.minLength = 2;
  name.maxLength = 50;

  const registerButton = document.createElement('button');
  registerButton.type = 'submit';
  registerButton.textContent = 'Register';

  const userDiv = document.createElement('div');
  userDiv.appendChild(userLabel);
  userDiv.appendChild(user);
  userDiv.appendChild(document.createElement('span'));

  const passDiv = document.createElement('div');
  passDiv.appendChild(passLabel);
  passDiv.appendChild(pass);
  passDiv.appendChild(document.createElement('span'));

  const nameDiv = document.createElement('div');
  nameDiv.appendChild(nameLabel);
  nameDiv.appendChild(name);
  nameDiv.appendChild(document.createElement('span'));

  registerForm.appendChild(userDiv);
  registerForm.appendChild(passDiv);
  registerForm.appendChild(nameDiv);
  registerForm.appendChild(registerButton);

  return registerForm;
}

export { createLoginLayout, switchToLogin, switchToRegister };
