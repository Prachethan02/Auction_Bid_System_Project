import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserProfile, updateUserProfile } from '../api/users';
import Toast from '../components/Toast';
import dayjs from 'dayjs';

export default function UserProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({});

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await getUserProfile();
        if (!cancelled) {
          setProfile(data);
          setFormData({
            name: data.name || '',
            age: data.age || '',
            phone: data.phone || '',
            email: data.email || '',
            bio: data.bio || '',
            interests: data.interests || '',
          });
        }
      } catch (error) {
        setToast({ message: error?.response?.data?.error || 'Failed to load profile', type: 'error' });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const handleSave = async () => {
    try {
      const data = await updateUserProfile(formData);
      setProfile(data);
      setEditing(false);
      setToast({ message: 'Profile updated successfully!', type: 'success' });
    } catch (error) {
      setToast({ message: error?.response?.data?.error || 'Failed to update profile', type: 'error' });
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <button className="link-button" onClick={() => navigate(-1)}>← Back</button>
        <h1>User Profile</h1>
      </header>

      {loading ? (
        <div className="loader">Loading profile…</div>
      ) : profile ? (
        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar">{profile.username?.[0]?.toUpperCase()}</div>
            <div className="profile-info" style={{ flexGrow: 1 }}>
              <h2>{profile.username}</h2>
              {editing ? (
                 <button className="primary" style={{ marginTop: '8px' }} onClick={handleSave}>Save Details</button>
              ) : (
                 <button className="secondary" style={{ marginTop: '8px' }} onClick={() => setEditing(true)}>Edit Details</button>
              )}
            </div>
          </div>

          <div className="profile-stats" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', marginBottom: '24px' }}>
            <div className="stat-item"><span className="stat-label">Auctions Created</span><span className="stat-value">{profile.totalAuctions}</span></div>
            <div className="stat-item"><span className="stat-label">Bids Placed</span><span className="stat-value">{profile.totalBids}</span></div>
            <div className="stat-item"><span className="stat-label">Money Spent</span><span className="stat-value" style={{ color: '#ef4444' }}>${profile.moneySpent?.toFixed(2) || '0.00'}</span></div>
            <div className="stat-item"><span className="stat-label">Total Money Bidded</span><span className="stat-value" style={{ color: '#3b82f6' }}>${profile.moneyBidded?.toFixed(2) || '0.00'}</span></div>
            <div className="stat-item"><span className="stat-label">Member Since</span><span className="stat-value">{dayjs(profile.createdAt).format('MMM D, YYYY')}</span></div>
          </div>

          <div className="profile-section">
            <h3>Personal Details</h3>
            {editing ? (
              <div style={{ display: 'grid', gap: '12px' }}>
                <input type="text" placeholder="Full Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                <input type="number" placeholder="Age" value={formData.age} onChange={(e) => setFormData({...formData, age: e.target.value})} />
                <input type="text" placeholder="Phone Number" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                <input type="email" placeholder="Email Address" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
                <input type="text" placeholder="Interests (e.g., Cars, Watches, Bikes)" value={formData.interests} onChange={(e) => setFormData({...formData, interests: e.target.value})} />
                <textarea placeholder="Bio" value={formData.bio} onChange={(e) => setFormData({...formData, bio: e.target.value})} rows="3" />
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '8px', opacity: 0.9 }}>
                <p><strong>Name:</strong> {profile.name || 'Not provided'}</p>
                <p><strong>Age:</strong> {profile.age || 'Not provided'}</p>
                <p><strong>Phone:</strong> {profile.phone || 'Not provided'}</p>
                <p><strong>Email:</strong> {profile.email || 'Not provided'}</p>
                <p><strong>Interests:</strong> {profile.interests || 'Not provided'}</p>
                <p><strong>Bio:</strong> {profile.bio || 'Not provided'}</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="empty-state">Profile not found.</div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
