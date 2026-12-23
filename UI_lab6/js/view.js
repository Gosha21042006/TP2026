// Текущий пользователь (поставьте null, чтобы увидеть вид для гостя)
let user = 'Петрова А.С.';

// Представление (View в MVC): рисует интерфейс в DOM
class View {
  // Показывает имя пользователя и скрывает/открывает блоки управления
  renderUser() {
    const isLogged = Boolean(user);
    document.getElementById('user-name').textContent = isLogged ? user : 'Гость';
    document.getElementById('login-link').classList.toggle('hidden', isLogged);
    document.getElementById('logout-btn').classList.toggle('hidden', !isLogged);
    document.getElementById('login-section').classList.toggle('hidden', isLogged);
    document.getElementById('edit-section').classList.toggle('hidden', !isLogged);
    document.getElementById('admin-section').classList.toggle('hidden', !isLogged);
  }

  // Рисует карточки тестов в контейнере #tests-list через DOM API
  renderList(tests, hasMore) {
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
      // Кнопки «Изменить» и «Удалить» видны только авторизованному пользователю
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

  // Заполняет выпадающие списки авторов и дисциплин в фильтре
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

  // Показать и скрыть сообщение об ошибке
  showError(message) {
    document.getElementById('error-text').textContent = message;
    document.getElementById('error-section').classList.remove('hidden');
  }
  hideError() {
    document.getElementById('error-section').classList.add('hidden');
  }

  // Отрисовать список пользователей в админке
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
