import { $, $$, esc } from '../../core/dom.js';
import { getState, loadContent, saveContent } from '../../core/store.js';
import { api } from '../../core/api.js';
import { toast } from '../toast/index.js';
import { contactForm, bindContactForm } from './forms/contact.js';
import { mountProjectForm } from './forms/project.js';

let authorized = false;
let mode = 'projects';
const dialog = () => $('#adminDialog');
const surface = () => $('#adminContent');

function adminHeader() {
  return (
    '<span class="eyebrow dark-label">Portfolio management</span><h2>Make it yours.</h2>' +
    '<p>Manage published projects and update contact information. Changes are saved to the portfolio.</p>' +
    '<div class="admin-toolbar"><button class="button ' +
    (mode === 'projects' ? 'solid' : 'outline') +
    '" data-mode="projects">Projects</button><button class="button ' +
    (mode === 'contact' ? 'solid' : 'outline') +
    '" data-mode="contact">Contact &amp; links</button><a class="button outline" href="/signout-with-chatgpt?return_to=%2F" target="_top">Sign out</a></div>'
  );
}
function projectList(projects) {
  return (
    '<div class="admin-list">' +
    (projects.length
      ? projects
          .map(
            (project) =>
              '<div class="admin-row"><div><strong>' +
              esc(project.title) +
              '</strong><small>' +
              esc(project.category) +
              (project.demo ? ' · Illustrative concept' : '') +
              '</small></div><div class="admin-row-actions"><button class="sm-button outline" data-edit="' +
              esc(project.id) +
              '">Edit</button><button class="sm-button danger" data-remove="' +
              esc(project.id) +
              '">Remove</button></div></div>',
          )
          .join('')
      : '<p>No projects yet.</p>') +
    '</div><button class="button solid" id="addProject">Add project</button>'
  );
}
async function persist(next) {
  await saveContent(next);
  toast('Saved portfolio changes');
}
function showProject(project) {
  mountProjectForm(surface(), project, {
    onCancel: renderAdmin,
    onSave: async (updated, edit) => {
      const state = getState();
      const projects = edit
        ? state.projects.map((old) => (old.id === updated.id ? updated : old))
        : [...state.projects, updated];
      await persist({ ...state, projects });
      renderAdmin();
    },
  });
}
function renderAdmin() {
  if (!authorized) return;
  const root = surface();
  const state = getState();
  root.innerHTML =
    adminHeader() +
    (mode === 'projects' ? projectList(state.projects) : contactForm(state.contact));
  $$('[data-mode]', root).forEach((button) =>
    button.addEventListener('click', () => {
      mode = button.dataset.mode;
      renderAdmin();
    }),
  );
  if (mode === 'contact') {
    bindContactForm(root, async (contact) => {
      await persist({ ...getState(), contact });
      renderAdmin();
    });
    return;
  }
  $('#addProject', root).addEventListener('click', () => showProject());
  $$('[data-edit]', root).forEach((button) =>
    button.addEventListener('click', () =>
      showProject(getState().projects.find((project) => project.id === button.dataset.edit)),
    ),
  );
  $$('[data-remove]', root).forEach((button) =>
    button.addEventListener('click', async () => {
      const project = getState().projects.find((item) => item.id === button.dataset.remove);
      if (!project || !confirm('Remove "' + project.title + '" from the portfolio?')) return;
      button.disabled = true;
      try {
        const current = getState();
        await persist({
          ...current,
          projects: current.projects.filter((item) => item.id !== project.id),
        });
        renderAdmin();
      } catch (error) {
        toast(error.message);
        button.disabled = false;
      }
    }),
  );
}
export async function openAdmin() {
  dialog().showModal();
  const root = surface();
  root.innerHTML = '<h2>Portfolio editor</h2><p>Checking admin access…</p>';
  try {
    const access = await api('/api/admin');
    authorized = access.authorized;
    if (!authorized) {
      root.innerHTML =
        '<h2>Admin access</h2><p>' +
        esc(
          access.signedIn
            ? 'This signed-in account is not authorized to edit Asmi’s portfolio. Sign in using the designated admin account.'
            : 'Sign in with the designated admin account to manage projects and contact details.',
        ) +
        '</p><a class="button solid" href="/signin-with-chatgpt?return_to=%2F%3Fadmin%3D1" target="_top">Sign in with ChatGPT</a>' +
        (access.signedIn
          ? '<p style="margin-top:16px"><a class="underlink" href="/signout-with-chatgpt?return_to=%2F" target="_top">Sign out of current account</a></p>'
          : '');
      return;
    }
    // Do not edit fallback content if the production database is temporarily unavailable.
    await loadContent({ strict: true });
    renderAdmin();
  } catch (error) {
    root.innerHTML =
      '<h2>Portfolio editor</h2><p class="form-error">' + esc(error.message) + '</p>';
  }
}
export function initAdmin() {
  $('#adminOpen').addEventListener('click', openAdmin);
  if (new URLSearchParams(location.search).has('admin')) setTimeout(openAdmin, 400);
}
