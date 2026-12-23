// Модель (Model в MVC): хранит коллекцию тестов и управляет данными
class TestModel {
  // Конструктор создаёт коллекцию и добавляет начальные объекты
  constructor(objs = []) {
    this._objs = [];
    this.addAll(objs);
  }

  // Приватный поиск индекса теста по его id
  _findIndex(id) {
    return this._objs.findIndex((item) => item.id === id);
  }

  // Проверка объекта на наличие и правильный тип всех обязательных полей
  validateObj(obj) {
    if (!obj || typeof obj !== 'object') return false;
    if (typeof obj.id !== 'string' || !obj.id.trim()) return false;
    if (typeof obj.description !== 'string' || !obj.description.trim() || obj.description.length >= 200) return false;
    if (!(obj.createdAt instanceof Date) || isNaN(obj.createdAt.getTime())) return false;
    if (typeof obj.author !== 'string' || !obj.author.trim()) return false;
    if (obj.photoLink !== undefined && typeof obj.photoLink !== 'string') return false;
    if (typeof obj.title !== 'string' || !obj.title.trim()) return false;
    if (typeof obj.discipline !== 'string' || !obj.discipline.trim()) return false;
    if (typeof obj.timeLimit !== 'number' || isNaN(obj.timeLimit) || obj.timeLimit <= 0) return false;
    return true;
  }

  // Фильтрация и сортировка по полям объекта (внутренний вспомогательный метод)
  _filterAndSort(filterConfig = {}) {
    const cfg = filterConfig || {};
    const search = (cfg.search || '').trim().toLowerCase();
    // Фильтруем массив по всем заданным полям
    const list = this._objs.filter((item) => {
      if (cfg.id && item.id !== cfg.id) return false;
      if (cfg.author && item.author !== cfg.author) return false;
      if (cfg.discipline && item.discipline !== cfg.discipline) return false;
      if (cfg.title && !item.title.toLowerCase().includes(cfg.title.toLowerCase())) return false;
      if (cfg.description && !item.description.toLowerCase().includes(cfg.description.toLowerCase())) return false;
      if (cfg.timeLimit && item.timeLimit !== Number(cfg.timeLimit)) return false;
      if (cfg.dateFrom && item.createdAt < new Date(cfg.dateFrom)) return false;
      if (cfg.dateTo && item.createdAt > new Date(cfg.dateTo)) return false;
      if (search) {
        const text = (item.title + ' ' + item.description + ' ' + item.discipline).toLowerCase();
        if (!text.includes(search)) return false;
      }
      return true;
    });
    // Сортировка: по умолчанию по дате создания (новые сверху), либо по указанному полю
    const sortBy = cfg.sortBy || 'createdAt';
    const order = cfg.sortOrder || (sortBy === 'createdAt' ? 'desc' : 'asc');
    list.sort((a, b) => {
      const av = a[sortBy];
      const bv = b[sortBy];
      const cmp = av instanceof Date ? av - bv : (typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv)));
      return order === 'desc' ? -cmp : cmp;
    });
    return list;
  }

  // Получить страницу тестов: пропустить skip и взять top штук с учётом фильтра
  getObjs(skip = 0, top = 10, filterConfig = {}) {
    const start = typeof skip === 'number' && skip >= 0 ? skip : 0;
    const count = typeof top === 'number' && top >= 0 ? top : 10;
    return this._filterAndSort(filterConfig).slice(start, start + count);
  }

  // Сколько всего тестов подходит под текущий фильтр (для кнопки «Загрузить ещё»)
  count(filterConfig = {}) {
    return this._filterAndSort(filterConfig).length;
  }

  // Найти один тест по id
  getObj(id) {
    if (typeof id !== 'string') return null;
    return this._objs.find((item) => item.id === id) || null;
  }

  // Добавить новый тест после проверки валидности и уникальности id
  addObj(obj) {
    if (!this.validateObj(obj) || this.getObj(obj.id)) return false;
    this._objs.push(Object.assign({}, obj, { photoLink: obj.photoLink || '' }));
    return true;
  }

  // Изменить существующий тест (нельзя менять id, author и createdAt)
  editObj(id, patch) {
    const idx = this._findIndex(id);
    if (idx === -1 || !patch || typeof patch !== 'object') return false;
    const old = this._objs[idx];
    const updated = Object.assign({}, old, patch, { id: old.id, author: old.author, createdAt: old.createdAt });
    if (!this.validateObj(updated)) return false;
    this._objs[idx] = updated;
    return true;
  }

  // Удалить тест по id
  removeObj(id) {
    const idx = this._findIndex(id);
    if (idx === -1) return false;
    this._objs.splice(idx, 1);
    return true;
  }

  // Добавить массив тестов и вернуть массив тех, что не прошли проверку
  addAll(objs) {
    if (!Array.isArray(objs)) return [];
    return objs.filter((item) => !this.addObj(item));
  }

  // Очистить коллекцию
  clear() {
    this._objs = [];
  }

  // Уникальные авторы и дисциплины для выпадающих списков фильтра
  getAuthors() {
    return Array.from(new Set(this._objs.map((item) => item.author)));
  }
  getDisciplines() {
    return Array.from(new Set(this._objs.map((item) => item.discipline)));
  }
}
