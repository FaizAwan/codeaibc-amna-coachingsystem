/* Centralised localStorage CRUD helpers */
const Storage = (() => {
    const DB_KEY = 'coaching_center_db';
    const schema = {
        students: [], parents: [], courses: [], batches: [], teachers: [], timetable: [],
        admissions: [], attendance: [], tests: [], marks: [], materials: [],
        feePlans: [], feeInvoices: [], payments: [], teacherShares: [], messages: [],
        inquiries: [], expenses: [], users: [], branches: [], settings: [], notifications: [],
        auditLog: [], contactMessages: [], tenants: [], plans: [], subscriptions: [], subscriptionPayments: []
    };

    const load = () => {
        const raw = localStorage.getItem(DB_KEY);
        return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(schema));
    };
    const save = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db));

    const getModule = (mod) => {
        const db = load();
        if (!db[mod]) db[mod] = [];
        return db[mod];
    };

    const list = (mod, filterFn = null) => {
        const data = getModule(mod);
        return filterFn ? data.filter(filterFn) : data;
    };
    const get = (mod, id) => getModule(mod).find(item => item.id === id);
    const create = (mod, obj) => {
        const collection = getModule(mod);
        obj.id = Date.now() + Math.random().toString(16).slice(2);
        collection.push(obj);
        save(load());
        return obj;
    };
    const update = (mod, id, changes) => {
        const collection = getModule(mod);
        const index = collection.findIndex(i => i.id === id);
        if (index === -1) return null;
        collection[index] = { ...collection[index], ...changes };
        save(load());
        return collection[index];
    };
    const remove = (mod, id) => {
        const collection = getModule(mod);
        const idx = collection.findIndex(i => i.id === id);
        if (idx === -1) return false;
        collection.splice(idx, 1);
        save(load());
        return true;
    };
    const addAudit = (action, details) => {
        const entry = {
            id: Date.now() + Math.random().toString(16).slice(2),
            timestamp: new Date().toISOString(),
            action,
            details
        };
        create('auditLog', entry);
    };
    const importData = (json) => {
        try {
            const obj = JSON.parse(json);
            localStorage.setItem(DB_KEY, JSON.stringify(obj));
            return true;
        } catch (e) { return false; }
    };
    const exportData = () => JSON.stringify(load(), null, 2);

    // Sample data (run once)
    if (!localStorage.getItem(DB_KEY)) {
        const db = JSON.parse(JSON.stringify(schema));
        db.students.push({ id: 's1', name: 'Ali Khan', email: 'ali@example.com', phone: '03001234567' });
        db.parents.push({ id: 'p1', name: 'Mrs. Khan', email: 'khan.mom@example.com', studentId: 's1' });
        db.courses.push({ id: 'c1', title: 'Mathematics', fee: 8000 });
        db.batches.push({ id: 'b1', courseId: 'c1', name: 'Batch A', start: '2024-01-10' });
        db.teachers.push({ id: 't1', name: 'Mr. Ahmed', subjects: ['Mathematics'] });
        db.feePlans.push({ id: 'fp1', name: 'Monthly', amount: 8000 });
        db.feeInvoices.push({ id: 'fi1', studentId: 's1', month: '2024-09', amount: 8000, status: 'unpaid' });
        db.payments.push({ id: 'pay1', invoiceId: 'fi1', amount: 8000, date: '2024-09-05' });
        localStorage.setItem(DB_KEY, JSON.stringify(db));
    }

    return { list, get, create, update, remove, addAudit, importData, exportData };
})();