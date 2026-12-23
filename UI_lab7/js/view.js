// Представление (View в MVC): рисует интерфейс и формы в DOM
class View {
  // Показывает имя пользователя и открывает/скрывает формы управления
  renderUser(user) {
    const isLogged = Boolean(user);
    document.getElementById('user-name').textContent = isLogged ? user : 'Гость';
    document.getElementById('login-link').classList.toggle('hidden', isLogged);
    document.getElementById('logout-btn').classList.toggle('hidden', !isLogged);
    document.getElementById('login-section').classList.toggle('hidden', isLogged);
    document.getElementById('edit-section').classList.toggle('hidden', !isLogged);
    document.getElementById('admin-section').classList.toggle('hidden', !isLogged);
  }

  // Отрисовывает список карточек тестов
  renderList(tests, hasMore, user) {
    const listEl = document.getElementById('tests-list');
    listEl.innerHTML = '';
    if (!tests.length) {
      listEl.textContent = 'Тесты не найдены.';
    }
    tests.forEach((test) => {
      const card = document.createElement('article');
      card.className = 'card';
      const dateStr = test.createdAt.toLocaleDateString('ru-RU');
      card.innerHTML =
        '<h3></h3>' +
        '<p><strong>Дисциплина:</strong> <span class="disc"></span> | <strong>Время:</strong> <span class="time"></span> мин</p>' +
        '<p class="desc"></p>' +
        '<p class="hint">Автор: <span class="author"></span> | Дата: <span class="date"></span></p>';
      card.querySelector('h3').textContent = test.title;
      card.querySelector('.disc').textContent = test.discipline;
      card.querySelector('.time').textContent = test.timeLimit;
      card.querySelector('.desc').textContent = test.description;
      card.querySelector('.author').textContent = test.author;
      card.querySelector('.date').textContent = dateStr;
      // Кнопки «Изменить» и «Удалить» показываются только вошедшему пользователю
      if (user) {
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.textContent = 'Изменить';
        editBtn.dataset.action = 'edit';
        editBtn.dataset.id = test.id;
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.textContent = 'Удалить';
        delBtn.dataset.action = 'delete';
        delBtn.dataset.id = test.id;
        card.appendChild(editBtn);
        card.appendChild(document.createTextNode(' '));
        card.appendChild(delBtn);
      }
      listEl.appendChild(card);
    });
    document.getElementById('load-more-btn').classList.toggle('hidden', !hasMore);
  }

  // Заполняет выпадающие списки авторов и дисциплин
  renderFilters(authors, disciplines) {
    const fillSelect = (id, firstLabel, items) => {
      const select = document.getElementById(id);
      const current = select.value;
      select.innerHTML = '<option value="">' + firstLabel + '</option>';
      items.forEach((val) => {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = val;
        select.appendChild(opt);
      });
      select.value = items.includes(current) ? current : '';
    };
    fillSelect('filter-author', 'Все авторы', authors);
    fillSelect('filter-discipline', 'Все дисциплины', disciplines);
  }

  // Заполнить форму редактирования данными выбранного теста
  fillEditForm(test) {
    const form = document.getElementById('test-form');
    form.elements.id.value = test.id;
    form.elements.title.value = test.title;
    form.elements.discipline.value = test.discipline;
    form.elements.timeLimit.value = test.timeLimit;
    form.elements.description.value = test.description;
    form.elements.photoLink.value = test.photoLink || '';
    document.getElementById('edit-title').textContent = 'Изменить тест';
    document.getElementById('cancel-edit-btn').classList.remove('hidden');
  }

  // Очистить форму редактирования обратно в режим добавления
  resetEditForm() {
    const form = document.getElementById('test-form');
    form.reset();
    form.elements.id.value = '';
    document.getElementById('edit-title').textContent = 'Добавить тест';
    document.getElementById('cancel-edit-btn').classList.add('hidden');
  }

  // Показать и скрыть блок подтверждения удаления
  showDeleteConfirm(test) {
    document.getElementById('delete-text').textContent = 'Удалить тест «' + test.title + '»?';
    document.getElementById('delete-section').classList.remove('hidden');
  }
  hideDeleteConfirm() {
    document.getElementById('delete-section').classList.add('hidden');
  }

  // Показать и скрыть блок ошибки
  showError(message) {
    document.getElementById('error-text').textContent = message;
    document.getElementById('error-section').classList.remove('hidden');
  }
  hideError() {
    document.getElementById('error-section').classList.add('hidden');
  }

  // Отрисовать список пользователей в панели администратора
  renderUsers(users) {
    const ul = document.getElementById('users-list');
    ul.innerHTML = '';
    users.forEach((u) => {
      const li = document.createElement('li');
      li.textContent = u.name + ' (' + u.role + ')';
      ul.appendChild(li);
    });
  }
}
