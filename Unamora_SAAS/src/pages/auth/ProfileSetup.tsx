import React, { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

type Role = 'Client' | 'Tradesperson';
type TradeKey = 'Electrician' | 'Plumber' | 'Welder' | 'Mechanic' | 'Painter' | 'Builder' | 'General';

const tradeFields: Record<TradeKey, string[]> = {
  Electrician: ["Wireman's Licence", 'Installation Electrician', 'Master Installation Electrician', 'Trade Test', 'Solar Certification', 'NQF Level', 'Electrical Specialisations'],
  Plumber: ['PIRB Registration', 'Leak Detection', 'Solar Geysers', 'Drainage', 'Water Systems', 'Trade Test'],
  Welder: ['Welding Processes', 'Materials', 'Certifications', 'Safety Certificates'],
  Mechanic: ['Vehicle Brands', 'Engine Types', 'Diagnostic Certifications'],
  Painter: ['Residential', 'Commercial', 'Industrial', 'Spray Painting', 'Decorative Finishes'],
  Builder: ['Bricklaying', 'Roofing', 'Concrete', 'Foundations', 'Project Management'],
  General: ['Core Trade Qualifications', 'Insurance', 'Public Liability'],
};

const ProfileSetup: React.FC = () => {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [trade, setTrade] = useState<TradeKey>('General');
  const navigate = useNavigate();

  if (!user) {
    navigate('/login');
    return null;
  }

  const role = (user.role || 'Client') as Role;
  const isClient = role === 'Client';

  const [formData, setFormData] = useState({
    businessName: '',
    professionalHeadline: '',
    bio: '',
    primaryTrade: 'General',
    secondaryTrades: '',
    yearsOfExperience: '3',
    employmentStatus: 'Self-employed',
    businessRegistrationNumber: '',
    vatNumber: '',
    availability: 'Available Now',
    serviceRadius: '30',
    travelDistance: '25',
    emergencyService: 'No',
    skills: '',
    certifications: '',
    website: '',
    facebook: '',
    instagram: '',
    tiktok: '',
    linkedin: '',
    whatsapp: '',
  });

  const completionScore = useMemo(() => {
    const values = Object.values(formData).filter(Boolean);
    return Math.min(100, Math.round((values.length / 14) * 100));
  }, [formData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTradeChange = (nextTrade: TradeKey) => {
    setTrade(nextTrade);
    setFormData((prev) => ({ ...prev, primaryTrade: nextTrade }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isClient) {
        await api.updateClientProfile(user.id, {
          bio: formData.bio,
          defaultAddressLine1: '',
          defaultAddressLine2: '',
          city: '',
          province: '',
          postalCode: '',
          countryCode: 'ZA',
        });
      } else {
        await api.updateTradespersonProfile(user.id, {
          businessName: formData.businessName,
          headline: formData.professionalHeadline,
          bio: formData.bio,
          yearsOfExperience: Number(formData.yearsOfExperience),
          serviceRadiusKm: Number(formData.serviceRadius),
          hourlyRateMin: 0,
          hourlyRateMax: 0,
          skills: formData.skills,
          certifications: formData.certifications,
        });
      }

      navigate('/dashboard');
    } catch {
      setLoading(false);
      return;
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="profile-setup-page">
      <div className="setup-shell">
        <div className="setup-sidebar">
          <div className="setup-badge">LinkedIn-style onboarding</div>
          <h1>Build a profile that earns trust</h1>
          <p>Capture your trade, credentials, service area, and proof of quality in one guided experience.</p>
          <div className="progress-card">
            <div className="progress-row">
              <span>Profile completion</span>
              <strong>{completionScore}%</strong>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${completionScore}%` }} />
            </div>
            <p>Suggested next step: add your trade-specific licences and portfolio.</p>
          </div>
          <div className="step-list">
            <div className={`step-pill ${step >= 1 ? 'active' : ''}`}>1. Core profile</div>
            <div className={`step-pill ${step >= 2 ? 'active' : ''}`}>2. Qualifications</div>
            <div className={`step-pill ${step >= 3 ? 'active' : ''}`}>3. Visibility</div>
          </div>
        </div>

        <form className="setup-form" onSubmit={handleSubmit}>
          {step === 1 && (
            <>
              <h2>Professional profile</h2>
              <p>Create your professional headline and summary.</p>

              <div className="form-group">
                <label htmlFor="businessName">Business name</label>
                <input id="businessName" name="businessName" value={formData.businessName} onChange={handleChange} placeholder="Example: Nyiko Electrical & Solar" />
              </div>

              <div className="form-group">
                <label htmlFor="professionalHeadline">Professional headline</label>
                <input id="professionalHeadline" name="professionalHeadline" value={formData.professionalHeadline} onChange={handleChange} placeholder="Licensed Electrician specialising in residential wiring and solar" />
              </div>

              <div className="form-group">
                <label htmlFor="bio">About you</label>
                <textarea id="bio" name="bio" value={formData.bio} onChange={handleChange} rows={4} placeholder="Tell clients what you do best, your experience, and what makes your work stand out." />
              </div>

              <div className="form-actions">
                <button type="button" className="button button-secondary" onClick={() => navigate('/dashboard')}>Skip for now</button>
                <button type="button" className="button" onClick={() => setStep(2)}>Continue</button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h2>Trade-specific experience</h2>
              <p>Select your primary trade and capture the details that matter for your field.</p>

              <div className="form-group">
                <label htmlFor="primaryTrade">Primary trade</label>
                <select id="primaryTrade" name="primaryTrade" value={formData.primaryTrade} onChange={(e) => handleTradeChange(e.target.value as TradeKey)}>
                  <option value="Electrician">Electrician</option>
                  <option value="Plumber">Plumber</option>
                  <option value="Welder">Welder</option>
                  <option value="Mechanic">Mechanic</option>
                  <option value="Painter">Painter</option>
                  <option value="Builder">Builder</option>
                  <option value="General">General</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="secondaryTrades">Secondary trades</label>
                <input id="secondaryTrades" name="secondaryTrades" value={formData.secondaryTrades} onChange={handleChange} placeholder="Solar, maintenance, renovations" />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="yearsOfExperience">Years of experience</label>
                  <input id="yearsOfExperience" name="yearsOfExperience" type="number" value={formData.yearsOfExperience} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label htmlFor="employmentStatus">Employment status</label>
                  <select id="employmentStatus" name="employmentStatus" value={formData.employmentStatus} onChange={handleChange}>
                    <option>Self-employed</option>
                    <option>Business Owner</option>
                    <option>Contractor</option>
                    <option>Employee</option>
                    <option>Freelancer</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="skills">Core skills</label>
                <input id="skills" name="skills" value={formData.skills} onChange={handleChange} placeholder="Electrical Wiring, Solar, Fault Finding" />
              </div>

              <div className="form-group">
                <label htmlFor="certifications">Licences & certifications</label>
                <input id="certifications" name="certifications" value={formData.certifications} onChange={handleChange} placeholder="Wireman's Licence, Trade Test, OHS" />
              </div>

              <div className="form-group">
                <label>Relevant fields for {trade}</label>
                <div className="chip-grid">
                  {tradeFields[trade].map((field) => (
                    <span key={field} className="chip">{field}</span>
                  ))}
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="button button-secondary" onClick={() => setStep(1)}>Previous</button>
                <button type="button" className="button" onClick={() => setStep(3)}>Continue</button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2>Visibility, verification & social proof</h2>
              <p>Make your profile discoverable and credible.</p>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="serviceRadius">Service radius (km)</label>
                  <input id="serviceRadius" name="serviceRadius" value={formData.serviceRadius} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label htmlFor="travelDistance">Travel distance</label>
                  <input id="travelDistance" name="travelDistance" value={formData.travelDistance} onChange={handleChange} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="availability">Availability</label>
                  <select id="availability" name="availability" value={formData.availability} onChange={handleChange}>
                    <option>Available Now</option>
                    <option>Weekdays</option>
                    <option>Weekends</option>
                    <option>Emergency Call-outs</option>
                    <option>Appointment Only</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="emergencyService">Emergency service</label>
                  <select id="emergencyService" name="emergencyService" value={formData.emergencyService} onChange={handleChange}>
                    <option>No</option>
                    <option>Yes</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="website">Website</label>
                <input id="website" name="website" value={formData.website} onChange={handleChange} placeholder="https://yourbusiness.co.za" />
              </div>

              <div className="form-group">
                <label htmlFor="linkedin">LinkedIn</label>
                <input id="linkedin" name="linkedin" value={formData.linkedin} onChange={handleChange} placeholder="https://linkedin.com/in/yourname" />
              </div>

              <div className="form-actions">
                <button type="button" className="button button-secondary" onClick={() => setStep(2)}>Previous</button>
                <button type="submit" className="button" disabled={loading}>{loading ? 'Saving...' : 'Finish profile'}</button>
              </div>
            </>
          )}
        </form>
      </div>
    </section>
  );
};

export default ProfileSetup;
