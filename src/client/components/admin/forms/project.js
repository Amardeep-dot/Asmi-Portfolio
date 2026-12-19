import { $, $$, esc, safeUrl } from '../../../core/dom.js';
import { api } from '../../../core/api.js';
import { categories } from '../../../data/projects.js';
import { toast } from '../../toast/index.js';

const newProject = () => ({
  id: crypto.randomUUID(),
  title: '',
  category: 'Graphic design',
  description: '',
  challenge: '',
  approach: '',
  outcome: '',
  role: '',
  link: '',
  theme: 'generic',
  demo: false,
  images: [],
});
function field(label, name, value, maxLength, required = false) {
  return (
    '<label>' +
    label +
    '<textarea name="' +
    name +
    '" maxlength="' +
    maxLength +
    '"' +
    (required ? ' required' : '') +
    '>' +
    esc(value) +
    '</textarea></label>'
  );
}
function imageField(project, index) {
  const value = project.images?.[index] || '';
  return (
    '<div class="upload-label"><label>' +
    (index === 0 ? 'Main cover' : 'Detail image ' + index) +
    '<input type="text" name="image' +
    index +
    '" value="' +
    esc(value) +
    '" placeholder="https://… or upload"></label>' +
    '<input type="file" accept="image/jpeg,image/png,image/webp" data-upload="' +
    index +
    '" aria-label="Upload image ' +
    (index + 1) +
    '">' +
    '<div data-preview="' +
    index +
    '">' +
    (safeUrl(value) ? '<img src="' + esc(safeUrl(value)) + '" alt="Image preview">' : '') +
    '</div></div>'
  );
}
function template(project, edit) {
  return (
    '<button class="underlink" id="backAdmin">Back to projects</button><h2>' +
    (edit ? 'Edit project' : 'Add project') +
    '</h2><form class="admin-form" id="projectForm">' +
    '<label>Project title<input required name="title" maxlength="100" value="' +
    esc(project.title) +
    '"></label>' +
    '<div class="form-row"><label>Category<select name="category">' +
    [...new Set([...categories, project.category])]
      .map(
        (category) =>
          '<option ' +
          (category === project.category ? 'selected' : '') +
          '>' +
          esc(category) +
          '</option>',
      )
      .join('') +
    '</select></label><label>Type<select name="demo"><option value="false" ' +
    (!project.demo ? 'selected' : '') +
    '>Real work</option><option value="true" ' +
    (project.demo ? 'selected' : '') +
    '>Illustrative concept</option></select></label></div>' +
    field('Short description', 'description', project.description, 500, true) +
    field('Challenge', 'challenge', project.challenge, 3000) +
    field('Approach', 'approach', project.approach, 3000) +
    field('Results / outcome', 'outcome', project.outcome, 3000) +
    '<label>My role<input name="role" maxlength="300" value="' +
    esc(project.role) +
    '"></label>' +
    '<label>Live project URL (optional)<input name="link" type="url" value="' +
    esc(project.link) +
    '"></label>' +
    '<h3>Project imagery</h3><p class="form-note">Upload up to three JPG, PNG or WebP images, or enter image URLs. The first image is the main cover.</p>' +
    [0, 1, 2].map((index) => imageField(project, index)).join('') +
    '<p class="form-error" role="alert"></p><div class="form-actions"><button class="button solid" type="submit">Save project</button>' +
    '<button type="button" class="button outline" id="cancelProject">Cancel</button></div></form>'
  );
}
export function mountProjectForm(root, original, { onSave, onCancel }) {
  const project = original || newProject();
  root.innerHTML = template(project, Boolean(original));
  $('#backAdmin', root).addEventListener('click', onCancel);
  $('#cancelProject', root).addEventListener('click', onCancel);
  const form = $('#projectForm', root);
  const save = $('button[type=submit]', form);
  let uploading = 0;
  $$('[data-upload]', form).forEach((input) => {
    input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        $('.form-error', form).textContent = 'Image must be under 5 MB.';
        return;
      }
      const index = Number(input.dataset.upload);
      const data = new FormData();
      data.append('image', file);
      input.disabled = true;
      uploading++;
      save.disabled = true;
      $('.form-error', form).textContent = '';
      try {
        const { url } = await api('/api/upload', { method: 'POST', body: data });
        form.elements['image' + index].value = url;
        $('[data-preview="' + index + '"]', form).innerHTML =
          '<img alt="Uploaded image" src="' + esc(url) + '">';
        toast('Image uploaded');
      } catch (error) {
        $('.form-error', form).textContent = error.message;
      } finally {
        input.disabled = false;
        uploading--;
        save.disabled = uploading > 0;
      }
    });
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (uploading) return;
    $('.form-error', form).textContent = '';
    const data = Object.fromEntries(new FormData(form));
    const images = [0, 1, 2].map((index) => data['image' + index] || '');
    if (images.some((value) => value && !safeUrl(value))) {
      $('.form-error', form).textContent = 'Image URLs must use http or https.';
      return;
    }
    const updated = { ...project, ...data, demo: data.demo === 'true', images };
    delete updated.image0;
    delete updated.image1;
    delete updated.image2;
    save.disabled = true;
    try {
      await onSave(updated, Boolean(original));
    } catch (error) {
      $('.form-error', form).textContent = error.message;
      save.disabled = false;
    }
  });
}
