import { getFullName, getIssueStatus } from '../utils.js';
import { updateSelectedIssue } from '../utils.js';

function createDashboardLayout() {
  const dashboardContainer = document.createElement('div');
  dashboardContainer.id = 'dashboardContainer';

  dashboardContainer.appendChild(createSidebar());
  dashboardContainer.appendChild(createDashboardContent());
  dashboardContainer.appendChild(createIssueModal());

  return dashboardContainer;
}

function createSidebar() {
  const sidebar = document.createElement('aside');
  sidebar.id = 'sidebar';

  const userSection = document.createElement('div');
  userSection.id = 'userSection';

  const userFullName = document.createElement('h2');
  userFullName.id = 'userFullName';
  userFullName.textContent = 'user.fullName';

  const userRole = document.createElement('span');
  userRole.id = 'userRole';
  userRole.textContent = 'user.role';

  userSection.appendChild(userFullName);
  userSection.appendChild(userRole);

  // status
  const statusSection = document.createElement('div');
  statusSection.id = 'statusSection';

  const statusTitle = document.createElement('h3');
  statusTitle.textContent = 'Status';

  //////// Toggle
  const toggleDiv = document.createElement('div');
  toggleDiv.id = 'toggleContainer';

  const toggle = document.createElement('input');
  toggle.id = 'assignedToggle';
  toggle.type = 'checkbox';
  toggle.name = 'myIssues';

  const toggleLabel = document.createElement('label');
  toggleLabel.textContent = 'My Issues';
  toggleLabel.htmlFor = 'assignedToggle';

  toggleDiv.appendChild(toggleLabel);
  toggleDiv.appendChild(toggle);

  //////////
  const statusHeader = document.createElement('dv');
  statusHeader.id = 'statusHeader';

  statusHeader.appendChild(statusTitle);
  statusHeader.appendChild(toggleDiv);

  statusSection.appendChild(statusHeader);

  // filters
  const statusFilters = document.createElement('div');
  statusFilters.id = 'statusFilters';

  statusFilters.appendChild(createStatusFilterButton('All', 'allIssuesFilter'));
  statusFilters.appendChild(
    createStatusFilterButton('Available', 'availableIssuesFilter')
  );
  statusFilters.appendChild(
    createStatusFilterButton('In Progress', 'inProgressIssuesFilter')
  );
  statusFilters.appendChild(
    createStatusFilterButton('Finished', 'finishedIssuesFilter')
  );

  statusSection.appendChild(statusFilters);

  // bottom buttons
  const sidebarActions = document.createElement('div');
  sidebarActions.id = 'sidebarActions';

  const addIssueButton = document.createElement('button');
  addIssueButton.id = 'addIssueButton';
  addIssueButton.textContent = '+';
  addIssueButton.addEventListener('click', () => {
    const modal = document.querySelector('#issueModalOverlay');
    modal.classList.toggle('hidden');
  });

  const logoutButton = document.createElement('button');
  logoutButton.id = 'logoutButton';
  logoutButton.textContent = 'Logout';

  sidebarActions.appendChild(logoutButton);
  sidebarActions.appendChild(addIssueButton);

  sidebar.appendChild(userSection);
  sidebar.appendChild(statusSection);
  sidebar.appendChild(sidebarActions);

  return sidebar;
}

function createStatusFilterButton(label, id) {
  const filterButton = document.createElement('button');
  filterButton.id = id;
  filterButton.className = 'statusFilter';

  const filterLabel = document.createElement('span');
  filterLabel.textContent = label;

  const filterCount = document.createElement('span');
  filterCount.className = 'statusCount';
  filterCount.id = `${id}Counter`;
  filterCount.textContent = 0;

  filterButton.appendChild(filterLabel);
  filterButton.appendChild(filterCount);

  return filterButton;
}

