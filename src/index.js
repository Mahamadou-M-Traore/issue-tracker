import './styles.css';
import { state } from './state.js';
import {
  loginRequest,
  registerRequest,
  logoutRequest,
  getProfileRequest,
} from './api/auth.api.js';
import {
  createDashboardLayout,
  createAdminModal,
  createUserModal,
} from './UI/dashboard.js';
import { createLoginLayout, switchToLogin } from './UI/login.js';
import { renderDashboard, loadDashboardData } from './render.js';

// Setup Event Listeners for login page
async function validateLogin(event) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);
  const data = {
    username: formData.get('username'),
    password: formData.get('password'),
  };
  const result = await loginRequest(data);

  if (result.success) {
    state.user = {
      publicId: result.publicId,
      fullName: result.fullName,
      role: result.role,
    };
    await loadDashboardData();
    showDashboard();
  } else alert(result.error);
}
async function validateRegister(event) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);
  const data = {
    username: formData.get('username'),
    password: formData.get('password'),
    fullName: formData.get('fullName'),
  };
  const result = await registerRequest(data);

  if (!result.success) alert(result.error || 'Registration failed');
  else {
    alert('Registartion successful!');
    switchToLogin();
  }
}
function setupLoginListeners() {
  document
    .querySelector('#loginForm')
    .addEventListener('submit', validateLogin);

  document
    .querySelector('#registerForm')
    .addEventListener('submit', validateRegister);
}

// Setup Event for Dashboard Page
/**
 * status filter buttons { #all/available/inProgress/finished + IssuesFilter }
 * their counters need to be updated as well { filterButtonID + Counter }
 * user info in #userFullName and #userRole
 * assignedToggle
 * priority tabs: { #all/high/medium/low + PriorityTab }
 * #issuesSection for adding issue cards via createIssueCard
 */
function setupDashboardListeners() {
  document
    .querySelector('#logoutButton')
    .addEventListener('click', handleLogout);
}

async function handleLogout() {
  await logoutRequest();

  state.user = null;
  state.users = [];
  state.issues = [];

  showLogin();
}

// SHOW PAGES FUNCTIONS
function showLogin() {
  // Clear Cookie
  const body = document.querySelector('body');
  body.innerHTML = '';
  body.appendChild(createLoginLayout());
  setupLoginListeners();
  switchToLogin();
}

function showDashboard() {
  const body = document.querySelector('body');
  body.innerHTML = '';

  const dashboard = createDashboardLayout();
  if (state.user.role === 'admin') dashboard.appendChild(createAdminModal());
  else dashboard.appendChild(createUserModal());

  body.appendChild(dashboard);

  renderDashboard();
  setupDashboardListeners();
}

// INIT
async function init() {
  try {
    const result = await getProfileRequest();
    if (!result.success) {
      showLogin();
      return;
    }

    state.user = {
      publicId: result.publicId,
      fullName: result.fullName,
      role: result.role,
    };
    await loadDashboardData();
    showDashboard();
  } catch (error) {
    console.error(error);
    showLogin();
  }
}

init();
//showLogin();
