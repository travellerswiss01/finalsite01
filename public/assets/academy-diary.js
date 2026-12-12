const databaseName = 'biottos-degustationsbuch';
const storeName = 'eintraege';
const backupFormat = 'biottos-degustationsbuch';
const photoLimit = 3 * 1024 * 1024;
const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];
const fields = { title: 160, producer: 160, origin: 160, type: 160, notes: 4000, ideas: 4000 };
const dimensions = {
  sweetness: 'Süsse',
  acidity: 'Säure',
  fruitiness: 'Fruchtigkeit',
  intensity: 'Intensität',
  complexity: 'Komplexität',
  wood: 'Holzaromen',
  maturation: 'Reifearomen',
  mouthfeel: 'Mundgefühl',
  finish: 'Nachhall',
};
const ratingFields = ['rating', ...Object.keys(dimensions)];
const dateFormatter = new Intl.DateTimeFormat('de-CH', { dateStyle: 'medium', timeZone: 'UTC' });

class DiaryError extends Error {}

function openDiary() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName, { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new DiaryError('Schliesse andere Tabs mit dem Degustationsbuch und lade diese Seite neu.'));
  });
}

function readEntries(database) {
  return new Promise((resolve, reject) => {
    const request = database.transaction(storeName, 'readonly').objectStore(storeName).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function writeEntries(database, write) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite');
    const onFailure = error => {
      reject(error);
      transaction.abort();
    };
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
    try {
      write(transaction.objectStore(storeName), onFailure);
    } catch (error) {
      onFailure(error);
    }
  });
}

function saveEntry(database, entry, previous) {
  return writeEntries(database, (store, abort) => {
    if (!previous) {
      store.add(entry);
      return;
    }

    const request = store.get(entry.id);
    request.onsuccess = () => {
      if (request.result?.updatedAt !== previous.updatedAt) {
        abort(new DiaryError('Dieser Eintrag wurde in einem anderen Tab geändert. Lade die Seite neu, bevor du ihn bearbeitest.'));
        return;
      }
      store.put(entry);
    };
  });
}

function deleteEntry(database, entry) {
  return writeEntries(database, (store, abort) => {
    const request = store.get(entry.id);
    request.onsuccess = () => {
      if (request.result?.updatedAt !== entry.updatedAt) {
        abort(new DiaryError('Dieser Eintrag wurde in einem anderen Tab geändert. Lade die Seite neu, bevor du ihn löschst.'));
        return;
      }
      store.delete(entry.id);
    };
  });
}

async function mergeEntries(database, entries) {
  let count = 0;
  await writeEntries(database, store => {
    for (const entry of entries) {
      const request = store.get(entry.id);
      request.onsuccess = () => {
        if (request.result === undefined) {
          store.add(entry);
          count += 1;
        }
      };
    }
  });
  return count;
}

function localDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function cleanEntry(input) {
  const entry = {};
  for (const [key, limit] of Object.entries(fields)) {
    if (typeof input[key] !== 'string' || input[key].length > limit) throw new DiaryError('Ein Textfeld ist ungültig oder zu lang.');
    entry[key] = input[key].trim();
  }
  if (!entry.title) throw new DiaryError('Gib einen Produktnamen ein.');
  if (!validDate(input.date)) throw new DiaryError('Gib ein gültiges Degustationsdatum ein.');
  if (typeof input.favorite !== 'boolean') throw new DiaryError('Die Favoritenangabe ist ungültig.');

  for (const key of ratingFields) {
    const value = input[key];
    if (value !== null && (!Number.isInteger(value) || value < 1 || value > 5)) {
      throw new DiaryError('Bewertungen müssen zwischen 1 und 5 liegen.');
    }
    entry[key] = value;
  }
  entry.date = input.date;
  entry.favorite = input.favorite;
  return entry;
}

