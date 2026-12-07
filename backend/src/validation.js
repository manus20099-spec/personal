const trim = (value) => typeof value === 'string' ? value.trim() : '';
const safeString = (value, min, max, field) => {
  const v = trim(value);
  if (v.length < min || v.length > max) throw Object.assign(new Error(`${field} must have ${min}–${max} characters`), {status: 422});
  return v;
};
export function validateMessage(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Object.assign(new Error('Invalid message'), {status: 422});
  const name = safeString(value.name, 2, 80, 'Name');
  const email = safeString(value.email, 3, 254, 'Email').toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Object.assign(new Error('Please enter a valid email'), {status: 422});
  const message = safeString(value.message, 10, 2000, 'Message');
  return {name, email, message};
}
export function validateTask(value, partial = false) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Object.assign(new Error('Invalid task'), {status: 422});
  const allowed = ['title','description','status','priority'];
  const keys = Object.keys(value);
  if (!keys.length || keys.some(k => !allowed.includes(k))) throw Object.assign(new Error('Unknown or missing task fields'), {status: 422});
  const result = {};
  if (!partial || 'title' in value) result.title = safeString(value.title, 1, 100, 'Task title');
  if (!partial || 'description' in value) result.description = safeString(value.description ?? '', 0, 500, 'Description');
  if (!partial || 'status' in value) {
    const status = value.status ?? 'ideas';
    if (!['ideas','progress','done'].includes(status)) throw Object.assign(new Error('Invalid status'), {status: 422});
    result.status = status;
  }
  if (!partial || 'priority' in value) {
    const priority = value.priority ?? 'medium';
    if (!['low','medium','high'].includes(priority)) throw Object.assign(new Error('Invalid priority'), {status: 422});
    result.priority = priority;
  }
  return result;
}
export function validateBoardName(value) {
  return safeString(value?.name || 'My idea board', 1, 80, 'Board name');
}
