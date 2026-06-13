import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import LoadingSpinner from '../../components/shared/LoadingSpinner/LoadingSpinner';
import { fakeAdminStats, fakePatientsList } from '../../utils/fakeData';
import './AdminDashboard.css';

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const AdminDashboard = () => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Simulate data loading
    setTimeout(() => {
      setStats(fakeAdminStats);
      setPatients(fakePatientsList);
      setIsLoading(false);
    }, 1000);
  }, []);

  const riskDistributionData = {
    labels: ['Low Risk', 'Medium Risk', 'High Risk', 'Very High Risk'],
    datasets: [
      {
        label: 'Risk Distribution',
        data: [412, 493, 234, 108],
        backgroundColor: [
          '#22B573',
          '#fbc02d',
          '#f57c00',
          '#d32f2f'
        ],
        borderWidth: 2,
        borderColor: '#fff'
      }
    ]
  };

  const monthlyAssessmentsData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
    datasets: [
      {
        label: 'Assessments per Month',
        data: [234, 289, 312, 278, 345, 389, 412, 398, 367, 421, 267],
        backgroundColor: '#0066CC',
        borderRadius: 8
      }
    ]
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'low': return '#22B573';
      case 'medium': return '#fbc02d';
      case 'high': return '#f57c00';
      case 'veryHigh': return '#d32f2f';
      default: return '#666';
    }
  };

  const filteredPatients = patients.filter((patient) =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return <LoadingSpinner size="large" message={t('common.loading')} />;
  }

  return (
    <div className="admin-dashboard-page">
      <div className="admin-dashboard-container">
        <div className="admin-header">
          <h1>{t('admin.dashboard')}</h1>
          <p>Manage and monitor diabetes risk assessments</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <h3>{stats.totalUsers}</h3>
              <p>{t('admin.totalUsers')}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-info">
              <h3>{stats.totalAssessments}</h3>
              <p>{t('admin.totalAssessments')}</p>
            </div>
          </div>

          <div className="stat-card danger">
            <div className="stat-icon">⚠️</div>
            <div className="stat-info">
              <h3>{stats.highRiskUsers}</h3>
              <p>{t('admin.highRiskUsers')}</p>
            </div>
          </div>

          <div className="stat-card success">
            <div className="stat-icon">📈</div>
            <div className="stat-info">
              <h3>+{stats.newUsersThisMonth}</h3>
              <p>New Users This Month</p>
            </div>
          </div>
        </div>

        <div className="charts-grid">
          <div className="chart-card">
            <h2>Risk Distribution</h2>
            <div className="pie-chart-container">
              <Pie data={riskDistributionData} />
            </div>
          </div>

          <div className="chart-card">
            <h2>Monthly Assessments</h2>
            <div className="bar-chart-container">
              <Bar data={monthlyAssessmentsData} options={{ maintainAspectRatio: false }} />
            </div>
          </div>
        </div>

        <div className="patients-section">
          <div className="patients-header">
            <h2>{t('admin.patients')}</h2>
            <div className="search-container">
              <input
                type="text"
                placeholder={t('common.search')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
          </div>

          <div className="patients-table-container">
            <table className="patients-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Last Assessment</th>
                  <th>Risk Level</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((patient) => (
                  <tr key={patient.id}>
                    <td>{patient.id}</td>
                    <td className="patient-name">{patient.name}</td>
                    <td>{patient.age}</td>
                    <td>{patient.lastAssessment}</td>
                    <td>
                      <span
                        className="risk-badge"
                        style={{ background: getRiskColor(patient.riskLevel) }}
                      >
                        {patient.riskLevel}
                      </span>
                    </td>
                    <td>
                      <span className="status-badge active">
                        {patient.status}
                      </span>
                    </td>
                    <td>
                      <button className="action-btn view">👁️ View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
