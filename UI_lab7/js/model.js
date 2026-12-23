// Модель (Model в MVC): хранит тесты и сохраняет их в localStorage
class TestModel {
  constructor(objs = []) {
    this._objs = [];
    if (objs.length) this.addAll(objs);
  }

  // Приватный поиск индекса теста по id
  _findIndex(id) {
    return this._objs.findIndex((item) => item.id === id);
  }

  // Сохранить текущую коллекцию в localStorage в формате JSON
  save() {
    localStorage.setItem('tests_data', JSON.stringify(this._objs));
  }

  // Восстановить коллекцию из localStorage (если пусто — взять initialTests)
  restore() {
    const raw = localStorage.getItem('tests_data');
    if (!raw) {
      this._objs = initialTests.filter((item) => this.validateObj(item));
      this.save();
      return;
    }
    try {
      const parsed = JSON.parse(raw).map((item) =>
        Object.assign({}, item, { createdAt: new Date(item.createdAt) })
      );
      this._objs = parsed.filter((item) => this.validateObj(item));
    } catch (err) {
      this._objs = initialTests.filter((item) => this.validateObj(item));
      this.save();
    }
  }

  // Проверка всех обязательных полей и типов объекта теста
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

  // Фильтрация и сортировка по полям теста
  _filterAndSort(filterConfig = {}) {
    const cfg = filterConfig || {};
    const search = (cfg.search || '').trim().toLowerCase();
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

  // Получить часть списка (пагинация skip и top) с фильтром и сортировкой
  getObjs(skip = 0, top = 10, filterConfig = {}) {
    const start = typeof skip === 'number' && skip >= 0 ? skip : 0;
    const count = typeof top === 'number' && top >= 0 ? top : 10;
    return this._filterAndSort(filterConfig).slice(start, start + count);
  }

  // Количество тестов под текущим фильтром
  count(filterConfig = {}) {
    return this._filterAndSort(filterConfig).length;
  }

  // Получить один тест по id
  getObj(id) {
    if (typeof id !== 'string') return null;
    return this._objs.find((item) => item.id === id) || null;
  }

  // Добавить тест и сохранить в localStorage
  addObj(obj) {
    if (!this.validateObj(obj) || this.getObj(obj.id)) return false;
    this._objs.push(Object.assign({}, obj, { photoLink: obj.photoLink || '' }));
    this.save();
    return true;
  }

  // Изменить тест (кроме id, author, createdAt) и сохранить в localStorage
  editObj(id, patch) {
    const idx = this._findIndex(id);
    if (idx === -1 || !patch || typeof patch !== 'object') return false;
    const old = this._objs[idx];
    const updated = Object.assign({}, old, patch, { id: old.id, author: old.author, createdAt: old.createdAt });
    if (!this.validateObj(updated)) return false;
    this._objs[idx] = updated;
    this.save();
    return true;
  }

  // Удалить тест по id и сохранить в localStorage
  removeObj(id) {
    const idx = this._findIndex(id);
    if (idx === -1) return false;
    this._objs.splice(idx, 1);
    this.save();
    return true;
  }

  // Добавить массив тестов и вернуть список невалидных
  addAll(objs) {
    if (!Array.isArray(objs)) return [];
    const bad = objs.filter((item) => {
      if (!this.validateObj(item) || this.getObj(item.id)) return true;
      this._objs.push(Object.assign({}, item, { photoLink: item.photoLink || '' }));
      return false;
    });
    this.save();
    return bad;
  }

  // Очистить коллекцию и сохранить пустой список
  clear() {
    this._objs = [];
    this.save();
  }

  // Списки авторов и дисциплин для фильтров
  getAuthors() {
    return Array.from(new Set(this._objs.map((item) => item.author)));
  }
  getDisciplines() {
    return Array.from(new Set(this._objs.map((item) => item.discipline)));
  }
}