async function validatePhoto(blob) {
  if (!photoTypes.includes(blob.type) || blob.size === 0 || blob.size > photoLimit) {
    throw new DiaryError('Wähle ein JPEG-, PNG- oder WebP-Foto bis 3 MB.');
  }

  const bytes = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
  const startsWith = signature => signature.every((value, i) => bytes[i] === value);
  const header = String.fromCharCode(...bytes);
  const signatures = {
    'image/jpeg': startsWith([0xff, 0xd8, 0xff]),
    'image/png': startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    'image/webp': header.startsWith('RIFF') && header.slice(8, 12) === 'WEBP',
  };
  if (!signatures[blob.type]) throw new DiaryError('Die Datei entspricht keinem unterstützten Bildformat.');
  return blob;
}

function photoToBackup(photo) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ type: photo.type, data: reader.result.split(',', 2)[1] });
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(photo);
  });
}

async function photoFromBackup(photo) {
  if (photo === null) return null;
  if (!photo || !photoTypes.includes(photo.type) || typeof photo.data !== 'string' || photo.data.length > Math.ceil(photoLimit / 3) * 4) {
    throw new DiaryError('Die Sicherung enthält ein Foto in einem ungültigen Format oder über 3 MB.');
  }

  let binary;
  try {
    binary = atob(photo.data);
  } catch {
    throw new DiaryError('Die Sicherung enthält ein beschädigtes Foto.');
  }
  const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
  return validatePhoto(new Blob([bytes], { type: photo.type }));
}

async function readBackup(file) {
  let backup;
  try {
    backup = JSON.parse(await file.text());
  } catch {
    throw new DiaryError('Die Datei enthält keine lesbare JSON-Sicherung.');
  }
  if (backup?.format !== backupFormat || backup.version !== 1 || !Array.isArray(backup.entries)) {
    throw new DiaryError('Wähle eine Sicherung, die aus diesem Degustationsbuch exportiert wurde.');
  }

  const imported = [];
  const ids = new Set();
  for (const entry of backup.entries) {
    if (!entry || typeof entry.id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(entry.id) || ids.has(entry.id)) {
      throw new DiaryError('Die Sicherung enthält einen Eintrag mit ungültiger oder doppelter Kennung.');
    }
    const updatedAt = new Date().toISOString();
    imported.push({ ...cleanEntry(entry), id: entry.id, updatedAt, photo: await photoFromBackup(entry.photo) });
    ids.add(entry.id);
  }
  return imported;
}

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function button(label, listener) {
  const action = node('button', label);
  action.type = 'button';
  action.addEventListener('click', listener);
  return action;
}

function addDetail(list, label, value) {
  if (value === '' || value === null) return;
  list.append(node('dt', label), node('dd', value));
}

