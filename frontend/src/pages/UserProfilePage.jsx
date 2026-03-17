import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserProfile } from '../api/users';
import Toast from '../components/Toast';
import dayjs from 'dayjs';

export default function UserProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await getUserProfile();
        if (!cancelled) {
          setProfile(data);
        }
      } catch (error) {
        const message = error?.response?.data?.error || error?.message || 'Failed to load profile';
        setToast({ message, type: 'error' });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="page">
      <header className="page-header">
        <button className="link-button" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h1>User Profile</h1>
      </header>

      {loading ? (
        <div className="loader">Loading profile…</div>
      ) : profile ? (
        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar">{profile.username?.[0]?.toUpperCase()}</div>
            <div className="profile-info">
              <h2>{profile.username}</h2>
              {profile.email && <p className="profile-email">{profile.email}</p>}
            </div>
          </div>

          {profile.bio && (
            <div className="profile-section">
              <h3>Bio</h3>
              <p>{profile.bio}</p>
            </div>
          )}

          <div className="profile-stats">
            <div className="stat-item">
              <span className="stat-label">Auctions Created</span>
              <span className="stat-value">{profile.totalAuctions}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Bids Placed</span>
              <span className="stat-value">{profile.totalBids}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Member Since</span>
              <span className="stat-value">{dayjs(profile.createdAt).format('MMM D, YYYY')}</span>
            </div>
            {profile.lastLogin && (
              <div className="stat-item">
                <span className="stat-label">Last Login</span>
                <span className="stat-value">{dayjs(profile.lastLogin).format('MMM D, YYYY HH:mm')}</span>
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
