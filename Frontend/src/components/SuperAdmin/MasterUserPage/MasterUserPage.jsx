// src/components/SuperAdmin/MasterUserPage/MasterUserPage.jsx
import React, { useState, useEffect } from "react";
import "./MasterUserPage.css";
import { UserPlus, Key, Lock, Unlock, Search, CheckCircle, RefreshCw } from "lucide-react";
import axios from 'axios';

const API_BASE = "http://localhost:5000/api/super-admin/master-users";

const MasterUserPage = () => {
  const [username, setUsername] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchUsers = async () => {
    try {
      setTableLoading(true);
      const res = await axios.get(API_BASE);
      if (res.data.success) {
        setUsers(res.data.data);
      }
    } catch (err) {
      showToast("Failed to load users", "error");
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) return showToast("Enter username", "error");

    setLoading(true);
    try {
      const res = await axios.post(API_BASE, { username: trimmed });
      if (res.data.success) {
        setUsers(prev => [...prev, res.data.data]);
        setUsername("");
        showToast(`Master Created! Pwd: ${res.data.data.tempPlainPassword}`, "success");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleBlock = async (id, currentStatus) => {
    const confirmMsg = currentStatus ? "Unblock this user?" : "Block this user?";
    if (!window.confirm(confirmMsg)) return;

    try {
      await axios.patch(`${API_BASE}/${id}/toggle-block`, { isBlocked: !currentStatus });
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isBlocked: !currentStatus } : u));
      showToast("Status updated", "success");
    } catch (err) {
      showToast("Action failed", "error");
    }
  }

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const filteredUsers = users.filter((user) =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="master-container">
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          <CheckCircle size={18} /> {toast.msg}
        </div>
      )}

      <div className="header-card">
        <h1 className="page-title"><UserPlus className="title-icon" /> Master User Management</h1>
        <p className="page-subtitle">Create and manage master-level admin accounts</p>
      </div>

      <section className="form-card">
        <div className="form-header">
          <h2>Create New Master User</h2>
          <span className="badge-master">MASTER ONLY</span>
        </div>
        <form onSubmit={handleSubmit} className="user-form">
          <div className="input-group">
            <label className="input-label">Username <span className="required">*</span></label>
            <div className="username-input-wrapper">
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="rohan.sharma" className="username-field" required />
              <span className="domain-suffix">-master@mittsure</span>
            </div>
          </div>
          <button type="submit" className="create-master-btn" disabled={loading}>
            {loading ? <RefreshCw size={18} className="animate-spin" /> : <UserPlus size={18} />}
            {loading ? "Creating..." : "Create Master User"}
          </button>
        </form>
      </section>

      <section className="table-card">
        <div className="table-header">
          <h2>Master User List ({filteredUsers.length})</h2>
          <div className="search-wrapper">
            <Search size={16} className="search-icon" />
            <input type="text" placeholder="Search by username..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="search-input" />
          </div>
        </div>

        <div className="table-wrapper">
          <table className="master-table">
            <thead>
              <tr>
                <th>S.No.</th>
                <th>Username</th>
                <th>Password</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tableLoading ? (
                <tr><td colSpan="5" className="no-data"><RefreshCw className="animate-spin mr-2" />Loading...</td></tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((user, idx) => (
                  <tr key={user._id} className={`table-row ${user.isBlocked ? 'opacity-50' : ''}`}>
                    <td>{idx + 1}</td>
                    <td className="username-cell">{user.username}</td>
                    <td className="password-cell">
                      <code className="bg-orange-100 px-2 py-1 rounded">{user.tempPlainPassword || "********"}</code>
                    </td>
                    <td>
                      <span className={`status-badge ${user.isBlocked ? 'bg-red-500' : 'bg-green-500'} text-white px-2 py-1 rounded text-xs`}>
                        {user.isBlocked ? "BLOCKED" : "ACTIVE"}
                      </span>
                    </td>
                    <td className="actions-cell">
                      <button onClick={() => toggleBlock(user._id, user.isBlocked)} className="action-btn block-user" title={user.isBlocked ? "Activate" : "Block"}>
                        {user.isBlocked ? <Unlock size={14} /> : <Lock size={14} />}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="5" className="no-data">No users found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default MasterUserPage;