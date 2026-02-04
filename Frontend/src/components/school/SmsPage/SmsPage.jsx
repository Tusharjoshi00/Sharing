import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  Send,
  Users,
  User,
  GraduationCap,
  Truck,
  Smartphone,
  Hash,
  Search,
  MessageSquare,
  CreditCard,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Filter,
  CheckSquare,
  Square,
  MapPin,
  Bus
} from 'lucide-react';
import { MESSAGE_TEMPLATES, SMART_VARIABLES } from '../../../constants/smsTemplates';
import './SmsPage.css';

const SmsPage = () => {
  const [activeTab, setActiveTab] = useState('group');
  const [isLoading, setIsLoading] = useState(false);
  const [balance, setBalance] = useState(0);
  const [templateSearch, setTemplateSearch] = useState('');

  // Data State
  const [classes, setClasses] = useState([]);
  const [studentList, setStudentList] = useState([]);
  const [expandedClasses, setExpandedClasses] = useState(new Set());
  const [broadcastCounts, setBroadcastCounts] = useState({});
  const [searchResults, setSearchResults] = useState([]);

  // Form State
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [message, setMessage] = useState('');
  const [templateVars, setTemplateVars] = useState([]);

  // Tab Specific Form Data
  const [mobileNumber, setMobileNumber] = useState('');
  const [individualSearch, setIndividualSearch] = useState('');
  const [selectedRoles, setSelectedRoles] = useState(new Set());
  const [selectedRecipients, setSelectedRecipients] = useState(new Set());
  const [selectedRoute, setSelectedRoute] = useState('');
  const [selectedBusStop, setSelectedBusStop] = useState('');
  const [mobileMatch, setMobileMatch] = useState(null);

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const schoolId = localStorage.getItem('schoolId');

  const ROLES = ['STUDENT', 'TEACHER', 'ADMIN', 'ACCOUNTANT', 'DRIVER', 'LIBRARIAN', 'PRINCIPAL'];

  useEffect(() => {
    fetchBalance();
    fetchInitialData();
    fetchBroadcastCounts();
  }, []);

  // Debounced search for individuals
  useEffect(() => {
    const timer = setTimeout(() => {
      if (individualSearch.length > 2) {
        performSearch(individualSearch);
      } else {
        setSearchResults([]);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [individualSearch]);

  // Mobile lookup
  useEffect(() => {
    if (mobileNumber.length === 10) {
      fetchMobileMatch(mobileNumber);
    } else {
      setMobileMatch(null);
    }
  }, [mobileNumber]);

  const fetchBalance = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/sms/ledger/${schoolId}`);
      if (res.data.success) setBalance(res.data.summary.balance);
    } catch (err) { console.error(err); }
  };

  const fetchBroadcastCounts = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/sms/counts/${schoolId}`);
      if (res.data.success) setBroadcastCounts(res.data.counts);
    } catch (err) { console.error(err); }
  };

  const performSearch = async (query) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/sms/search?schoolId=${schoolId}&q=${query}`);
      if (res.data.success) setSearchResults(res.data.results);
    } catch (err) { console.error(err); }
  };

  const fetchMobileMatch = async (mobile) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/sms/lookup?schoolId=${schoolId}&mobile=${mobile}`);
      if (res.data.success) setMobileMatch(res.data.match);
    } catch (err) { console.error(err); }
  };

  const fetchInitialData = async () => {
    try {
      const classRes = await axios.get(`${API_BASE_URL}/api/classes?schoolId=${schoolId}`);
      setClasses(classRes.data || []);
    } catch (err) { toast.error('Connection error with server'); }
  };

  const fetchStudentsByClass = async (classId) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/sms/students?schoolId=${schoolId}&classId=${classId}`);
      if (res.data.success) {
        setStudentList(prev => {
          const combined = [...prev, ...res.data.students];
          // Use Map to ensure unique students by _id
          return Array.from(new Map(combined.map(s => [s._id, s])).values());
        });
      }
    } catch (err) { console.error(err); }
  };

  const toggleClassAll = (classId) => {
    const classStudents = studentList.filter(s => s.basic?.class === classId).map(s => s._id);
    const next = new Set(selectedRecipients);
    const allSelected = classStudents.every(id => next.has(id));

    if (allSelected) {
      classStudents.forEach(id => next.delete(id));
    } else {
      classStudents.forEach(id => next.add(id));
    }
    setSelectedRecipients(next);
  };

  const handleTemplateSelect = (tmpl) => {
    setSelectedTemplate(tmpl);
    setMessage(tmpl.content);
    const varCount = (tmpl.content.match(/{#var#}/g) || []).length;
    setTemplateVars(new Array(varCount).fill(''));
  };

  const getPersonalizedMessage = (person = null) => {
    let msg = selectedTemplate ? selectedTemplate.content : message;

    // SEQUENTIAL REPLACEMENT for multiple variables
    templateVars.forEach(v => {
      const upperV = v.trim().toUpperCase();
      const valueToUse = (person && SMART_VARIABLES[upperV]) ? SMART_VARIABLES[upperV](person) : v;
      msg = msg.replace("{#var#}", valueToUse || '____');
    });

    return msg;
  };

  const calculateCredits = (msg) => Math.ceil(msg.length / 160) || 1;

  const handleSend = async () => {
    if (!selectedTemplate && !message) return toast.warning('Please select a template or compose message');
    if (templateVars.some(v => !v.trim())) return toast.warning('Please fill all template variables');

    let recipients = [];
    let roles = [];

    if (activeTab === 'mobile') {
      if (mobileNumber.length !== 10) return toast.error('Enter valid 10-digit number');
      recipients = [{ name: 'User', mobile: mobileNumber }];
    } else if (activeTab === 'group') {
      if (selectedRoles.size === 0) return toast.warning('Please select at least one target role');
      roles = Array.from(selectedRoles);
    } else if (activeTab === 'individual') {
      if (selectedRecipients.size === 0) return toast.warning('Search and select a recipient');
      recipients = searchResults
        .filter(r => selectedRecipients.has(r.id))
        .map(r => ({ name: r.name, mobile: r.mobile }));
    } else if (activeTab === 'class') {
      if (selectedRecipients.size === 0) return toast.warning('Select at least one recipient');
      recipients = studentList
        .filter(s => selectedRecipients.has(s._id))
        .map(s => ({
          name: `${s.basic.firstName} ${s.basic.lastName || ''}`,
          mobile: s.parents?.father?.mobile || s.parents?.mother?.mobile || s.basic.mobile
        }))
        .filter(r => r.mobile);
    } else {
      return toast.info('Module pending registration');
    }

    setIsLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/sms/send`, {
        schoolId, recipients, roles,
        message: getPersonalizedMessage(),
        recipientType: activeTab.toUpperCase(),
        templateId: selectedTemplate?.templateId,
        senderId: selectedTemplate?.senderId
      });

      if (res.data.success) {
        toast.success(res.data.message);
        setSelectedRecipients(new Set());
        setSelectedRoles(new Set());
        setMobileNumber('');
        setIndividualSearch('');
        fetchBalance();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Dispatch failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="sp-dashboard-container">
      <div className="sp-page-header">
        <div className="sp-header-content">
          <div>
            <h1>Communication Hub</h1>
            <p className="sp-subtitle">Manage institutional SMS broadcasts securely</p>
          </div>
          <div className="sp-balance-card">
            <CreditCard className="sp-icon-primary" />
            <div className="sp-balance-info">
              <span className="sp-balance-label">SMS Balance</span>
              <span className="sp-balance-value">{balance}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="sp-tab-nav">
        {[
          { id: 'group', icon: Users, label: 'Broadcast' },
          { id: 'individual', icon: User, label: 'Individual' },
          { id: 'class', icon: GraduationCap, label: 'Class-Wise' },
          { id: 'transport', icon: Truck, label: 'Transport' },
          { id: 'mobile', icon: Smartphone, label: 'Direct Number' }
        ].map(tab => (
          <button key={tab.id} className={`sp-tab-btn ${activeTab === tab.id ? 'active' : ''}`} onClick={() => setActiveTab(tab.id)}>
            <tab.icon size={18} /> {tab.label}
          </button>
        ))}
      </div>

      <div className="sp-main-grid">
        {/* COMPOSER */}
        <div className="sp-compose-section">
          <div className="sp-card">
            <div className="sp-card-header">
              <h2><MessageSquare size={20} className="sp-icon-primary" /> Compose Official Message</h2>
            </div>
            <div className="sp-card-body">
              <div className="sp-form-group">
                <label>Search Template</label>
                <div className="sp-input-wrapper">
                  <Search size={18} className="sp-icon-prefix" />
                  <input className="sp-input" placeholder="Type to filter templates..." value={templateSearch} onChange={(e) => setTemplateSearch(e.target.value)} />
                </div>
                <div className="sp-template-grid mt-12">
                  {MESSAGE_TEMPLATES.filter(t => t.title.toLowerCase().includes(templateSearch.toLowerCase())).map(tmpl => (
                    <div key={tmpl.id} className={`sp-template-card ${selectedTemplate?.id === tmpl.id ? 'active' : ''}`} onClick={() => handleTemplateSelect(tmpl)}>
                      <div className="sp-template-title">{tmpl.title}</div>
                      <div className="sp-template-preview">{tmpl.content}</div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedTemplate && (
                <div className="sp-vars-grid mt-24">
                  <label className="d-block mb-12 fw-bold text-sub">Personalization Variables</label>
                  {templateVars.map((v, i) => (
                    <div key={i} className="sp-input-wrapper mb-8">
                      <Hash size={16} className="sp-icon-prefix" />
                      <input className="sp-input" placeholder={`Value for {#var#} ${i + 1}`} value={v} onChange={(e) => {
                        const next = [...templateVars]; next[i] = e.target.value; setTemplateVars(next);
                      }} />
                    </div>
                  ))}
                </div>
              )}

              <div className="sp-preview-box mt-24">
                <label className="fw-bold">Real-time Preview</label>
                <div className="sp-preview-text">{getPersonalizedMessage()}</div>
                <div className="sp-msg-meta">
                  <span>{getPersonalizedMessage().length} Chars</span>
                  <span className="sp-credit-info">{calculateCredits(getPersonalizedMessage())} Credit(s)</span>
                </div>
              </div>

              <button className="sp-btn-primary mt-24" onClick={handleSend} disabled={isLoading}>
                {isLoading ? 'Processing...' : <><Send size={18} /> Dispatch Message</>}
              </button>
            </div>
          </div>
        </div>

        {/* RECIPIENT LOGIC BASED ON TABS */}
        <div className="sp-recipients-section">
          <div className="sp-card">
            <div className="sp-card-header">
              <h2>
                {activeTab === 'group' && <><Users size={20} className="sp-icon-secondary" /> Broadcast Roles</>}
                {activeTab === 'individual' && <><User size={20} className="sp-icon-secondary" /> Select User</>}
                {activeTab === 'class' && <><GraduationCap size={20} className="sp-icon-secondary" /> Class Filters</>}
                {activeTab === 'transport' && <><Truck size={20} className="sp-icon-secondary" /> Route Mapping</>}
                {activeTab === 'mobile' && <><Smartphone size={20} className="sp-icon-secondary" /> Direct Entry</>}
              </h2>
            </div>
            <div className="sp-card-body">
              {activeTab === 'group' && (
                <div className="sp-role-selector">
                  <p className="text-sub mb-16">Select groups to receive this broadcast:</p>
                  <div className="sp-grid-2">
                    {ROLES.map(role => (
                      <label key={role} className={`sp-checkbox-item ${selectedRoles.has(role) ? 'checked' : ''}`}>
                        <input type="checkbox" checked={selectedRoles.has(role)} onChange={() => {
                          const next = new Set(selectedRoles);
                          next.has(role) ? next.delete(role) : next.add(role);
                          setSelectedRoles(next);
                        }} />
                        <div className="d-flex justify-content-between w-100 align-items-center">
                          <span>{role}</span>
                          <span className="sp-badge success">{broadcastCounts[role] || 0}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'individual' && (
                <div className="sp-individual-search">
                  <div className="sp-input-wrapper mb-24">
                    <Search size={18} className="sp-icon-prefix" />
                    <input className="sp-input" placeholder="Search by name or admission ID..." value={individualSearch} onChange={(e) => setIndividualSearch(e.target.value)} />
                  </div>

                  <div className="sp-search-results">
                    {searchResults.map(res => (
                      <label key={res.id} className={`sp-checkbox-item mb-12 ${selectedRecipients.has(res.id) ? 'checked' : ''}`}>
                        <div className="d-flex align-items-start gap-12 w-100">
                          <input type="checkbox" checked={selectedRecipients.has(res.id)} onChange={() => {
                            const next = new Set(selectedRecipients);
                            next.has(res.id) ? next.delete(res.id) : next.add(res.id);
                            setSelectedRecipients(next);
                          }} />
                          <div className="w-100">
                            <div className="d-flex justify-content-between align-items-center">
                              <span className="fw-bold fs-15">{res.name}</span>
                              <span className={`sp-badge-mini ${res.type.toLowerCase()}`}>{res.type}</span>
                            </div>
                            <div className="d-flex justify-content-between mt-4">
                              <span className="text-sub small">{res.subText}</span>
                              <span className="text-primary fw-650 small">{res.mobile}</span>
                            </div>
                          </div>
                        </div>
                      </label>
                    ))}
                    {searchResults.length === 0 && individualSearch.length > 2 && (
                      <div className="sp-empty-state">No matching institutional records found</div>
                    )}
                    {individualSearch.length <= 2 && (
                      <div className="sp-empty-state">Enter at least 3 characters to search...</div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'class' && (
                <div className="sp-recipient-list">
                  {classes.map(cls => (
                    <div key={cls._id} className="sp-level-card">
                      <div className="sp-level-header" onClick={async () => {
                        const next = new Set(expandedClasses);
                        if (next.has(cls._id)) next.delete(cls._id);
                        else { next.add(cls._id); await fetchStudentsByClass(cls._id); }
                        setExpandedClasses(next);
                      }}>
                        <div className="sp-level-info">
                          <LayoutGrid size={18} className="sp-icon-sub" />
                          <span className="sp-level-title">{cls.baseName}</span>
                          <span className="sp-student-count">{studentList.filter(s => s.basic?.class === cls._id).length || 0} Students</span>
                        </div>
                        <div className="d-flex align-items-center gap-12">
                          <label className="sp-mini-checkbox" onClick={e => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={studentList.filter(s => s.basic?.class === cls._id).every(s => selectedRecipients.has(s._id)) && studentList.filter(s => s.basic?.class === cls._id).length > 0}
                              onChange={() => toggleClassAll(cls._id)}
                            />
                            <span className="small">Select All</span>
                          </label>
                          {expandedClasses.has(cls._id) ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </div>
                      </div>
                      {expandedClasses.has(cls._id) && (
                        <div className="sp-student-grid">
                          {studentList.filter(s => s.basic?.class === cls._id).map(s => (
                            <label key={s._id} className="sp-student-checkbox">
                              <input type="checkbox" checked={selectedRecipients.has(s._id)} onChange={() => {
                                const next = new Set(selectedRecipients);
                                next.has(s._id) ? next.delete(s._id) : next.add(s._id);
                                setSelectedRecipients(next);
                              }} />
                              <span>{s.basic.firstName}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'transport' && (
                <div className="sp-transport-config">
                  <div className="sp-form-group">
                    <label>Select Route</label>
                    <select className="sp-input" value={selectedRoute} onChange={(e) => setSelectedRoute(e.target.value)}>
                      <option value="">-- Choose Route --</option>
                      {ROUTES.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div className="sp-form-group">
                    <label>Select Bus Stop</label>
                    <select className="sp-input" value={selectedBusStop} onChange={(e) => setSelectedBusStop(e.target.value)}>
                      <option value="">-- Choose Stop --</option>
                      {BUS_STOPS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              )}

              {activeTab === 'mobile' && (
                <div className="sp-direct-mobile">
                  <div className="sp-form-group">
                    <label>Recipient Mobile Number *</label>
                    <div className="sp-input-wrapper">
                      <Smartphone size={18} className="sp-icon-prefix" />
                      <input className="sp-input" placeholder="e.g. 9876543210" value={mobileNumber} onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))} />
                    </div>
                  </div>

                  {mobileMatch && (
                    <div className="sp-match-panel mt-16 anim-fade-in">
                      <div className="sp-match-icon"><User size={20} /></div>
                      <div className="sp-match-content">
                        <div className="fw-bold">{mobileMatch.name}</div>
                        <div className="text-sub small">{mobileMatch.type} • {mobileMatch.details}</div>
                      </div>
                      <div className="sp-badge success">Recognized</div>
                    </div>
                  )}

                  {mobileNumber.length === 10 && !mobileMatch && (
                    <div className="sp-match-panel neutral mt-16 anim-fade-in">
                      <div className="text-sub small">Number not found in institutional records. Will be sent as guest.</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmsPage;