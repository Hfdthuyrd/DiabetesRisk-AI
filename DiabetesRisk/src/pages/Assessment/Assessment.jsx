import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import LoadingSpinner from '../../components/shared/LoadingSpinner/LoadingSpinner';
import './Assessment.css';

const Assessment = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    age: '', gender: '', residency: '', familyHistory: '',
    bmi: '', waist: '', weight: '', systolicBP: '', diastolicBP: '',
    physicalActivity: '', vegetables: '', mealsPerDay: '', fastFood: '', nightEating: '', sleepHours: '', smoking: '',
    studyStress: '', socialStress: '', financialStress: '',
    glucose: '', homaIR: '', triglycerides: '', hdl: '', ldl: '', totalCholesterol: '',
    hba1c: '', urea: '', creatinine: '', alt: '', ast: '', crp: ''
  });

  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (fieldErrors[name]) {
      setFieldErrors({ ...fieldErrors, [name]: false });
    }
  };

  // --- تم التعديل هنا لتصبح حماية صارمة ولا يسمح بالتخطي ---
  const validateStep = () => {
    const stepFields = {
      1: ['age', 'gender', 'residency', 'familyHistory'],
      2: ['bmi', 'weight', 'waist', 'systolicBP', 'diastolicBP'],
      3: ['physicalActivity', 'vegetables', 'smoking', 'mealsPerDay', 'fastFood', 'nightEating', 'sleepHours', 'studyStress', 'financialStress', 'socialStress'],
      4: ['glucose', 'homaIR', 'totalCholesterol', 'triglycerides', 'hdl', 'ldl'],
      5: ['hba1c', 'urea', 'creatinine', 'alt', 'ast', 'crp']
    };

    const currentRequired = stepFields[currentStep];
    let errors = {};
    let hasMissing = false;

    currentRequired.forEach(field => {
      const value = formData[field];
      // فحص صارم: يمنع القيم الفارغة أو المسافات
      if (value === undefined || value === null || value === '' || value.toString().trim() === '') {
        errors[field] = true;
        hasMissing = true;
      }
    });

    setFieldErrors(errors);

    if (hasMissing) {
      setError("يرجى ملء جميع الحقول المطلوبة (المعلمة بالأحمر) للانتقال.");
      return false; // يمنع الانتقال للخطوة التالية
    }
    setError('');
    return true; // يسمح بالانتقال
  };

  const handleNext = () => { 
    if (validateStep()) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo(0, 0);
    }
  };

  const handlePrev = () => { 
    setError('');
    setFieldErrors({});
    setCurrentStep(prev => prev - 1);
    window.scrollTo(0, 0);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!validateStep()) return; // يمنع إرسال البيانات إذا كان هناك حقل مفقود

    setIsLoading(true);
    setError('');

    try {
      const payload = {};
      Object.keys(formData).forEach(key => {
        if (formData[key] !== '') {
          const isNumeric = !['gender', 'residency', 'familyHistory', 'physicalActivity', 'vegetables', 'smoking'].includes(key);
          payload[key] = isNumeric ? Number(formData[key]) : formData[key];
        }
      });

      const response = await axios.post('http://localhost:5000/api/predict', payload);
      if (response.data.success) {
        navigate('/result', { state: { aiResult: response.data, formData: payload } });
      }
    } catch (err) {
      setError(err.response?.data?.error || 'فشل الاتصال بالخادم.');
    } finally {
      setIsLoading(false);
    }
  };

  // --- تعديل ستايل الخانات لتصبح داكنة ومتناسقة ---
  const inputStyle = (name) => ({
    padding: '16px',
    fontSize: '1rem',
    borderRadius: '8px',
    border: fieldErrors[name] ? '2px solid #d32f2f' : '1px solid #2d3047',
    backgroundColor: fieldErrors[name] ? '#3a1c1c' : '#222436', // أحمر داكن عند الخطأ، وداكن طبيعي عند الإدخال
    color: '#fff',
    width: '100%',
    transition: 'all 0.3s ease'
  });

  if (isLoading) return <LoadingSpinner size="large" message="جاري التحليل الشامل..." />;

  return (
    <div className="assessment-page">
      <div className="assessment-container">
        <div className="assessment-header">
          <h1>التقييم الشامل لخطر السكري والمضاعفات</h1>
          <p>يشمل الذكاء الاصطناعي ووظائف الأعضاء المرتبطة بالسكري</p>
          {error && <div style={{color: '#fff', background: '#d32f2f', padding: '12px', borderRadius: '5px', marginTop: '10px'}}>{error}</div>}
        </div>

        <div className="progress-bar">
          <div className={`progress-step ${currentStep >= 1 ? 'active' : ''}`}>1. شخصية</div>
          <div className={`progress-step ${currentStep >= 2 ? 'active' : ''}`}>2. حيوية</div>
          <div className={`progress-step ${currentStep >= 3 ? 'active' : ''}`}>3. نمط حياة</div>
          <div className={`progress-step ${currentStep >= 4 ? 'active' : ''}`}>4. دهون وسكر</div>
          <div className={`progress-step ${currentStep >= 5 ? 'active' : ''}`}>5. كلى وكبد</div>
        </div>

        <form onSubmit={handleSubmit} className="assessment-form">
          
          {/* الخطوة 1 */}
          {currentStep === 1 && (
            <div className="form-section">
              <h2>البيانات الديموغرافية والتاريخ المرضي</h2>
              <div className="form-row">
                <div className="form-group">
                  <label>العمر</label>
                  <input type="number" name="age" value={formData.age} onChange={handleChange} style={inputStyle('age')} required min="15" max="100" />
                </div>
                <div className="form-group">
                  <label>الجنس</label>
                  <select name="gender" value={formData.gender} onChange={handleChange} style={inputStyle('gender')} required>
                    <option value="" disabled hidden>اختر...</option>
                    <option value="male">ذكر</option>
                    <option value="female">أنثى</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>محل الإقامة</label>
                  <select name="residency" value={formData.residency} onChange={handleChange} style={inputStyle('residency')} required>
                    <option value="" disabled hidden>اختر...</option>
                    <option value="1">حضر</option>
                    <option value="2">ريف</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>تاريخ عائلي بمرض السكري؟</label>
                  <select name="familyHistory" value={formData.familyHistory} onChange={handleChange} style={inputStyle('familyHistory')} required>
                    <option value="" disabled hidden>اختر...</option>
                    <option value="yes">نعم</option>
                    <option value="no">لا</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* الخطوة 2 */}
          {currentStep === 2 && (
            <div className="form-section">
              <h2>القياسات الحيوية</h2>
              <div className="form-row">
                <div className="form-group">
                  <label>مؤشر كتلة الجسم (BMI)</label>
                  <input type="number" name="bmi" value={formData.bmi} onChange={handleChange} style={inputStyle('bmi')} required step="0.1" />
                  <small>الطبيعي: 18.5 - 24.9</small>
                </div>
                <div className="form-group">
                  <label>الوزن (كجم)</label>
                  <input type="number" name="weight" value={formData.weight} onChange={handleChange} style={inputStyle('weight')} required />
                </div>
                <div className="form-group">
                  <label>محيط الخصر (سم)</label>
                  <input type="number" name="waist" value={formData.waist} onChange={handleChange} style={inputStyle('waist')} required />
                  <small>الخطر فوق 94سم</small>
                </div>
              </div>
              <h4>ضغط الدم</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>الضغط الانقباضي</label>
                  <input type="number" name="systolicBP" value={formData.systolicBP} onChange={handleChange} style={inputStyle('systolicBP')} required />
                  <small>الطبيعي &lt; 120</small>
                </div>
                <div className="form-group">
                  <label>الضغط الانبساطي</label>
                  <input type="number" name="diastolicBP" value={formData.diastolicBP} onChange={handleChange} style={inputStyle('diastolicBP')} required />
                  <small>الطبيعي &lt; 80</small>
                </div>
              </div>
            </div>
          )}

          {/* الخطوة 3 */}
          {currentStep === 3 && (
            <div className="form-section">
              <h2>نمط الحياة والضغوطات</h2>
              <div className="form-row">
                <div className="form-group">
                  <label>نشاط بدني يومي؟</label>
                  <select name="physicalActivity" value={formData.physicalActivity} onChange={handleChange} style={inputStyle('physicalActivity')} required>
                    <option value="" disabled hidden>اختر...</option>
                    <option value="yes">نعم</option>
                    <option value="no">لا</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>التدخين</label>
                  <select name="smoking" value={formData.smoking} onChange={handleChange} style={inputStyle('smoking')} required>
                    <option value="" disabled hidden>اختر...</option>
                    <option value="yes">نعم</option>
                    <option value="no">لا</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>أكل الخضروات؟</label>
                  <select name="vegetables" value={formData.vegetables} onChange={handleChange} style={inputStyle('vegetables')} required>
                    <option value="" disabled hidden>اختر...</option>
                    <option value="yes">نعم</option>
                    <option value="no">لا</option>
                  </select>
                </div>
              </div>
              
              {/* 🛑 الخانات الإضافية للخطوة 3 */}
              <div className="form-row">
                <div className="form-group">
                  <label>عدد الوجبات باليوم</label>
                  <input type="number" name="mealsPerDay" value={formData.mealsPerDay} onChange={handleChange} style={inputStyle('mealsPerDay')} required />
                </div>
                <div className="form-group">
                  <label>وجبات سريعة؟</label>
                  <select name="fastFood" value={formData.fastFood} onChange={handleChange} style={inputStyle('fastFood')} required>
                    <option value="" disabled hidden>اختر...</option>
                    <option value="1">نعم</option>
                    <option value="0">لا</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>أكل في وقت متأخر؟</label>
                  <select name="nightEating" value={formData.nightEating} onChange={handleChange} style={inputStyle('nightEating')} required>
                    <option value="" disabled hidden>اختر...</option>
                    <option value="1">نعم</option>
                    <option value="0">لا</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>ضغط دراسي/عملي</label>
                  <select name="studyStress" value={formData.studyStress} onChange={handleChange} style={inputStyle('studyStress')} required>
                    <option value="" disabled hidden>اختر...</option>
                    <option value="1">منخفض</option>
                    <option value="2">مرتفع</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>ضغط مادي</label>
                  <select name="financialStress" value={formData.financialStress} onChange={handleChange} style={inputStyle('financialStress')} required>
                    <option value="" disabled hidden>اختر...</option>
                    <option value="1">منخفض</option>
                    <option value="2">مرتفع</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>توتر اجتماعي</label>
                  <select name="socialStress" value={formData.socialStress} onChange={handleChange} style={inputStyle('socialStress')} required>
                    <option value="" disabled hidden>اختر...</option>
                    <option value="1">منخفض</option>
                    <option value="2">مرتفع</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>ساعات النوم اليومية</label>
                  <input type="number" name="sleepHours" value={formData.sleepHours} onChange={handleChange} style={inputStyle('sleepHours')} required />
                  <small>بين 2 و 18 ساعة</small>
                </div>
              </div>
            </div>
          )}

          {/* الخطوة 4 */}
          {currentStep === 4 && (
            <div className="form-section">
              <h2>مؤشرات السكر والدهون</h2>
              <div className="form-row">
                <div className="form-group">
                  <label>السكر الصائم (FBS)</label>
                  <input type="number" name="glucose" value={formData.glucose} onChange={handleChange} style={inputStyle('glucose')} required />
                  <small>الطبيعي &lt; 100</small>
                </div>
                <div className="form-group">
                  <label>مقاومة الأنسولين (HOMA-IR)</label>
                  <input type="number" name="homaIR" value={formData.homaIR} onChange={handleChange} style={inputStyle('homaIR')} required step="0.1" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>الكوليسترول الكلي</label>
                  <input type="number" name="totalCholesterol" value={formData.totalCholesterol} onChange={handleChange} style={inputStyle('totalCholesterol')} required />
                </div>
                <div className="form-group">
                  <label>الدهون الثلاثية (TG)</label>
                  <input type="number" name="triglycerides" value={formData.triglycerides} onChange={handleChange} style={inputStyle('triglycerides')} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>الكوليسترول الضار (LDL)</label>
                  <input type="number" name="ldl" value={formData.ldl} onChange={handleChange} style={inputStyle('ldl')} required />
                </div>
                <div className="form-group">
                  <label>الكوليسترول النافع (HDL)</label>
                  <input type="number" name="hdl" value={formData.hdl} onChange={handleChange} style={inputStyle('hdl')} required />
                </div>
              </div>
            </div>
          )}

          {/* الخطوة 5 */}
          {currentStep === 5 && (
            <div className="form-section">
              <h2>التحاليل المتقدمة والمضاعفات (وظائف كلى وكبد)</h2>
              <div className="form-group" style={{background: '#1c1e2f', padding: '15px', borderRadius: '5px', marginBottom: '15px'}}>
                <label style={{color: '#c0392b', fontWeight: 'bold'}}>السكر التراكمي (HbA1c %)</label>
                <input type="number" name="hba1c" value={formData.hba1c} onChange={handleChange} style={inputStyle('hba1c')} required step="0.1" />
                <small>الطبيعي: &lt; 5.7%</small>
              </div>

              <h4>وظائف الكلى</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>اليوريا (Urea)</label>
                  <input type="number" name="urea" value={formData.urea} onChange={handleChange} style={inputStyle('urea')} required />
                </div>
                <div className="form-group">
                  <label>الكرياتينين (Creatinine)</label>
                  <input type="number" name="creatinine" value={formData.creatinine} onChange={handleChange} style={inputStyle('creatinine')} required step="0.1" />
                </div>
              </div>

              <h4>وظائف الكبد والالتهابات</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>إنزيم الكبد (ALT)</label>
                  <input type="number" name="alt" value={formData.alt} onChange={handleChange} style={inputStyle('alt')} required />
                </div>
                <div className="form-group">
                  <label>إنزيم الكبد (AST)</label>
                  <input type="number" name="ast" value={formData.ast} onChange={handleChange} style={inputStyle('ast')} required />
                </div>
                <div className="form-group">
                  <label>بروتين سي التفاعلي (CRP)</label>
                  <input type="number" name="crp" value={formData.crp} onChange={handleChange} style={inputStyle('crp')} required step="0.1" />
                </div>
              </div>
            </div>
          )}

          <div className="form-navigation">
            {currentStep > 1 && (
              <button type="button" className="btn-prev" onClick={handlePrev}>السابق</button>
            )}
            {currentStep < 5 ? (
              <button type="button" className="btn-next" onClick={handleNext}>التالي</button>
            ) : (
              <button type="submit" className="btn-submit">تحليل شامل ✅</button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Assessment;