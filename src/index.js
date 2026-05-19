import './styles.css';
import { state } from './state.js';
import {
  loginRequest,
  registerRequest,
  logoutRequest,
  getProfileRequest,
} from './api/auth.api.js';
import {
  assignIssueRequest,
  createIssueRequest,
  deleteIssueRequest,
  updateIssueStatusRequest,
} from './api/issues.api.js';
import {
  createDashboardLayout,
  createAdminModal,
  createUserModal,
} from './UI/dashboard.js';
import { createLoginLayout, switchToLogin } from './UI/login.js';
import {
  renderDashboard,
  loadDashboardData,
  toggleIssues,
  selectStatus,
  selectPriority,
} from './render.js';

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
function setupDashboardListeners() {
  document
    .querySelector('#logoutButton')
    .addEventListener('click', handleLogout);

  document
    .querySelector('#assignedToggle')
    .addEventListener('input', toggleIssues);

  document
    .querySelectorAll('.priorityTab')
    .forEach((node) => node.addEventListener('click', selectPriority));

  document
    .querySelectorAll('.statusFilter')
    .forEach((node) => node.addEventListener('click', selectStatus));

  document
    .querySelector('#issueForm')
    .addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.target;
      const formData = new FormData(form);
      const data = {
        title: formData.get('title'),
        description: formData.get('description'),
        priority: formData.get('priority'),
      };
      const result = await createIssueRequest(data);
      if (!result.success) alert(result.error || 'Issue Creation Failed');
      else {
        await loadDashboardData();
        await renderDashboard();
        event.target.closest('#issueModalOverlay').classList.add('hidden');
      }
    });

  // TODO: Fix listeners getting removed
  const cardModal = document.querySelector('#detailsModalOverlay');
  const selector = document.querySelector('#assignUserSelect');

  document.querySelectorAll('.issueCard').forEach((node) =>
    node.addEventListener('click', () => {
      cardModal.classList.toggle('hidden');
      state.selectedIssue = node.dataset.issueId;
    })
  );

  document
    .querySelector('#closeDetailsModalButton')
    .addEventListener('click', () => {
      cardModal.classList.toggle('hidden');
      state.selectedIssue = null;
    });
  document
    .querySelector('#updateIssueStatusButton')
    .addEventListener('click', async () => {
      const result = await updateIssueStatusRequest(
        state.selectedIssue,
        'finished'
      );
      if (result.success === true) {
        await loadDashboardData();
        await renderDashboard();
      } else console.log(result.error);
      cardModal.classList.toggle('hidden');
    });

  if (state.user.role === 'admin') {
    document
      .querySelector('#assignIssueButton')
      .addEventListener('click', async () => {
        const result = await assignIssueRequest(
          state.selectedIssue,
          selector.value
        );

        if (result.success === true) {
          await updateIssueStatusRequest(state.selectedIssue, 'in_progress');
          await loadDashboardData();
          await renderDashboard();
        } else console.log(result.error);
        cardModal.classList.toggle('hidden');
      });

    document
      .querySelector('#deleteIssueButton')
      .addEventListener('click', async () => {
        const result = await deleteIssueRequest(state.selectedIssue);
        if (result.success === true) {
          await loadDashboardData();
          await renderDashboard();
        } else console.log(result.error);
        cardModal.classList.toggle('hidden');
      });
  }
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

  // ORDER IS IMPORTANT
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
      userId: result.user.userId,
      fullName: result.user.fullName,
      role: result.user.role,
    };
    await loadDashboardData();
    showDashboard();
  } catch (error) {
    console.error(error);
    showLogin();
  }
}

init();
