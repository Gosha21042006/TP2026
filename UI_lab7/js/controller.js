// Контроллер (Controller в MVC): замкнут в IIFE, чтобы не засорять глобальную область
(() => {
  const model = new TestModel();
  const view = new View();

  // Восстанавливаем тесты из localStorage один раз при запуске
  model.restore();

  // Загружаем текущего пользователя и список пользователей из localStorage
  let currentUser = localStorage.getItem('tests_user') || null;
  let users = JSON.parse(localStorage.getItem('tests_users') || 'null') || [
    { name: 'Петрова А.С.', role: 'Преподаватель' },
    { name: 'Иванов И.И.', role: 'Преподаватель' },
    { name: 'Коваленко Г.А.', role: 'Учащийся' }
  ];

  // Состояние фильтрации, пагинации и удаляемого теста
  let shownCount = 10;
  let currentFilter = { sortBy: 'createdAt', sortOrder: 'desc' };
  let deleteId = null;

  // Перерисовать все части страницы
  function render() {
    view.renderUser(currentUser);
    view.renderFilters(model.getAuthors(), model.getDisciplines());
    const list = model.getObjs(0, shownCount, currentFilter);
    view.renderList(list, model.count(currentFilter) > list.length, currentUser);
    view.renderUsers(users);
  }

  // Обработка входа пользователя (событие submit формы)
  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const login = e.target.elements.login.value.trim();
    if (!login) return;
    currentUser = login;
    localStorage.setItem('tests_user', currentUser);
    e.target.reset();
    view.hideError();
    render();
  });

  // Выход из системы
  document.getElementById('logout-btn').addEventListener('click', () => {
    currentUser = null;
    localStorage.removeItem('tests_user');
    view.resetEditForm();
    view.hideDeleteConfirm();
    render();
  });

  // Поиск и фильтрация (событие submit формы)
  document.getElementById('filter-form').addEventListener('submit', (e) => {
    e.preventDefault();
    currentFilter.search = e.target.elements.search.value.trim();
    currentFilter.author = e.target.elements.author.value;
    currentFilter.discipline = e.target.elements.discipline.value;
    shownCount = 10;
    render();
  });

  // Сброс фильтра
  document.getElementById('filter-reset-btn').addEventListener('click', () => {
    document.getElementById('filter-form').reset();
    currentFilter = { sortBy: 'createdAt', sortOrder: 'desc' };
    shownCount = 10;
    render();
  });

  // Сортировка списка (делегирование клика на панели кнопок сортировки)
  document.getElementById('sort-bar').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-sort]');
    if (!btn) return;
    const field = btn.dataset.sort;
    currentFilter.sortOrder = currentFilter.sortBy === field && currentFilter.sortOrder === 'asc' ? 'desc' : 'asc';
    currentFilter.sortBy = field;
    render();
  });

  // Добавление или сохранение изменений теста (событие submit формы)
  document.getElementById('test-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!currentUser) { view.showError('Сначала войдите в систему.'); return; }
    const f = e.target.elements;
    const data = {
      title: f.title.value.trim(),
      discipline: f.discipline.value.trim(),
      timeLimit: Number(f.timeLimit.value),
      description: f.description.value.trim(),
      photoLink: f.photoLink.value.trim()
    };
    // Если скрытый id заполнен — редактируем, иначе добавляем новый тест
    const ok = f.id.value
      ? model.editObj(f.id.value, data)
      : model.addObj(Object.assign(data, { id: String(Date.now()), author: currentUser, createdAt: new Date() }));
    if (!ok) {
      view.showError('Не удалось сохранить тест: проверьте поля и длину описания (< 200).');
      return;
    }
    view.hideError();
    view.resetEditForm();
    render();
  });

  // Отмена редактирования
  document.getElementById('cancel-edit-btn').addEventListener('click', () => {
    view.resetEditForm();
  });

  // Делегирование клика по карточкам списка (кнопки «Изменить» и «Удалить»)
  document.getElementById('tests-list').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const test = model.getObj(btn.dataset.id);
    if (!test) return;
    if (btn.dataset.action === 'edit') {
      view.fillEditForm(test);
      document.getElementById('edit-section').scrollIntoView();
    } else if (btn.dataset.action === 'delete') {
      deleteId = test.id;
      view.showDeleteConfirm(test);
      document.getElementById('delete-section').scrollIntoView();
    }
  });

  // Подтверждение и отмена удаления теста
  document.getElementById('confirm-delete-btn').addEventListener('click', () => {
    if (deleteId) model.removeObj(deleteId);
    deleteId = null;
    view.hideDeleteConfirm();
    render();
  });
  document.getElementById('cancel-delete-btn').addEventListener('click', () => {
    deleteId = null;
    view.hideDeleteConfirm();
  });

  // Кнопка пагинации «Загрузить ещё 10»
  document.getElementById('load-more-btn').addEventListener('click', () => {
    shownCount += 10;
    render();
  });

  // Форма администратора: добавление пользователя (submit) и удаление по имени
  document.getElementById('admin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = e.target.elements.username.value.trim();
    const role = e.target.elements.role.value;
    if (!name || users.some((u) => u.name === name)) return;
    users.push({ name, role });
    localStorage.setItem('tests_users', JSON.stringify(users));
    e.target.reset();
    render();
  });
  document.getElementById('admin-remove-btn').addEventListener('click', () => {
    const input = document.getElementById('admin-form').elements.username;
    const name = input.value.trim();
    if (!name) return;
    users = users.filter((u) => u.name !== name);
    localStorage.setItem('tests_users', JSON.stringify(users));
    input.value = '';
    render();
  });

  // Первая отрисовка страницы
  render();
})();
