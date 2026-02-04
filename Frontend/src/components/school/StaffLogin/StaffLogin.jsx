import React, { useMemo, useState, useEffect } from 'react';
import {
  Search, Download, Printer, RefreshCw, Users, Shield, UserCheck, Ban,
  Key, Share2, X, Eye, EyeOff, Copy, Check, Clock, Smartphone, Monitor, Filter
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../../context/AuthContext';
import { toast } from 'react-toastify';
import './Stafflogin.css';

const getInitials = (name) => name?.split(' ').slice(0, 2).map(s => s[0]?.toUpperCase()).join('') || '??';
const avatarColors = ['avatar-blue23', 'avatar-emerald23', 'avatar-violet23', 'avatar-amber23', 'avatar-rose23', 'avatar-cyan23'];
const getAvatarColor = (name) => avatarColors[(name?.charCodeAt(0) || 0) % 6];

const QuickStats = ({ data }) => {
  const stats = useMemo(() => ({
    total: data.length,
    active: data.filter(s => s.status === 'Active').length,
    assigned: data.filter(s => s.assignedClass).length,
    unassigned: data.filter(s => !s.assignedClass).length
  }), [data]);

  return (
    <div className="stats-grid23">
      <div className="stat-card23">
        <div className="stat-icon23 total23"><Users size={20} /></div>
        <div><span className="stat-number23">{stats.total}</span><span className="stat-label23">Total Teachers</span></div>
      </div>
      <div className="stat-card23">
        <div className="stat-icon23 active23"><UserCheck size={20} /></div>
        <div><span className="stat-number23">{stats.active}</span><span className="stat-label23">Active Staff</span></div>
      </div>
      <div className="stat-card23">
        <div className="stat-icon23 blocked23"><Monitor size={20} /></div>
        <div><span className="stat-number23">{stats.assigned}</span><span className="stat-label23">Class Assigned</span></div>
      </div>
      <div className="stat-card23">
        <div className="stat-icon23 admin23"><Filter size={20} /></div>
        <div><span className="stat-number23">{stats.unassigned}</span><span className="stat-label23">Unassigned</span></div>
      </div>
    </div>
  );
};

const StaffRow = ({ staff, index, selected, onSelect, onProfile, onShare, showPassword, onTogglePassword, onReset }) => (
  <tr className={selected ? 'row-selected23' : 'row-hover23'}>
    <td className="cell-checkbox23"><input type="checkbox" checked={selected} onChange={onSelect} /></td>
    <td className="cell-sno23">{index + 1}</td>
    <td className="cell-name23" onClick={onProfile}>
      <div className="name-wrapper23">
        <div className={`avatar-small23 ${getAvatarColor(staff.employeeName)}`}>{getInitials(staff.employeeName)}</div>
        <div>
          <div className="name-text23">{staff.employeeName}</div>
          <div className="last-login23">{staff.designation}</div>
        </div>
      </div>
    </td>
    <td className="cell-username23"><code>{staff.employeeUserName}</code></td>
    <td className="cell-password23">
      <div className="password-toggle-wrapper23">
        <code className="password-text23">
          {showPassword ? staff.visiblePassword || '******' : '••••••••'}
        </code>
        <button onClick={onTogglePassword} className="toggle-btn23" title={showPassword ? "Hide Password" : "Show Password"}>
          {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
      </div>
    </td>
    <td className="cell-mobile23">{staff.mobile}</td>
    <td className="cell-role23">
      <span className={`badge-role23 ${staff.assignedClass ? 'admin23' : 'teacher23'}`}>
        {staff.assignedClass ? 'Class Teacher' : 'Subject Teacher'}
      </span>
    </td>
    <td className="cell-subrole23">{staff.assignedClass || '---'}</td>
    <td className="cell-status23"><span className={`badge-status23 ${staff.status === 'Active' ? 'active23' : 'blocked23'}`}>{staff.status}</span></td>
    <td className="cell-actions23">
      <div className="action-buttons23">
        <button onClick={onProfile} title="View Profile"><Eye size={14} /></button>
        <button onClick={onShare} title="Share Credentials"><Share2 size={14} /></button>
        <button onClick={onReset} className="reset-btn23" title="Reset Password"><RefreshCw size={14} /></button>
      </div>
    </td>
  </tr>
);

const ProfileDrawer = ({ staff, onClose }) => {
  if (!staff) return null;

  return (
    <>
      <div className="drawer-overlay23" onClick={onClose}></div>
      <div className="drawer23 open23">
        <div className="drawer-header23">
          <h3>Teacher Profile</h3>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        <div className="drawer-body23">
          <div className="profile-header23">
            <div className={`avatar-large23 ${getAvatarColor(staff.employeeName)}`}>{getInitials(staff.employeeName)}</div>
            <h4>{staff.employeeName}</h4>
            <p>{staff.designation}</p>
            <span className={`badge-status23 large23 ${staff.status === 'Active' ? 'active23' : 'blocked23'}`}>{staff.status}</span>
          </div>

          <div className="info-section23">
            <h5>Account Details</h5>
            <div className="info-row23"><span>Username</span><code>{staff.employeeUserName}</code></div>
            <div className="info-row23"><span>Mobile</span><span>{staff.mobile}</span></div>
            <div className="info-row23"><span>Assigned Class</span><span>{staff.assignedClass || 'None'}</span></div>
          </div>

          <div className="info-section23">
            <h5>Other Info</h5>
            <div className="info-row23"><span>Department</span><span>{staff.department || 'N/A'}</span></div>
            <div className="info-row23"><span>Joining Date</span><span>{staff.joiningDate || 'N/A'}</span></div>
          </div>
        </div>
      </div>
    </>
  );
};

const Modal = ({ isOpen, title, children, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay23" onClick={onClose}>
      <div className="modal23" onClick={e => e.stopPropagation()}>
        <div className="modal-header23">
          <h3>{title}</h3>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default function StaffMaster() {
  const { getSchoolId } = useAuth();
  const schoolId = getSchoolId();

  const [query, setQuery] = useState('');
  const [filterClass, setFilterClass] = useState('All');
  const [hideAssigned, setHideAssigned] = useState(false);
  const [selected, setSelected] = useState(new Set());
  const [drawer, setDrawer] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareTarget, setShareTarget] = useState(null);
  const [showBulkShareModal, setShowBulkShareModal] = useState(false);
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSharing, setIsSharing] = useState(false);
  const [showPasswords, setShowPasswords] = useState(new Set());
  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [isResetting, setIsResetting] = useState(false);

  const fetchTeachers = async () => {
    setIsLoading(true);
    try {
      const resp = await axios.get(`http://localhost:5000/api/staff/teachers?schoolId=${schoolId}`);
      if (resp.data.success) {
        setData(resp.data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load teachers");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (schoolId) fetchTeachers();
  }, [schoolId]);

  const filtered = useMemo(() => data.filter(s => {
    if (hideAssigned && s.assignedClass) return false;
    if (filterClass !== 'All' && s.assignedClass !== filterClass) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return s.employeeName.toLowerCase().includes(q) ||
      s.employeeUserName.toLowerCase().includes(q) || s.mobile.includes(q);
  }), [data, query, filterClass, hideAssigned]);

  const classes = useMemo(() => {
    const set = new Set(data.map(s => s.assignedClass).filter(Boolean));
    return Array.from(set).sort();
  }, [data]);

  const toggleSelect = (id) => {
    const ns = new Set(selected);
    ns.has(id) ? ns.delete(id) : ns.add(id);
    setSelected(ns);
  };

  const toggleSelectAll = () => {
    selected.size === filtered.length ? setSelected(new Set()) : setSelected(new Set(filtered.map(s => s._id)));
  };

  const handleBulkShare = async () => {
    if (selected.size === 0) return;
    setIsSharing(true);
    try {
      const resp = await axios.post(`http://localhost:5000/api/staff/send-credentials`, {
        schoolId,
        teacherIds: Array.from(selected)
      });
      if (resp.data.success) {
        toast.success(resp.data.message);
        setShowBulkShareModal(false);
        setSelected(new Set());
      }
    } catch (err) {
      toast.error("Failed to send credentials");
    } finally {
      setIsSharing(false);
    }
  };

  const handleSingleShare = async () => {
    if (!shareTarget) return;
    setIsSharing(true);
    try {
      const resp = await axios.post(`http://localhost:5000/api/staff/send-credentials`, {
        schoolId,
        teacherIds: [shareTarget._id]
      });
      if (resp.data.success) {
        toast.success(`Credentials sent to ${shareTarget.employeeName}`);
        setShowShareModal(false);
        setShareTarget(null);
      }
    } catch (err) {
      toast.error("Failed to send credentials");
    } finally {
      setIsSharing(false);
    }
  };

  const handleResetPassword = async () => {
    if (!resetTarget || !newPassword) return;
    setIsResetting(true);
    try {
      const resp = await axios.patch(`http://localhost:5000/api/staff/reset-password`, {
        schoolId,
        staffId: resetTarget._id,
        newPassword
      });
      if (resp.data.success) {
        toast.success("Password reset successfully");
        setResetTarget(null);
        setNewPassword('');
        fetchTeachers(); // Refresh list to get updated visiblePassword
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to reset password");
    } finally {
      setIsResetting(false);
    }
  };

  const togglePasswordVisibility = (id) => {
    const ns = new Set(showPasswords);
    ns.has(id) ? ns.delete(id) : ns.add(id);
    setShowPasswords(ns);
  };

  return (
    <div className="page-container23">
      <header className="page-header23">
        <div className="header-left23">
          <div className="logo23">SM</div>
          <div>
            <h1>Staff Master</h1>
            <p>Manage Teacher Login Credentials & Roles</p>
          </div>
        </div>
        <div className="header-actions23">
          <button onClick={() => { setSelected(new Set()); fetchTeachers(); }} disabled={isLoading}>
            <RefreshCw size={16} className={isLoading ? 'spin' : ''} /> Refresh
          </button>
        </div>
      </header>

      <QuickStats data={data} />

      <div className="controls-bar23">
        <div className="search-box23">
          <Search size={18} />
          <input placeholder="Search by name, username or mobile..." value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <div className="filters23">
          <select value={filterClass} onChange={e => setFilterClass(e.target.value)}>
            <option value="All">All Assigned Classes</option>
            {classes.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="assigned-filter23">
            <label>
              <input type="checkbox" checked={hideAssigned} onChange={e => setHideAssigned(e.target.checked)} />
              <span>Hide Assigned</span>
            </label>
          </div>
        </div>
        <div className="bulk-actions23">
          <button className="btn-primary23 small23" onClick={() => setShowBulkShareModal(true)} disabled={selected.size === 0}>
            <Share2 size={14} /> Send Credentials
          </button>
          {selected.size > 0 && <span className="selected-count23">{selected.size} selected</span>}
        </div>
      </div>

      <div className="table-container23">
        {isLoading ? (
          <div className="loading-state23">Loading Teachers...</div>
        ) : (
          <table className="staff-table23">
            <thead>
              <tr>
                <th><input type="checkbox" checked={selected.size === filtered.length && filtered.length > 0} onChange={toggleSelectAll} /></th>
                <th>S.No</th>
                <th>Teacher Name</th>
                <th>Username</th>
                <th>Password</th>
                <th>Mobile</th>
                <th>Current Role</th>
                <th>Assigned Class</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((st, i) => (
                <StaffRow
                  key={st._id}
                  index={i}
                  staff={st}
                  selected={selected.has(st._id)}
                  onSelect={() => toggleSelect(st._id)}
                  onProfile={() => setDrawer(st)}
                  onShare={() => { setShareTarget(st); setShowShareModal(true); }}
                  showPassword={showPasswords.has(st._id)}
                  onTogglePassword={() => togglePasswordVisibility(st._id)}
                  onReset={() => { setResetTarget(st); setNewPassword(''); }}
                />
              ))}
              {filtered.length === 0 && <tr><td colSpan={10} className="empty-state23">No teachers found.</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      <ProfileDrawer staff={drawer} onClose={() => setDrawer(null)} />

      <Modal isOpen={showShareModal} title={`Share Credentials — ${shareTarget?.employeeName}`} onClose={() => setShowShareModal(false)}>
        <div className="modal-body23">
          <p>Send login credentials to <strong>{shareTarget?.mobile}</strong>?</p>
        </div>
        <div className="modal-footer23">
          <button onClick={() => setShowShareModal(false)}>Cancel</button>
          <button className="btn-primary23" onClick={handleSingleShare} disabled={isSharing}>
            {isSharing ? 'Sending...' : 'Send Logic Credentials'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={showBulkShareModal} title="Bulk Share Credentials" onClose={() => setShowBulkShareModal(false)}>
        <div className="modal-body23">
          <p>Send login credentials to <strong>{selected.size} selected teachers</strong>?</p>
        </div>
        <div className="modal-footer23">
          <button onClick={() => setShowBulkShareModal(false)}>Cancel</button>
          <button className="btn-primary23" onClick={handleBulkShare} disabled={isSharing}>
            {isSharing ? 'Sending...' : 'Send Credentials'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={!!resetTarget} title={`Reset Password — ${resetTarget?.employeeName}`} onClose={() => setResetTarget(null)}>
        <div className="modal-body23">
          <p>Set a new password for this staff member. This will also update their login credentials.</p>
          <div className="password-input-group23">
            <label>New Password</label>
            <div className="input-with-icon23">
              <Key size={16} />
              <input
                type="text"
                placeholder="Enter new password..."
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                autoFocus
              />
            </div>
          </div>
        </div>
        <div className="modal-footer23">
          <button onClick={() => setResetTarget(null)}>Cancel</button>
          <button className="btn-primary23" onClick={handleResetPassword} disabled={isResetting || !newPassword}>
            {isResetting ? 'Resetting...' : 'Update Password'}
          </button>
        </div>
      </Modal>
    </div>
  );
}