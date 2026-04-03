import React, { useEffect, useState } from 'react';
import { settingsAPI } from '../services/api';
import './Settings.css';

export const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'general' | 'email' | 'logs' | 'maintenance'>('general');
  const [config, setConfig] = useState<any>({});
  const [emailTemplates, setEmailTemplates] = useState<any[]>([]);
  const [adminLogs, setAdminLogs] = useState<any[]>([]);
  const [maintenanceEnabled, setMaintenanceEnabled] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [emailFormData, setEmailFormData] = useState<any>({});
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const limit = 20;

  useEffect(() => {
    loadSettings();
  }, [activeTab, page]);

  const loadSettings = async () => {
    try {
      setLoading(true);

      if (activeTab === 'general') {
        const configRes = await settingsAPI.getConfig();
        setConfig(configRes.data);
        const maintenanceRes = await settingsAPI.getMaintenanceStatus();
        setMaintenanceEnabled(maintenanceRes.data.enabled || false);
        setMaintenanceMessage(maintenanceRes.data.message || '');
      } else if (activeTab === 'email') {
        const templatesRes = await settingsAPI.getEmailTemplates();
        setEmailTemplates(templatesRes.data);
      } else if (activeTab === 'logs') {
        const logsRes = await settingsAPI.getAdminLogs(page, limit);
        setAdminLogs(logsRes.data.data);
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMaintenance = async () => {
    try {
      await settingsAPI.toggleMaintenance(!maintenanceEnabled, maintenanceMessage);
      setMaintenanceEnabled(!maintenanceEnabled);
    } catch (error) {
      console.error('Failed to toggle maintenance:', error);
    }
  };

  const handleSaveEmailTemplate = async () => {
    try {
      if (editingTemplateId) {
        await settingsAPI.updateEmailTemplate(editingTemplateId, emailFormData);
      } else {
        await settingsAPI.createEmailTemplate(emailFormData);
      }
      setEmailFormData({});
      setEditingTemplateId(null);
      setShowEmailForm(false);
      loadSettings();
    } catch (error) {
      console.error('Failed to save template:', error);
    }
  };

  const handleDeleteTemplate = async (templateId: string) => {
    if (window.confirm('Delete this template?')) {
      try {
        await settingsAPI.deleteEmailTemplate(templateId);
        loadSettings();
      } catch (error) {
        console.error('Failed to delete template:', error);
      }
    }
  };

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h1>System Settings</h1>
      </div>

      {/* Settings Tabs */}
      <div className="settings-tabs">
        <button
          className={`tab ${activeTab === 'general' ? 'active' : ''}`}
          onClick={() => setActiveTab('general')}
        >
          General
        </button>
        <button
          className={`tab ${activeTab === 'email' ? 'active' : ''}`}
          onClick={() => setActiveTab('email')}
        >
          Email Templates
        </button>
        <button
          className={`tab ${activeTab === 'maintenance' ? 'active' : ''}`}
          onClick={() => setActiveTab('maintenance')}
        >
          Maintenance
        </button>
        <button
          className={`tab ${activeTab === 'logs' ? 'active' : ''}`}
          onClick={() => setActiveTab('logs')}
        >
          Admin Logs
        </button>
      </div>

      {/* General Settings */}
      {activeTab === 'general' && (
        <div className="settings-content">
          <div className="settings-section">
            <h2>General Configuration</h2>
            <div className="setting-item">
              <label>Platform Name</label>
              <input
                type="text"
                defaultValue={config.platform_name?.value || 'GetKnowledge'}
                className="setting-input"
              />
            </div>
            <div className="setting-item">
              <label>Support Email</label>
              <input
                type="email"
                defaultValue={config.support_email?.value || ''}
                className="setting-input"
              />
            </div>
            <div className="setting-item">
              <label>Max File Upload Size (MB)</label>
              <input
                type="number"
                defaultValue={config.max_upload_size?.value || '50'}
                className="setting-input"
              />
            </div>
            <button className="btn btn-primary">Save Settings</button>
          </div>
        </div>
      )}

      {/* Email Templates */}
      {activeTab === 'email' && (
        <div className="settings-content">
          <div className="settings-section">
            <div className="section-header">
              <h2>Email Templates</h2>
              <button
                onClick={() => {
                  setShowEmailForm(!showEmailForm);
                  setEditingTemplateId(null);
                  setEmailFormData({});
                }}
                className="btn btn-primary"
              >
                {showEmailForm ? 'Cancel' : '+ Add Template'}
              </button>
            </div>

            {showEmailForm && (
              <div className="email-form">
                <div className="form-group">
                  <label>Template Name</label>
                  <input
                    type="text"
                    value={emailFormData.templateName || ''}
                    onChange={(e) => setEmailFormData({ ...emailFormData, templateName: e.target.value })}
                    placeholder="e.g., Welcome Email"
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Subject</label>
                  <input
                    type="text"
                    value={emailFormData.subject || ''}
                    onChange={(e) => setEmailFormData({ ...emailFormData, subject: e.target.value })}
                    placeholder="Email subject"
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Body</label>
                  <textarea
                    value={emailFormData.body || ''}
                    onChange={(e) => setEmailFormData({ ...emailFormData, body: e.target.value })}
                    placeholder="Email body (use {{variable}} for dynamic content)"
                    className="form-textarea"
                  />
                </div>
                <div className="form-actions">
                  <button onClick={handleSaveEmailTemplate} className="btn btn-primary">
                    Save Template
                  </button>
                </div>
              </div>
            )}

            <div className="templates-list">
              {emailTemplates.map((template) => (
                <div key={template.id} className="template-card">
                  <div className="template-info">
                    <h3>{template.templateName}</h3>
                    <p>{template.subject}</p>
                  </div>
                  <div className="template-actions">
                    <button
                      onClick={() => {
                        setEditingTemplateId(template.id);
                        setEmailFormData(template);
                        setShowEmailForm(true);
                      }}
                      className="btn btn-small btn-info"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteTemplate(template.id)}
                      className="btn btn-small btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Maintenance Mode */}
      {activeTab === 'maintenance' && (
        <div className="settings-content">
          <div className="settings-section">
            <h2>Maintenance Mode</h2>
            <div className="maintenance-toggle">
              <div className="toggle-info">
                <h3>Enable Maintenance Mode</h3>
                <p>When enabled, the platform will show a maintenance message to users</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={maintenanceEnabled}
                  onChange={handleToggleMaintenance}
                />
                <span className="slider"></span>
              </label>
            </div>

            {maintenanceEnabled && (
              <div className="maintenance-message">
                <label>Maintenance Message</label>
                <textarea
                  value={maintenanceMessage}
                  onChange={(e) => setMaintenanceMessage(e.target.value)}
                  placeholder="Enter maintenance message..."
                  className="form-textarea"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Admin Logs */}
      {activeTab === 'logs' && (
        <div className="settings-content">
          <div className="settings-section">
            <h2>Admin Activity Logs</h2>
            <div className="logs-table-container">
              {loading ? (
                <div className="loading">Loading logs...</div>
              ) : (
                <table className="logs-table">
                  <thead>
                    <tr>
                      <th>Admin</th>
                      <th>Action</th>
                      <th>Entity</th>
                      <th>Timestamp</th>
                      <th>IP Address</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminLogs.map((log) => (
                      <tr key={log.id}>
                        <td>{log.admin_email}</td>
                        <td>{log.action}</td>
                        <td>{log.entityType}</td>
                        <td>{new Date(log.created_at).toLocaleString()}</td>
                        <td>{log.ipAddress}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