function createDashboardContent() {
  const dashboardContent = document.createElement('div');
  dashboardContent.id = 'dashboardContent';

  dashboardContent.appendChild(createPriorityTabs());

  const issuesSection = document.createElement('div');
  issuesSection.id = 'issues';
  dashboardContent.appendChild(issuesSection);

  return dashboardContent;
}

function createPriorityTabs() {
  const priorityTabs = document.createElement('div');
  priorityTabs.id = 'priorityTabs';

  const allTab = document.createElement('button');
  allTab.id = 'allPriorityTab';
  allTab.className = 'priorityTab';
  allTab.textContent = 'All';

  const highTab = document.createElement('button');
  highTab.id = 'highPriorityTab';
  highTab.className = 'priorityTab';
  highTab.textContent = 'High';

  const mediumTab = document.createElement('button');
  mediumTab.id = 'mediumPriorityTab';
  mediumTab.className = 'priorityTab';
  mediumTab.textContent = 'Medium';

  const lowTab = document.createElement('button');
  lowTab.id = 'lowPriorityTab';
  lowTab.className = 'priorityTab';
  lowTab.textContent = 'Low';

  priorityTabs.appendChild(allTab);
  priorityTabs.appendChild(highTab);
  priorityTabs.appendChild(mediumTab);
  priorityTabs.appendChild(lowTab);

  return priorityTabs;
}

function createIssueCard(issue) {
  const issueCard = document.createElement('button');
  issueCard.className = 'issueCard';
  issueCard.dataset.issueId = issue.public_id;

  // top row
  const cardHeader = document.createElement('div');
  cardHeader.className = 'issueCardHeader';

  const issueTitle = document.createElement('h3');
  issueTitle.className = 'issueTitle';
  issueTitle.textContent = issue.title;

  const priorityIndicator = document.createElement('span');
  priorityIndicator.className = `${issue.priority}Indicator`;

  cardHeader.appendChild(issueTitle);
  cardHeader.appendChild(priorityIndicator);

  // description
  const issueDescription = document.createElement('p');
  issueDescription.className = 'issueDescription';
  issueDescription.textContent = issue.description;

  // assigned user
  const assignedUserRow = document.createElement('div');
  assignedUserRow.className = 'issueAssignedUserRow';

  const assignedUserLabel = document.createElement('span');
  assignedUserLabel.textContent = 'Assigned To:';

  const assignedUser = document.createElement('span');
  assignedUser.className = 'assignedUser';
  assignedUser.textContent = getFullName(issue.assigned_to);

  assignedUserRow.appendChild(assignedUserLabel);
  assignedUserRow.appendChild(assignedUser);

  // footer
  const issueFooter = document.createElement('div');
  issueFooter.className = 'issueFooter';

  const issueTimestampContainer = document.createElement('div');
  issueTimestampContainer.className = 'issueTimestampContainer';

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const createdAt = document.createElement('span');
  createdAt.className = 'createdAt';
  createdAt.textContent = `Created: ${new Date(issue.date_created).toLocaleString('en-GB', { timeZone })}`;

  issueTimestampContainer.appendChild(createdAt);

  if (issue.completed_at) {
    const finishedAt = document.createElement('span');
    finishedAt.className = 'finishedAt';
    finishedAt.textContent = `Finished: ${new Date(issue.completed_at).toLocaleString('en-GB', { timeZone })}`;

    issueTimestampContainer.appendChild(finishedAt);
  }

  const issueStatus = document.createElement('span');
  issueStatus.className = `issueStatus ${issue.status}`;
  issueStatus.textContent = getIssueStatus(issue);

  issueFooter.appendChild(issueTimestampContainer);
  issueFooter.appendChild(issueStatus);

  issueCard.appendChild(cardHeader);
  issueCard.appendChild(issueDescription);
  issueCard.appendChild(assignedUserRow);
  issueCard.appendChild(issueFooter);

  issueCard.addEventListener('click', () => {
    document.querySelector('#detailsModalOverlay').classList.toggle('hidden');
    updateSelectedIssue(issueCard.dataset.issueId);
  });

  return issueCard;
}

function clearIssues() {
  document.querySelector('#issues').innerHTML = '';
}

function createIssueModal() {
  const issueModalOverlay = document.createElement('div');
  issueModalOverlay.id = 'issueModalOverlay';
  issueModalOverlay.className = 'hidden';

  const issueModal = document.createElement('div');
  issueModal.id = 'issueModal';

  const issueModalTitle = document.createElement('h2');
  issueModalTitle.textContent = 'Create Issue';

  const issueForm = document.createElement('form');
  issueForm.id = 'issueForm';

  // title
  const titleDiv = document.createElement('div');

  const titleLabel = document.createElement('label');
  titleLabel.htmlFor = 'issueTitle';
  titleLabel.textContent = 'Issue Title *:';

  const titleInput = document.createElement('input');
  titleInput.type = 'text';
  titleInput.id = 'issueTitle';
  titleInput.name = 'title';
  titleInput.required = true;

  titleDiv.appendChild(titleLabel);
  titleDiv.appendChild(titleInput);

  // description
  const descriptionDiv = document.createElement('div');

  const descriptionLabel = document.createElement('label');
  descriptionLabel.htmlFor = 'issueDescription';
  descriptionLabel.textContent = 'Description *:';

  const descriptionInput = document.createElement('textarea');
  descriptionInput.id = 'issueDescription';
  descriptionInput.name = 'description';
  descriptionInput.required = true;

  descriptionDiv.appendChild(descriptionLabel);
  descriptionDiv.appendChild(descriptionInput);

  // priority
  const priorityDiv = document.createElement('div');

  const priorityLabel = document.createElement('label');
  priorityLabel.htmlFor = 'issuePriority';
  priorityLabel.textContent = 'Priority *:';

  const prioritySelect = document.createElement('select');
  prioritySelect.id = 'issuePriority';
  prioritySelect.name = 'priority';

  const highOption = document.createElement('option');
  highOption.value = 'high';
  highOption.textContent = 'High';

  const mediumOption = document.createElement('option');
  mediumOption.value = 'medium';
  mediumOption.textContent = 'Medium';

  const lowOption = document.createElement('option');
  lowOption.value = 'low';
  lowOption.textContent = 'Low';

  prioritySelect.appendChild(highOption);
  prioritySelect.appendChild(mediumOption);
  prioritySelect.appendChild(lowOption);

  priorityDiv.appendChild(priorityLabel);
  priorityDiv.appendChild(prioritySelect);

  // buttons
  const issueModalButtons = document.createElement('div');
  issueModalButtons.id = 'issueModalButtons';

  const createIssueButton = document.createElement('button');
  createIssueButton.type = 'submit';
  createIssueButton.textContent = 'Create';

  const closeIssueModalButton = document.createElement('button');
  closeIssueModalButton.type = 'button';
  closeIssueModalButton.id = 'closeIssueModalButton';
  closeIssueModalButton.textContent = 'Cancel';
  closeIssueModalButton.addEventListener('click', () =>
    document.querySelector('#issueModalOverlay').classList.add('hidden')
  );

  issueModalButtons.appendChild(createIssueButton);
  issueModalButtons.appendChild(closeIssueModalButton);

  issueForm.appendChild(titleDiv);
  issueForm.appendChild(descriptionDiv);
  issueForm.appendChild(priorityDiv);
  issueForm.appendChild(issueModalButtons);

  issueModal.appendChild(issueModalTitle);
  issueModal.appendChild(issueForm);

  issueModalOverlay.appendChild(issueModal);

  return issueModalOverlay;
}

