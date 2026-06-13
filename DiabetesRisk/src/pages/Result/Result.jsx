import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LoadingSpinner from '../../components/shared/LoadingSpinner/LoadingSpinner';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import './Result.css';

const Result = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [isLoading, setIsLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const printRef = useRef();

  useEffect(() => {
    // استقبال البيانات من الـ API
    const aiResult = location.state?.aiResult || location.state?.result;
    
    if (!aiResult) {
      setError('NO_DATA');
      setIsLoading(false);
      return;
    }

    if (aiResult.success === false) {
      setError(aiResult.error || 'SERVER_ERROR');
      setIsLoading(false);
      return;
    }

    // حساب النسبة المئوية
    const prob = typeof aiResult.probability === 'number' ? aiResult.probability : null;
    const percentage = prob !== null ? Math.round(prob * 100) : '—';

    setResult({
      score: percentage,
      riskLevel: aiResult.riskLevel || 'low',
      riskCategory: aiResult.riskCategoryAr || aiResult.riskCategory || 'خطر منخفض',
      color: aiResult.color || '#22B573',
      ai_explanation: aiResult.ai_explanation,
      system_info: aiResult.system_info || {},
      mapped_data: aiResult.mapped_data || {},
      recommendations: aiResult.recommendations || []
    });

    setIsLoading(false);
    window.scrollTo(0, 0);
  }, [location, i18n.language]);

  // --- تفعيل زر التحميل مع ملخص البيانات (كاملة بدون حذف) ---
  const handleDownloadReport = async () => {
    const element = printRef.current;
    if (!element) return;

    try {
      const actionButtons = element.querySelector('.result-actions');
      if (actionButtons) actionButtons.style.display = 'none';

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      });

      if (actionButtons) actionButtons.style.display = 'flex';

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      let yOffset = 15;

      const hasArabic = (text) => /[\u0600-\u06FF]/.test(text);

      // Title
      pdf.setFontSize(22);
      pdf.setTextColor(40, 40, 40);
      pdf.text('Diabetes Risk Assessment Report', pageWidth / 2, yOffset, { align: 'center' });
      yOffset += 15;

      // Patient Data Summary
      pdf.setFontSize(14);
      pdf.setTextColor(0, 0, 0);
      pdf.text('Patient Data Summary:', 15, yOffset);
      yOffset += 8;

      pdf.setFontSize(11);
      pdf.setTextColor(80, 80, 80);
      const formData = location.state?.formData || {};
      
      const patientData = [
        { label: 'Age', value: formData.age || 'N/A' },
        { label: 'Gender', value: formData.gender || 'N/A' },
        { label: 'BMI', value: formData.bmi || 'N/A' },
        { label: 'Glucose (FBS)', value: formData.glucose || 'N/A' },
        { label: 'Smoking', value: formData.smoking || 'N/A' },
        { label: 'Physical Activity', value: formData.physicalActivity || 'N/A' }
      ];

      const col1X = 15;
      const col2X = 90;
      
      for (let i = 0; i < patientData.length; i += 2) {
        pdf.text(`${patientData[i].label}: ${patientData[i].value}`, col1X, yOffset);
        if (patientData[i + 1]) {
          pdf.text(`${patientData[i + 1].label}: ${patientData[i + 1].value}`, col2X, yOffset);
        }
        yOffset += 8;
      }
      yOffset += 5;

      // Assessment Result
      pdf.setFontSize(14);
      pdf.setTextColor(0, 0, 0);
      pdf.text('Assessment Result:', 15, yOffset);
      yOffset += 8;
      
      pdf.setFontSize(11);
      pdf.setTextColor(80, 80, 80);
      pdf.text(`Risk Score: ${result.score}%`, 15, yOffset);
      yOffset += 6;
      pdf.text(`Risk Level: ${result.riskLevel.toUpperCase()}`, 15, yOffset);
      yOffset += 12;

      // AI Recommendations
      pdf.setFontSize(14);
      pdf.setTextColor(0, 0, 0);
      pdf.text('AI Insights & Recommendations:', 15, yOffset);
      yOffset += 8;
      
      pdf.setFontSize(11);
      pdf.setTextColor(80, 80, 80);
      
      if (result.recommendations && result.recommendations.length > 0) {
        result.recommendations.forEach((rec) => {
          let textToPrint = typeof rec === 'object' ? rec.en : rec;
          if (hasArabic(textToPrint)) return;
          
          const splitText = pdf.splitTextToSize(`- ${textToPrint}`, pageWidth - 30);
          pdf.text(splitText, 15, yOffset);
          yOffset += (splitText.length * 6) + 2; 
          
          if (yOffset > 260) { 
            pdf.addPage();
            yOffset = 15;
          }
        });
      }

      const imgHeight = (canvas.height * (pageWidth - 30)) / canvas.width;
      if (yOffset + imgHeight > 280) {
        pdf.addPage();
        yOffset = 15;
      } else {
        yOffset += 10; 
      }
      pdf.addImage(imgData, 'PNG', 15, yOffset, pageWidth - 30, imgHeight);
      
      pdf.save('Diabetes_Risk_Report.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('حدث خطأ أثناء استخراج الملف.');
    }
  };

  // 🛑 دالة الحفظ الحقيقية المرتبطة بالداشبورد (بدون اختصار)
  const handleSaveToDashboard = () => {
    if (!result) return;

    const savedAssessments = JSON.parse(localStorage.getItem('myAssessments') || '[]');
    
    const newAssessment = {
      id: Math.floor(Math.random() * 10000).toString(),
      date: new Date().toLocaleDateString('en-GB'),
      riskScore: result.score !== '—' ? result.score : 0,
      riskLevel: result.riskLevel,
      riskCategory: result.riskCategory,
      bmi: location.state?.formData?.bmi || 'N/A',
      glucose: location.state?.formData?.glucose || 'N/A'
    };

    localStorage.setItem('myAssessments', JSON.stringify([newAssessment, ...savedAssessments]));
    alert(i18n.language === 'ar' ? 'تم حفظ الفحص بنجاح في لوحة التحكم! 🚀' : 'Result saved successfully! 🚀');
    navigate('/dashboard');
  };

  // --- دالة توليد النصائح المخصصة بناءً على المدخلات ---
  const getCustomTips = () => {
    const data = location.state?.formData || {};
    const numScore = result?.score !== '—' ? Number(result?.score) : 0;
    let recs = [];

    // نصائح عامة بناءً على مستوى الخطر للحفاظ على الصحة مستقبلاً
    if (numScore <= 30) {
      recs.push({ text: "مستوى الخطر لديك منخفض ولله الحمد. استمر في الحفاظ على نمط حياتك الصحي، واحرص على إجراء فحوصات دورية شاملة كل عام للوقاية والاطمئنان.", icon: "🌟", color: "#22B573" });
    } else if (numScore > 30 && numScore <= 60) {
      recs.push({ text: "مستوى الخطر لديك متوسط. إحداث تغييرات بسيطة في نمط حياتك وغذائك الآن سيقيك بشكل كبير من مشاكل صحية في المستقبل.", icon: "⚠️", color: "#f57c00" });
    } else {
      recs.push({ text: "مستوى الخطر لديك يتطلب اهتماماً. نوصي بتحديد موعد مع طبيب متخصص لتقييم حالتك العامة ووضع خطة تصحيحية آمنة.", icon: "🚨", color: "#d32f2f" });
    }

    // نصائح مخصصة للمؤشرات المرتفعة
    if (Number(data.bmi) >= 25) {
      recs.push({ text: `مؤشر كتلة الجسم (BMI) الخاص بك هو ${data.bmi} وهو يشير إلى زيادة في الوزن. يُنصح باتباع نظام غذائي متوازن والوصول للوزن المثالي.`, icon: "⚖️", color: "#f57c00" });
    }

    if (Number(data.glucose) >= 100 || Number(data.hba1c) >= 5.7) {
      recs.push({ text: "مستويات السكر لديك تتطلب الانتباه. قلل من تناول السكريات والنشويات المكررة، وزد من الألياف في طعامك.", icon: "🩸", color: "#d32f2f" });
    }

    if (Number(data.systolicBP) >= 130 || Number(data.diastolicBP) >= 85) {
      recs.push({ text: "ضغط الدم لديك يميل للارتفاع. حاول تقليل استهلاك الملح (الصوديوم) وتجنب الوجبات الجاهزة.", icon: "🫀", color: "#f57c00" });
    }

    if (Number(data.ldl) >= 130 || Number(data.totalCholesterol) >= 200 || Number(data.triglycerides) >= 150) {
      recs.push({ text: "يوجد ارتفاع في مستويات الكوليسترول أو الدهون الثلاثية. ركز على الدهون الصحية وقلل من المقليات.", icon: "🥩", color: "#f57c00" });
    }

    if (data.physicalActivity === 'no' || data.physicalActivity === '0') {
      recs.push({ text: "الخمول البدني يضعف حساسية الخلايا للأنسولين. ابدأ بممارسة المشي السريع لمدة 30 دقيقة يومياً.", icon: "🏃‍♂️", color: "#fbc02d" });
    }

    if (data.smoking === 'yes' || data.smoking === '1') {
      recs.push({ text: "التدخين يضاعف بشكل خطير خطر الإصابة بأمراض القلب والسكري. اتخذ قراراً بالبدء في الإقلاع عنه.", icon: "🚭", color: "#d32f2f" });
    }

    return recs;
  };

  if (isLoading) {
    return <LoadingSpinner size="large" message="جاري إعداد النتائج..." />;
  }

  if (error === 'NO_DATA' || !result) {
    return (
      <div className="result-error">
        <h2>لا توجد بيانات نتيجة</h2>
        <button onClick={() => navigate('/assessment')}>ابدأ التقييم من جديد</button>
      </div>
    );
  }

  if (error) {
    return (
      <div className="result-error">
        <h2>حدث خطأ في التحليل</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/assessment')}>إعادة المحاولة</button>
      </div>
    );
  }

  return (
    <div className="result-page">
      <div className="result-container" ref={printRef}>
        
        {/* الهيدر الخاص بالنتيجة */}
        <div className="result-header">
          <h1>تقرير التقييم الطبي</h1>
          <div className="result-icon">📊</div>
        </div>

        {/* --- النتيجة الرئيسية (شكل الدائرة) --- */}
        <div className="result-card main-result" style={{ borderColor: result.color, background: '#1c1e2f' }}>
          <div className="risk-score">
            <div className="score-circle" style={{ borderColor: result.color }}>
              <span className="score-number" style={{ color: result.color }}>
                {result.score === '—' ? 'N/A' : `${result.score}%`}
              </span>
              <span className="score-label" style={{color: '#fff'}}>نسبة الخطر</span>
            </div>
          </div>

          <div className="risk-info">
            <h2 style={{color: '#fff'}}>مستوى الخطورة</h2>
            <div className="risk-badge" style={{ background: result.color, color: '#fff' }}>
              {result.riskCategory}
            </div>
          </div>
        </div>

        {/* --- 🔬 كيف رأى الموديل بياناتك (تم الحفاظ عليه كما هو) --- */}
        {result.mapped_data && Object.keys(result.mapped_data).length > 0 && (
          <div className="result-card" style={{ marginTop: '20px', padding: '20px', background: '#151724', borderRadius: '12px' }}>
            <h3 style={{ color: '#fff' }}>🔬 القيم بعد المعايرة الطبية</h3>
            <p style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '10px' }}>
              تم تحويل بعض مدخلاتك للوحدات العالمية لضمان دقة التحليل.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '10px' }}>
              <div style={{ background: '#222436', padding: '10px', borderRadius: '8px', border: '1px solid #2d3047' }}>
                <small style={{ color: '#aaa' }}>الكوليسترول</small>
                <div style={{ fontWeight: 'bold', color: '#fff', marginTop: '5px' }}>{Number(result.mapped_data.Chol || 0).toFixed(2)}</div>
              </div>
              <div style={{ background: '#222436', padding: '10px', borderRadius: '8px', border: '1px solid #2d3047' }}>
                <small style={{ color: '#aaa' }}>التراكمي</small>
                <div style={{ fontWeight: 'bold', color: '#fff', marginTop: '5px' }}>{result.mapped_data.HbA1c}</div>
              </div>
              <div style={{ background: '#222436', padding: '10px', borderRadius: '8px', border: '1px solid #2d3047' }}>
                <small style={{ color: '#aaa' }}>الضغط</small>
                <div style={{ fontWeight: 'bold', color: result.mapped_data.HighBP === 1 ? '#ff4d4d' : '#22B573', marginTop: '5px' }}>
                  {result.mapped_data.HighBP === 1 ? 'مرتفع' : 'سليم'}
                </div>
              </div>
              <div style={{ background: '#222436', padding: '10px', borderRadius: '8px', border: '1px solid #2d3047' }}>
                <small style={{ color: '#aaa' }}>التوتر</small>
                <div style={{ fontWeight: 'bold', color: '#fff', marginTop: '5px' }}>
                  {result.mapped_data.studyStress === 2 ? 'مرتفع' : 'طبيعي'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- 💡 التوصيات الطبية والنصائح الوقائية (تمت إضافتها) --- */}
        {result && (
          <div className="result-card recommendations-card" style={{ marginTop: '20px', background: '#151724', padding: '25px', borderRadius: '12px' }}>
            <h2 style={{color: '#4fc3f7', marginBottom: '20px', borderBottom: '1px solid #2d3047', paddingBottom: '15px'}}>
               💡 التوصيات الطبية والنصائح الوقائية
            </h2>
            <ul className="recommendations-list" style={{ listStyle: 'none', padding: 0 }}>
              {getCustomTips().map((rec, index) => (
                <li key={index} style={{ marginBottom: '15px', display: 'flex', alignItems: 'flex-start', background: '#222436', padding: '15px', borderRadius: '8px', borderRight: `4px solid ${rec.color}` }}>
                  <span className="rec-icon" style={{ fontSize: '24px', marginLeft: '15px', marginRight: '5px' }}>{rec.icon}</span>
                  <span style={{ color: '#fff', lineHeight: '1.7', fontSize: '1.05rem' }}>{rec.text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* --- الأزرار الثلاثة --- */}
        <div className="result-actions" style={{ marginTop: '30px', display: 'flex', gap: '15px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button className="action-btn primary" onClick={handleDownloadReport} style={{ flex: '1', minWidth: '200px', padding: '12px', cursor: 'pointer', background: '#1976d2', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold' }}>
            📄 تحميل كملف PDF
          </button>
          <button className="action-btn secondary" onClick={() => navigate('/chatbot')} style={{ flex: '1', minWidth: '200px', padding: '12px', cursor: 'pointer', background: '#2d3047', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold' }}>
            💬 استشارة الذكاء الاصطناعي
          </button>
          <button className="action-btn tertiary" onClick={handleSaveToDashboard} style={{ flex: '1', minWidth: '200px', padding: '12px', cursor: 'pointer', background: '#1c1e2f', color: '#fff', border: '1px solid #333', borderRadius: '8px', fontWeight: 'bold' }}>
            💾 حفظ النتيجة
          </button>
        </div>

        <div className="result-footer" style={{ marginTop: '25px', textAlign: 'center', color: '#888', fontSize: '0.9rem' }}>
          <p className="disclaimer">
            ⚠️ هذا التقييم مبني على خوارزميات الذكاء الاصطناعي ولا يغني بأي حال عن الاستشارة الطبية المتخصصة.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Result;