function normalize(value) {
  return value.toLocaleLowerCase('de-CH').normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function displayError(error, fallback) {
  if (error instanceof DiaryError) return error.message;
  if (error?.name === 'QuotaExceededError') return 'Der lokale Speicher ist voll. Sichere deine Einträge und gib Speicherplatz frei.';
  return fallback;
}

async function startDiary(root) {
  const ui = root.querySelector('[data-diary-ui]');
  const form = root.querySelector('[data-diary-form]');
  const list = root.querySelector('[data-diary-list]');
  const status = root.querySelector('[data-diary-status]');
  const search = root.querySelector('[data-diary-search]');
  const favoriteFilter = root.querySelector('[data-diary-filter]');
  const typeFilter = root.querySelector('[data-diary-type-filter]');
  const exportButton = root.querySelector('[data-diary-export]');
  const importInput = root.querySelector('[data-diary-import]');
  const cancel = form.querySelector('[data-diary-cancel]');
  const heading = root.querySelector('[data-diary-edit-title]');
  const initialHeading = heading.textContent;
  const removePhoto = form.querySelector('[data-diary-photo-remove]');
  const removePhotoLabel = removePhoto?.closest('label') ?? removePhoto;
  const control = name => form.elements.namedItem(name);
  const photoUrls = new Set();
  const database = await openDiary();
  let entries = [];
  let editing = null;
  let busy = false;

  list.tabIndex = -1;
  database.onversionchange = () => {
    database.close();
    ui.hidden = true;
    status.textContent = 'Das Degustationsbuch wurde aktualisiert. Lade die Seite neu.';
  };

  function resetForm() {
    editing = null;
    form.reset();
    control('date').value = localDate();
    heading.textContent = initialHeading;
    cancel.hidden = true;
    if (removePhotoLabel) removePhotoLabel.hidden = true;
  }

  function editEntry(entry) {
    if (busy) return;
    resetForm();
    editing = entry;
    heading.textContent = 'Eintrag bearbeiten';
    for (const key of [...Object.keys(fields), ...ratingFields, 'date']) control(key).value = entry[key] ?? '';
    control('favorite').checked = entry.favorite;
    cancel.hidden = false;
    if (removePhotoLabel) removePhotoLabel.hidden = !entry.photo;
    control('title').focus();
  }

  async function runAction(action, fallback) {
    if (busy) return;
    busy = true;
    try {
      await action();
    } catch (error) {
      status.textContent = displayError(error, fallback);
    } finally {
      busy = false;
    }
  }

  function renderEntry(entry) {
    const article = node('article', undefined, 'academy-diary-entry');
    const summary = [entry.producer, entry.origin, entry.type].filter(Boolean).join(' · ');
    const date = node('time', dateFormatter.format(new Date(`${entry.date}T00:00:00Z`)));
    date.dateTime = entry.date;
    article.append(node('h3', entry.title), date);
    if (summary) article.append(node('p', summary));
    if (entry.favorite) article.append(node('p', 'Favorit'));
    if (entry.photo) {
      const url = URL.createObjectURL(entry.photo);
      photoUrls.add(url);
      const photo = node('img', undefined, 'academy-diary-photo');
      photo.src = url;
      photo.alt = `Foto zu ${entry.title}`;
      photo.loading = 'lazy';
      article.append(photo);
    }

    const details = node('dl');
    addDetail(details, 'Persönliche Bewertung', entry.rating === null ? null : `${entry.rating} von 5`);
    addDetail(details, 'Geschmacksnotizen', entry.notes);
    addDetail(details, 'Verwendungsideen', entry.ideas);
    if (details.childElementCount) article.append(details);

    const scores = node('dl');
    for (const [key, label] of Object.entries(dimensions)) {
      if (entry[key] !== null) addDetail(scores, label, `${entry[key]} von 5`);
    }
    if (scores.childElementCount) {
      const sensory = node('details');
      sensory.append(node('summary', 'Meine sensorische Bewertung'), scores);
      article.append(sensory);
    }

    const actions = node('div', undefined, 'academy-diary-actions');
    const confirmation = node('div');
    confirmation.hidden = true;
    const showDelete = button('Löschen', () => {
      confirmation.hidden = false;
      confirmDelete.focus();
    });
    const confirmDelete = button('Endgültig löschen', () => runAction(async () => {
      await deleteEntry(database, entry);
      if (editing?.id === entry.id) resetForm();
      await refresh();
      status.textContent = 'Der Eintrag wurde gelöscht.';
      list.focus();
    }, 'Der Eintrag konnte nicht gelöscht werden.'));
    const keep = button('Behalten', () => {
      confirmation.hidden = true;
      showDelete.focus();
    });
    confirmation.append(node('p', `Eintrag «${entry.title}» löschen?`), confirmDelete, keep);
    const edit = button('Bearbeiten', () => editEntry(entry));
    edit.setAttribute('aria-label', `Bearbeiten: ${entry.title}`);
    showDelete.setAttribute('aria-label', `Löschen: ${entry.title}`);
    actions.append(edit, showDelete);
    article.append(actions, confirmation);
    return article;
  }

  function renderList() {
    for (const url of photoUrls) URL.revokeObjectURL(url);
    photoUrls.clear();
    const query = normalize(search.value.trim());
    const matching = entries.filter(entry => {
      const searchable = normalize([entry.title, entry.producer, entry.origin, entry.type, entry.notes, entry.ideas].join(' '));
      return searchable.includes(query)
        && (typeFilter.value === 'all' || `type:${normalize(entry.type)}` === typeFilter.value)
        && (favoriteFilter.value !== 'favorites' || entry.favorite);
    });

    list.replaceChildren();
    if (matching.length === 0) {
      list.append(node('p', entries.length ? 'Keine passenden Einträge gefunden.' : 'Hier erscheint deine erste Degustation.'));
      return;
    }
    for (const entry of matching) list.append(renderEntry(entry));
  }

  function render() {
    const selected = typeFilter.value;
    const types = new Map();
    for (const entry of entries) {
      if (entry.type) types.set(`type:${normalize(entry.type)}`, entry.type);
    }
    const all = typeFilter.querySelector('option[value="all"]');
    typeFilter.replaceChildren(all);
    for (const [value, label] of [...types].sort((a, b) => a[1].localeCompare(b[1], 'de-CH'))) {
      const option = node('option', label);
      option.value = value;
      typeFilter.append(option);
    }
    typeFilter.value = types.has(selected) ? selected : 'all';
    exportButton.disabled = entries.length === 0;
    renderList();
  }

  async function refresh() {
    entries = await readEntries(database);
    entries.sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt));
    render();
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    runAction(async () => {
      const data = new FormData(form);
      const input = Object.fromEntries(data);
      input.favorite = control('favorite').checked;
      for (const key of ratingFields) input[key] = input[key] ? Number(input[key]) : null;
      const entry = cleanEntry(input);
      const file = control('photo').files[0];
      entry.photo = file ? await validatePhoto(file) : null;
      if (!file && editing && !removePhoto?.checked) entry.photo = editing.photo;
      entry.id = editing?.id ?? crypto.randomUUID();
      entry.updatedAt = new Date().toISOString();
      await saveEntry(database, entry, editing);
      resetForm();
      await refresh();
      status.textContent = 'Der Eintrag wurde auf diesem Gerät gespeichert.';
    }, 'Der Eintrag konnte nicht gespeichert werden.');
  });

  exportButton.addEventListener('click', () => runAction(async () => {
    const backup = { format: backupFormat, version: 1, entries: [] };
    for (const { photo, ...entry } of await readEntries(database)) {
      backup.entries.push({ ...entry, photo: photo ? await photoToBackup(photo) : null });
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup)], { type: 'application/json' }));
    const link = node('a');
    link.href = url;
    link.download = `biottos-degustationsbuch-${localDate()}.json`;
    root.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Die Sicherung mit allen Einträgen und Fotos wurde erstellt.';
  }, 'Die Sicherung konnte nicht erstellt werden.'));

  importInput.addEventListener('change', () => {
    const file = importInput.files[0];
    importInput.value = '';
    if (!file) return;
    runAction(async () => {
      status.textContent = 'Sicherung wird geprüft …';
      const imported = await readBackup(file);
      const count = await mergeEntries(database, imported);
      await refresh();
      const skipped = imported.length - count;
      status.textContent = `${count} ${count === 1 ? 'Eintrag importiert' : 'Einträge importiert'}.`
        + (skipped ? ` ${skipped} bereits ${skipped === 1 ? 'vorhandener Eintrag wurde' : 'vorhandene Einträge wurden'} beibehalten.` : '');
    }, 'Die Sicherung konnte nicht importiert werden.');
  });

  search.addEventListener('input', renderList);
  favoriteFilter.addEventListener('change', renderList);
  typeFilter.addEventListener('change', renderList);
  cancel.addEventListener('click', () => {
    if (busy) return;
    resetForm();
    control('title').focus();
  });
  resetForm();
  await refresh();
  ui.hidden = false;
}

const diary = document.querySelector('[data-academy-diary]');
if (diary) {
  startDiary(diary).catch(error => {
    const status = diary.querySelector('[data-diary-status]');
    status.textContent = displayError(error, 'Das Degustationsbuch konnte den lokalen Browserspeicher nicht öffnen. Erlaube das Speichern von Websitedaten und lade die Seite neu.');
  });
}
