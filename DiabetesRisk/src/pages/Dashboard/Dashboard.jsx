import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import LoadingSpinner from '../../components/shared/LoadingSpinner/LoadingSpinner';
import { fakeUserData, fakeTips } from '../../utils/fakeData';
import './Dashboard.css';

// تسجيل إضافات Chart.js (بما فيها الأعمدة والخطوط)
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  
  const [userData, setUserData] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [lineChartData, setLineChartData] = useState(null);
  const [barChartData, setBarChartData] = useState(null);
  const [tips, setTips] = useState([]);

  useEffect(() => {
    const loadRealData = () => {
      // جلب البيانات المحفوظة
      const savedData = JSON.parse(localStorage.getItem('myAssessments') || '[]');
      
      setUserData(fakeUserData);
      setTips(fakeTips);
      setAssessments(savedData);

      // --- تجهيز البيانات للرسومات البيانية ---
      // نعكس الترتيب ليكون من الأقدم للأحدث (من اليسار لليمين)
      let chartHistory = [...savedData].reverse();

      // 🛑 إذا لم يقم المستخدم بأي فحص، نضع بيانات تجريبية ليظهر شكل الرسم البياني
      if (chartHistory.length === 0) {
        chartHistory = [
          { date: '15/01/2026', riskScore: 85, glucose: 130, bmi: 28 },
          { date: '10/02/2026', riskScore: 65, glucose: 115, bmi: 26 },
          { date: '05/03/2026', riskScore: 40, glucose: 100, bmi: 25 },
          { date: '20/04/2026', riskScore: 20, glucose: 90,  bmi: 24 }
        ];
      }

      // 1. الرسم الخطي (السكر والكتلة)
      setLineChartData({
        labels: chartHistory.map(a => a.date),
        datasets: [
          {
            label: i18n.language === 'ar' ? 'السكر الصائم (FBS)' : 'Fasting Glucose',
            data: chartHistory.map(a => a.glucose === 'N/A' ? 0 : a.glucose),
            borderColor: '#1565c0',
            backgroundColor: 'rgba(21, 101, 192, 0.1)',
            tension: 0.4,
            fill: true,
            pointBackgroundColor: '#1565c0'
          },
          {
            label: i18n.language === 'ar' ? 'مؤشر الكتلة (BMI)' : 'BMI',
            data: chartHistory.map(a => a.bmi === 'N/A' ? 0 : a.bmi),
            borderColor: '#2e7d32',
            backgroundColor: 'rgba(46, 125, 50, 0.0)',
            tension: 0.4,
            borderDash: [5, 5],
            pointBackgroundColor: '#2e7d32'
          }
        ]
      });

      // 2. الرسم العمودي (نسبة الخطر)
      setBarChartData({
        labels: chartHistory.map(a => a.date),
        datasets: [
          {
            label: i18n.language === 'ar' ? 'نسبة الخطر %' : 'Risk Score %',
            data: chartHistory.map(a => a.riskScore === '—' ? 0 : a.riskScore),
            backgroundColor: chartHistory.map(a => {
              const score = Number(a.riskScore);
              if(score >= 75) return '#d32f2f'; // أحمر
              if(score >= 50) return '#f57c00'; // برتقالي
              if(score >= 25) return '#fbc02d'; // أصفر
              return '#22B573'; // أخضر
            }),
            borderRadius: 6,
            borderWidth: 0
          }
        ]
      });

      setIsLoading(false);
    };

    setTimeout(loadRealData, 800);
  }, [i18n.language]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
    },
    scales: { y: { beginAtZero: true } }
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel?.toLowerCase()) {
      case 'low': return '#22B573';
      case 'medium': return '#fbc02d';
      case 'high': return '#f57c00';
      case 'veryhigh': return '#d32f2f';
      default: return '#666';
    }
  };

  if (isLoading || !lineChartData || !barChartData) {
    return <LoadingSpinner size="large" message={t('common.loading')} />;
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        
        {/* --- الهيدر --- */}
        <div className="dashboard-topbar">
          <div className="topbar-info">
            <h1>{t('dashboard.title')}</h1>
            <p>{i18n.language === 'ar' ? `مرحباً بعودتك، ${userData?.name} 👋` : `Welcome back, ${userData?.name} 👋`}</p>
          </div>
          <button className="new-test-btn" onClick={() => navigate('/assessment')}>
            ➕ {i18n.language === 'ar' ? 'فحص جديد' : 'New Assessment'}
          </button>
        </div>

        {/* --- الكروت الإحصائية --- */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#e3f2fd', color: '#1565c0' }}>🩺</div>
            <div className="stat-info">
              <h3>{i18n.language === 'ar' ? 'إجمالي الفحوصات' : 'Total Assessments'}</h3>
              <p className="stat-value">{assessments.length}</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fff3e0', color: '#e65100' }}>📉</div>
            <div className="stat-info">
              <h3>{i18n.language === 'ar' ? 'آخر نسبة خطر' : 'Latest Risk Score'}</h3>
              <p className="stat-value">
                {assessments.length > 0 ? `${assessments[0].riskScore}%` : '0%'}
              </p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#e8f5e9', color: '#2e7d32' }}>🩸</div>
            <div className="stat-info">
              <h3>{i18n.language === 'ar' ? 'آخر قراءة للسكر' : 'Latest Glucose'}</h3>
              <p className="stat-value" style={{ color: '#2e7d32' }}>
                {assessments.length > 0 ? `${assessments[0].glucose}` : 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* --- 📈 قسم الرسومات البيانية 📊 --- */}
        <div className="charts-grid-container">
          
          <div className="dashboard-card chart-box">
            <h2>{i18n.language === 'ar' ? 'تطور السكر ومؤشر الكتلة' : 'Glucose & BMI Trend'}</h2>
            <div className="canvas-wrapper">
              <Line data={lineChartData} options={chartOptions} />
            </div>
          </div>

          <div className="dashboard-card chart-box">
            <h2>{i18n.language === 'ar' ? 'مستويات الخطر السابقة' : 'Risk Levels History'}</h2>
            <div className="canvas-wrapper">
              <Bar data={barChartData} options={{...chartOptions, plugins: { legend: {display: false} }}} />
            </div>
          </div>

        </div>

        {/* --- رسالة المستشار وقائمة الفحوصات --- */}
        <div className="dashboard-bottom-grid">
          
          <div className="dashboard-card latest-reports-card">
            <h2>{t('dashboard.myReports')}</h2>
            {assessments.length > 0 ? (
              <div className="reports-list-compact">
                {assessments.slice(0, 3).map((assessment) => (
                  <div key={assessment.id} className="compact-report-item">
                    <div>
                      <div style={{ fontWeight: 'bold' }}>#{assessment.id.substring(0,4)}</div>
                      <div style={{ fontSize: '0.85rem', color: '#888' }}>{assessment.date}</div>
                    </div>
                    <div className="compact-score">
                      <div className="risk-badge" style={{ background: getRiskColor(assessment.riskLevel), color: '#fff' }}>
                        {assessment.riskCategory}
                      </div>
                      <span style={{ fontWeight: 'bold', fontSize: '1.2rem', marginLeft: '10px' }}>{assessment.riskScore}%</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: '#888', marginTop: '20px' }}>لا توجد فحوصات محفوظة.</p>
            )}
          </div>

          <div className="dashboard-recommendation-card">
            <div className="rec-content">
              <h3>🤖 {i18n.language === 'ar' ? 'رسالة من مستشارك الذكي' : 'AI Advisor'}</h3>
              <p>
                {assessments.length > 0 && Number(assessments[0].riskScore) < 50
                  ? (i18n.language === 'ar' ? "أداؤك ممتاز! استمر في الحفاظ على هذا النمط الصحي. أنا هنا إذا احتجت لأي نصيحة طبية أو غذائية." : "Great job! Keep up the healthy lifestyle.")
                  : (i18n.language === 'ar' ? "ألاحظ بعض المؤشرات التي تحتاج لاهتمامك. هل ترغب في وضع خطة غذائية أو رياضية معاً لتحسينها؟" : "Let's work together to improve your health metrics.")}
              </p>
              <button className="chat-btn" onClick={() => navigate('/chatbot')} style={{ marginTop: '15px' }}>
                {i18n.language === 'ar' ? 'تحدث معي الآن' : 'Chat Now'}
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Dashboard;