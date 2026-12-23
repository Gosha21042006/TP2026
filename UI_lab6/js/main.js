// Точка входа для ЛР 6: связывает модель и представление, без обработчиков событий
const model = new TestModel(initialTests);
const view = new View();
const defaultUsers = [
  { name: 'Петрова А.С.', role: 'Преподаватель' },
  { name: 'Иванов И.И.', role: 'Преподаватель' },
  { name: 'Коваленко Г.А.', role: 'Учащийся' }
];

// Перерисовать всю страницу на основе текущих данных в модели
function renderAll(filterConfig = {}) {
  view.renderUser();
  view.renderFilters(model.getAuthors(), model.getDisciplines());
  const list = model.getObjs(0, 10, filterConfig);
  view.renderList(list, model.count(filterConfig) > list.length);
  view.renderUsers(defaultUsers);
}

// Первый показ страницы при открытии в браузере
renderAll();

// Глобальный объект app для демонстрации работы из консоли браузера (ЛР 6.b п.3)
window.app = {
  // Пример: app.addObj({ id: '99', title: 'Новый тест', discipline: 'Веб-технологии', timeLimit: 15, author: 'Петрова А.С.', createdAt: new Date(), description: 'Тест из консоли' })
  addObj(obj) {
    const ok = model.addObj(obj);
    if (!ok) { view.showError('Не удалось добавить тест: проверьте поля.'); return false; }
    view.hideError();
    renderAll();
    return true;
  },
  // Пример: app.editObj('1', { title: 'Обновлённый HTML5' })
  editObj(id, patch) {
    const ok = model.editObj(id, patch);
    if (!ok) { view.showError('Не удалось изменить тест.'); return false; }
    view.hideError();
    renderAll();
    return true;
  },
  // Пример: app.removeObj('1')
  removeObj(id) {
    const ok = model.removeObj(id);
    if (!ok) { view.showError('Тест с таким id не найден.'); return false; }
    view.hideError();
    renderAll();
    return true;
  },
  // Пример: app.setUser(null) или app.setUser('Петрова А.С.')
  setUser(name) {
    user = name;
    renderAll();
  }
};
