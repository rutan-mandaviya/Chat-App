import { memo, useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { X, Camera, User as UserIcon, Mail, Calendar } from 'lucide-react';
import { updateProfile, uploadAvatar, getUserProfile } from '../../store/actions/authActions';
import { clearViewedProfile } from '../../store/slices/authSlice';

const ProfileModal = memo(({ isOpen, onClose, userId }) => {
  const dispatch = useDispatch();
  const { user: currentUser, profileLoading, viewedProfile } = useSelector(state => state.auth);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', bio: '' });

  const isOwnProfile = !userId || userId === currentUser?.id;
  const profile = isOwnProfile ? currentUser : viewedProfile;

  useEffect(() => {
    if (isOpen && !isOwnProfile) {
      dispatch(getUserProfile(userId));
    }
    
    return () => {
      if (!isOwnProfile) {
        dispatch(clearViewedProfile());
      }
    };
  }, [isOpen, userId, isOwnProfile, dispatch]);

  useEffect(() => {
    if (profile) {
      setFormData({ 
        name: profile.name || '', 
        bio: profile.bio || '' 
      });
    }
  }, [profile]);

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    try {
      await dispatch(uploadAvatar(file)).unwrap();
      alert('Avatar updated successfully!');
    } catch (error) {
      alert(error || 'Failed to upload avatar');
    }
  };

  const handleUpdate = async () => {
    try {
      await dispatch(updateProfile(formData)).unwrap();
      setEditing(false);
      alert('Profile updated successfully!');
    } catch (error) {
      alert(error || 'Failed to update profile');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-2xl w-[480px] max-h-[600px] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E0E0E0]">
          <h2 className="text-[18px] font-semibold text-[#242424]">
            {isOwnProfile ? 'My Profile' : 'User Profile'}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center hover:bg-[#F5F5F5] rounded transition-colors"
          >
            <X size={18} className="text-[#424242]" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {profileLoading && !profile ? (
            <div className="flex justify-center items-center h-32">
              <div className="w-8 h-8 border-2 border-[#6264A7] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : profile ? (
            <>
              {/* Avatar */}
              <div className="flex flex-col items-center mb-6">
                <div className="relative">
                  {profile.avatar ? (
                    <img
                      src={profile.avatar}
                      alt="Avatar"
                      className="w-32 h-32 rounded-full object-cover border-4 border-[#F5F5F5]"
                    />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-[#6264A7] flex items-center justify-center border-4 border-[#F5F5F5]">
                      <span className="text-white text-4xl font-semibold uppercase">
                        {profile.name?.substring(0, 2) || profile.email?.substring(0, 2)}
                      </span>
                    </div>
                  )}

                  {isOwnProfile && (
                    <label className="absolute bottom-0 right-0 w-10 h-10 bg-[#6264A7] rounded-full flex items-center justify-center cursor-pointer hover:bg-[#5254A0] transition-colors shadow-lg">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="hidden"
                        disabled={profileLoading}
                      />
                      {profileLoading ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Camera size={18} className="text-white" />
                      )}
                    </label>
                  )}
                </div>

                {profile.isOnline !== undefined && (
                  <div className="mt-3 flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${profile.isOnline ? 'bg-[#92C353]' : 'bg-slate-400'}`} />
                    <span className="text-[12px] text-[#616161]">
                      {profile.isOnline ? 'Online' : 'Offline'}
                    </span>
                  </div>
                )}
              </div>

              {/* Profile Fields */}
              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="flex items-center gap-2 text-[12px] text-[#616161] mb-2">
                    <UserIcon size={14} />
                    <span>Name</span>
                  </label>
                  {editing && isOwnProfile ? (
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter your name"
                      className="w-full px-3 py-2 bg-[#F5F5F5] border border-transparent rounded text-[13px] focus:bg-white focus:border-[#6264A7] outline-none"
                    />
                  ) : (
                    <p className="text-[14px] text-[#242424] px-3 py-2 bg-[#F5F5F5] rounded">
                      {profile.name || 'Not set'}
                    </p>
                  )}
                </div>

                {/* Bio */}
                <div>
                  <label className="text-[12px] text-[#616161] mb-2 block">Bio</label>
                  {editing && isOwnProfile ? (
                    <textarea
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      placeholder="Tell us about yourself"
                      maxLength={200}
                      rows={3}
                      className="w-full px-3 py-2 bg-[#F5F5F5] border border-transparent rounded text-[13px] focus:bg-white focus:border-[#6264A7] outline-none resize-none"
                    />
                  ) : (
                    <p className="text-[14px] text-[#242424] px-3 py-2 bg-[#F5F5F5] rounded min-h-[60px]">
                      {profile.bio || 'No bio yet'}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="flex items-center gap-2 text-[12px] text-[#616161] mb-2">
                    <Mail size={14} />
                    <span>Email</span>
                  </label>
                  <p className="text-[14px] text-[#242424] px-3 py-2 bg-[#F5F5F5] rounded">
                    {profile.email}
                  </p>
                </div>

                {/* Member Since */}
                {profile.createdAt && (
                  <div>
                    <label className="flex items-center gap-2 text-[12px] text-[#616161] mb-2">
                      <Calendar size={14} />
                      <span>Member Since</span>
                    </label>
                    <p className="text-[14px] text-[#242424] px-3 py-2 bg-[#F5F5F5] rounded">
                      {new Date(profile.createdAt).toLocaleDateString('en-US', {
                        month: 'long',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-[#616161]">
              Failed to load profile
            </div>
          )}
        </div>

        {/* Footer */}
        {isOwnProfile && profile && (
          <div className="px-6 py-4 border-t border-[#E0E0E0] flex justify-end gap-2">
            {editing ? (
              <>
                <button
                  onClick={() => {
                    setEditing(false);
                    setFormData({ name: profile.name || '', bio: profile.bio || '' });
                  }}
                  className="px-4 py-2 text-[13px] text-[#424242] hover:bg-[#F5F5F5] rounded transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdate}
                  disabled={profileLoading}
                  className="px-4 py-2 text-[13px] bg-[#6264A7] text-white rounded hover:bg-[#5254A0] transition-colors disabled:opacity-50"
                >
                  {profileLoading ? 'Saving...' : 'Save'}
                </button>
              </>
            ) : (
              <button
                onClick={() => setEditing(true)}
                className="px-4 py-2 text-[13px] bg-[#6264A7] text-white rounded hover:bg-[#5254A0] transition-colors"
              >
                Edit Profile
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

export default ProfileModal;