function createAdminModal() {
  const detailsModalOverlay = document.createElement('div');
  detailsModalOverlay.id = 'detailsModalOverlay';
  detailsModalOverlay.className = 'hidden';

  const detailsModal = document.createElement('div');
  detailsModal.id = 'detailsModal';

  const detailsHeader = document.createElement('div');
  detailsHeader.id = 'detailsHeader';

  const detailsTitle = document.createElement('h2');
  detailsTitle.id = 'detailsTitle';

  detailsHeader.appendChild(detailsTitle);

  const detailsContent = document.createElement('div');
  detailsContent.id = 'detailsContent';

  const detailsActions = document.createElement('div');
  detailsActions.id = 'detailsActions';

  const assignUserDiv = document.createElement('div');

  const assignUserLabel = document.createElement('label');
  assignUserLabel.htmlFor = 'assignUserSelect';
  assignUserLabel.textContent = 'Assign User:';

  const assignUserSelect = document.createElement('select');
  assignUserSelect.id = 'assignUserSelect';
  assignUserSelect.name = 'userId';

  assignUserDiv.appendChild(assignUserLabel);
  assignUserDiv.appendChild(assignUserSelect);

  const assignButton = document.createElement('button');
  assignButton.id = 'assignIssueButton';
  assignButton.textContent = 'Assign';

  const deleteButton = document.createElement('button');
  deleteButton.id = 'deleteIssueButton';
  deleteButton.textContent = 'Delete';

  const updateStatusButton = document.createElement('button');
  updateStatusButton.id = 'updateIssueStatusButton';
  updateStatusButton.textContent = 'Progress Issue';

  detailsActions.appendChild(assignUserDiv);
  detailsActions.appendChild(assignButton);
  detailsActions.appendChild(deleteButton);
  detailsActions.appendChild(updateStatusButton);

  const closeDetailsModalButton = document.createElement('button');
  closeDetailsModalButton.id = 'closeDetailsModalButton';
  closeDetailsModalButton.textContent = 'Close';
  closeDetailsModalButton.addEventListener('click', () => {
    document.querySelector('#detailsModalOverlay').classList.toggle('hidden');
    updateSelectedIssue(null);
  });

  detailsModal.appendChild(detailsHeader);
  detailsModal.appendChild(detailsContent);
  detailsModal.appendChild(detailsActions);
  detailsModal.appendChild(closeDetailsModalButton);

  detailsModalOverlay.appendChild(detailsModal);

  return detailsModalOverlay;
}

function createUserModal() {
  const detailsModalOverlay = document.createElement('div');
  detailsModalOverlay.id = 'detailsModalOverlay';
  detailsModalOverlay.className = 'hidden';

  const detailsModal = document.createElement('div');
  detailsModal.id = 'detailsModal';

  const detailsHeader = document.createElement('div');
  detailsHeader.id = 'detailsHeader';

  const detailsTitle = document.createElement('h2');
  detailsTitle.id = 'detailsTitle';

  detailsHeader.appendChild(detailsTitle);

  const detailsContent = document.createElement('div');
  detailsContent.id = 'detailsContent';

  // role based controls
  const detailsActions = document.createElement('div');
  detailsActions.id = 'detailsActions';
  const updateStatusButton = document.createElement('button');
  updateStatusButton.id = 'updateIssueStatusButton';
  updateStatusButton.textContent = 'Mark As Finished';

  detailsActions.appendChild(updateStatusButton);

  const closeDetailsModalButton = document.createElement('button');
  closeDetailsModalButton.id = 'closeDetailsModalButton';
  closeDetailsModalButton.textContent = 'Close';

  detailsModal.appendChild(detailsHeader);
  detailsModal.appendChild(detailsContent);
  detailsModal.appendChild(detailsActions);
  detailsModal.appendChild(closeDetailsModalButton);

  detailsModalOverlay.appendChild(detailsModal);

  return detailsModalOverlay;
}

export {
  createDashboardLayout,
  clearIssues,
  createIssueCard,
  createIssueModal,
  createAdminModal,
  createUserModal,
};
