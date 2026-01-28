import { useState, useEffect } from 'react';
import { expenses } from '../api';

function Expenses({ user, onLogout }) {
  const [list, setList] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ amount: '', description: '', date: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      const res = await expenses.getAll();
      setList(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const openModal = (expense = null) => {
    if (expense) {
      setEditing(expense);
      setForm({
        amount: expense.amount,
        description: expense.description || '',
        date: expense.date
      });
    } else {
      setEditing(null);
      setForm({ amount: '', description: '', date: new Date().toISOString().split('T')[0] });
    }
    setErrors({});
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditing(null);
  };

  const validate = () => {
    const e = {};
    if (!form.amount || parseFloat(form.amount) <= 0) e.amount = 'Kwota musi być większa od 0';
    if (!form.date) e.date = 'Data jest wymagana';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const data = {
        amount: parseFloat(form.amount),
        description: form.description || null,
        date: form.date
      };

      if (editing) {
        await expenses.update(editing.id, data);
      } else {
        await expenses.create(data);
      }
      
      closeModal();
      loadExpenses();
    } catch (err) {
      const data = err.response?.data;
      if (typeof data === 'object') {
        setErrors(data);
      }
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Usunąć wydatek?')) return;
    try {
      await expenses.delete(id);
      loadExpenses();
    } catch (err) {
      console.error(err);
    }
  };

  const total = list.reduce((sum, e) => sum + parseFloat(e.amount), 0);

  return (
    <div className="container">
      <div className="header">
        <div>
          <h1>💰 Expense Tracker</h1>
          <span>Cześć, {user.firstName}!</span>
        </div>
        <button onClick={onLogout} className="btn btn-secondary">Wyloguj</button>
      </div>

      <div className="card">
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div>
            <span>Suma wydatków: </span>
            <span className="total">{total.toFixed(2)} zł</span>
          </div>
          <button onClick={() => openModal()} className="btn btn-primary">+ Dodaj wydatek</button>
        </div>
      </div>

      <div className="card">
        <h2>Lista wydatków</h2>
        
        {list.length === 0 ? (
          <p style={{textAlign: 'center', color: '#999', padding: '40px'}}>
            Brak wydatków. Dodaj swój pierwszy wydatek!
          </p>
        ) : (
          <ul className="expense-list">
            {list.map(expense => (
              <li key={expense.id} className="expense-item">
                <div className="expense-info">
                  <div className="expense-amount">{parseFloat(expense.amount).toFixed(2)} zł</div>
                  <div className="expense-desc">{expense.description || '-'}</div>
                  <div className="expense-date">{expense.date}</div>
                </div>
                <div className="expense-actions">
                  <button onClick={() => openModal(expense)} className="btn btn-primary">Edytuj</button>
                  <button onClick={() => handleDelete(expense.id)} className="btn btn-danger">Usuń</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editing ? 'Edytuj wydatek' : 'Dodaj wydatek'}</h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Kwota (zł) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.amount}
                  onChange={e => setForm({...form, amount: e.target.value})}
                  placeholder="0.00"
                />
                {errors.amount && <div className="error">{errors.amount}</div>}
              </div>
              
              <div className="form-group">
                <label>Opis</label>
                <input
                  type="text"
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                  placeholder="np. Zakupy"
                />
                {errors.description && <div className="error">{errors.description}</div>}
              </div>
              
              <div className="form-group">
                <label>Data *</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={e => setForm({...form, date: e.target.value})}
                />
                {errors.date && <div className="error">{errors.date}</div>}
              </div>
              
              <div className="modal-actions">
                <button type="button" onClick={closeModal} className="btn btn-secondary">Anuluj</button>
                <button type="submit" className="btn btn-primary">Zapisz</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Expenses;
