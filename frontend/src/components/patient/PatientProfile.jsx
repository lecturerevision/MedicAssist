import { useState, useRef } from 'react';
import { api } from '../../utils/api';
import Card from '../ui/Card';
import Button from '../ui/Button';
import FormInput from '../ui/FormInput';
import { useToast } from '../ui/Toast';

export default function PatientProfile() {
  const fileInputRef = useRef(null);
  const [isEditing, setIsEditing] = useState(false);
  const toast = useToast();

  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('patientProfile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (parseErr) {
        console.warn('Failed to parse patient profile:', parseErr.message);
      }
    }
    
    // Try to fallback to logged-in user info
    const loggedInUserStr = localStorage.getItem('user');
    if (loggedInUserStr) {
      try {
        const loggedInUser = JSON.parse(loggedInUserStr);
        if (loggedInUser.role === 'patient') {
          return {
            name: loggedInUser.full_name || loggedInUser.name || "Patient",
            email: loggedInUser.email || "",
            phone: "+1 234 567 8900",
            dob: "1980-05-15",
            gender: "Male",
            bloodGroup: "O+",
            height: "180",
            weight: "82",
            emergencyContactName: "Emergency Contact",
            emergencyContactPhone: "+1 987 654 3210",
            conditions: "None recorded",
            allergies: "None recorded"
          };
        }
      } catch (parseErr) {
        console.warn('Failed to parse logged-in user:', parseErr.message);
      }
    }

    return {
      name: "John Doe",
      email: "john.doe@example.com",
      phone: "+1 234 567 8900",
      dob: "1980-05-15",
      gender: "Male",
      bloodGroup: "O+",
      height: "180",
      weight: "82",
      emergencyContactName: "Jane Doe",
      emergencyContactPhone: "+1 987 654 3210",
      conditions: "Hypertension, Mild Asthma",
      allergies: "Penicillin, Peanuts"
    };
  });

  const [profilePic, setProfilePic] = useState(() => {
    const customPic = localStorage.getItem('patientProfilePic');
    if (customPic) return customPic;
    const name = profile?.name || "John Doe";
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=200&background=c7d2fe&color=3730a3`;
  });

  const handleChange = (e) => {
    setProfile({...profile, [e.target.name]: e.target.value});
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsEditing(false);
    
    // Save profile details to localStorage
    localStorage.setItem('patientProfile', JSON.stringify(profile));
    
    // If no custom profile picture, make sure state updates with new name initials
    if (!localStorage.getItem('patientProfilePic')) {
      const newDefault = `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&size=200&background=c7d2fe&color=3730a3`;
      setProfilePic(newDefault);
    }

    // Persist to backend database using real patient profile ID from session
    try {
      const userStr = localStorage.getItem('user');
      const sessionUser = userStr ? JSON.parse(userStr) : null;
      const patientProfileId = sessionUser?.profileId;
      if (patientProfileId) {
        await api.profiles.updatePatient(patientProfileId, profile);
      }
      toast.success("Profile saved successfully");
    } catch (err) {
      console.error("Failed to sync patient profile with backend DB:", err);
      toast.success("Profile saved locally");
    }
    
    // Dispatch profile update events to sync other parts of the app
    window.dispatchEvent(new Event('profileUpdated'));
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Revert profile values from localStorage
    const saved = localStorage.getItem('patientProfile');
    if (saved) {
      try {
        setProfile(JSON.parse(saved));
      } catch (e) {}
    } else {
      // Revert to user login state
      const loggedInUserStr = localStorage.getItem('user');
      let defaultName = "John Doe";
      let defaultEmail = "john.doe@example.com";
      if (loggedInUserStr) {
        try {
          const loggedInUser = JSON.parse(loggedInUserStr);
          if (loggedInUser.role === 'patient') {
            defaultName = loggedInUser.name || "John Doe";
            defaultEmail = loggedInUser.email || "john.doe@example.com";
          }
        } catch (e) {}
      }
      setProfile({
        name: defaultName,
        email: defaultEmail,
        phone: "+1 234 567 8900",
        dob: "1980-05-15",
        gender: "Male",
        bloodGroup: "O+",
        height: "180",
        weight: "82",
        emergencyContactName: "Jane Doe",
        emergencyContactPhone: "+1 987 654 3210",
        conditions: "Hypertension, Mild Asthma",
        allergies: "Penicillin, Peanuts"
      });
    }
    
    // Revert profilePic if not custom
    if (!localStorage.getItem('patientProfilePic')) {
      const savedProfile = localStorage.getItem('patientProfile');
      let name = "John Doe";
      if (savedProfile) {
        try { name = JSON.parse(savedProfile).name || "John Doe"; } catch (e) {}
      } else {
        const loggedInUserStr = localStorage.getItem('user');
        if (loggedInUserStr) {
          try {
            const loggedInUser = JSON.parse(loggedInUserStr);
            if (loggedInUser.role === 'patient') name = loggedInUser.name || "John Doe";
          } catch (e) {}
        }
      }
      setProfilePic(`https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=200&background=c7d2fe&color=3730a3`);
    }
  };

  const handleAvatarClick = () => {
    if (isEditing) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // Safe compress with canvas to stay well within localStorage size limits (preventing QuotaExceededError)
        const img = new Image();
        img.src = reader.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 250;
          const MAX_HEIGHT = 250;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          try {
            const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
            setProfilePic(dataUrl);
            localStorage.setItem('patientProfilePic', dataUrl);
            window.dispatchEvent(new Event('profilePicUpdated'));
            toast.success("Profile photo updated");
          } catch (err) {
            console.error("Failed to save profile picture:", err);
            toast.error("Failed to update profile photo");
          }
        };
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-headline font-bold text-xl md:text-2xl text-on-surface">Patient Profile</h2>
          <p className="text-sm text-outline mt-1">Manage your personal and medical information.</p>
        </div>
        {!isEditing ? (
          <Button 
            onClick={() => setIsEditing(true)}
            variant="primary"
            icon="edit"
          >
            Edit Profile
          </Button>
        ) : (
          <div className="flex gap-3">
            <Button 
              onClick={handleCancel}
              variant="outline"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSave}
              variant="primary"
              icon="save"
            >
              Save Changes
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left Column: Avatar & Quick Info */}
        <div className="md:col-span-4 space-y-6">
          <Card className="text-center flex flex-col items-center pt-8">
            {/* Avatar with upload overlay — overlay covers ONLY the circle */}
            <div
              className={`relative ${isEditing ? 'cursor-pointer group' : ''}`}
              style={{ width: '128px', height: '128px', marginBottom: '16px' }}
              onClick={handleAvatarClick}
            >
              {/* Circle image */}
              <div className="w-32 h-32 rounded-full overflow-hidden bg-primary-container border-4 border-white shadow-md">
                <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
              </div>
              {/* Upload overlay — positioned to exactly match the 128×128 circle */}
              {isEditing && (
                <div
                  className="absolute inset-0 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm z-10"
                  style={{ background: 'rgba(0,0,0,0.52)' }}
                >
                  <span className="material-symbols-outlined text-white" style={{ fontSize: '28px', fontVariationSettings: "'FILL' 1" }}>photo_camera</span>
                  <span style={{ fontSize: '10px', color: '#fff', fontWeight: 700, marginTop: '4px' }}>Upload Photo</span>
                </div>
              )}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
            </div>

            <h3 className="font-headline font-bold text-xl text-on-surface">{profile.name}</h3>
            <p className="text-xs font-bold text-outline uppercase tracking-wider mt-1">PAT-102938</p>

            {/* Blood Group display / edit */}
            <div className="mt-6 w-full flex justify-center px-4">
              {isEditing ? (
                <div className="w-full max-w-[200px]">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-error block mb-1.5 text-center">Blood Group</label>
                  <select
                    name="bloodGroup"
                    value={profile.bloodGroup}
                    onChange={handleChange}
                    className="w-full text-center text-xl font-black text-error border-2 border-error/30 rounded-xl py-2 px-3 bg-error-container/10 focus:outline-none focus:border-error/60 cursor-pointer appearance-none"
                  >
                    {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="bg-error-container/20 border border-error/20 px-6 py-3 rounded-2xl flex flex-col items-center w-full max-w-[200px]">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-error">Blood Group</span>
                  <span className="text-3xl font-black text-error mt-1">{profile.bloodGroup}</span>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: Forms */}
        <div className="md:col-span-8 space-y-6">
          
          <form className="space-y-6">
            
            {/* Personal Details */}
            <Card title="Personal Details" icon="person">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput 
                  label="Full Name"
                  name="name" 
                  value={profile.name} 
                  onChange={handleChange} 
                  disabled={!isEditing}
                  icon="badge"
                />
                <FormInput 
                  label="Email Address"
                  type="email" 
                  name="email" 
                  value={profile.email} 
                  onChange={handleChange} 
                  disabled={!isEditing}
                  icon="email"
                />
                <FormInput 
                  label="Phone Number"
                  type="tel" 
                  name="phone" 
                  value={profile.phone} 
                  onChange={handleChange} 
                  disabled={!isEditing}
                  icon="phone"
                />
                <FormInput 
                  label="Date of Birth"
                  type="date" 
                  name="dob" 
                  value={profile.dob} 
                  onChange={handleChange} 
                  disabled={!isEditing}
                  icon="cake"
                />
                <FormInput 
                  label="Gender"
                  type="select" 
                  name="gender" 
                  value={profile.gender} 
                  onChange={handleChange} 
                  disabled={!isEditing}
                  options={['Male', 'Female', 'Other']}
                />
              </div>
            </Card>

            {/* Medical Profile */}
            <Card title="Medical Profile" icon="medical_services">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput 
                  label="Height (cm)"
                  type="number" 
                  name="height" 
                  value={profile.height} 
                  onChange={handleChange} 
                  disabled={!isEditing}
                  icon="height"
                />
                <FormInput 
                  label="Weight (kg)"
                  type="number" 
                  name="weight" 
                  value={profile.weight} 
                  onChange={handleChange} 
                  disabled={!isEditing}
                  icon="monitor_weight"
                />
                <FormInput
                  label="Blood Group"
                  type="select"
                  name="bloodGroup"
                  value={profile.bloodGroup}
                  onChange={handleChange}
                  disabled={!isEditing}
                  options={['A+','A-','B+','B-','AB+','AB-','O+','O-']}
                />
                <div className="sm:col-span-2">
                  <FormInput 
                    label="Pre-existing Conditions"
                    type="textarea" 
                    name="conditions" 
                    value={profile.conditions} 
                    onChange={handleChange} 
                    disabled={!isEditing}
                  />
                </div>
                <div className="sm:col-span-2">
                  <FormInput 
                    label="Known Allergies"
                    type="textarea" 
                    name="allergies" 
                    value={profile.allergies} 
                    onChange={handleChange} 
                    disabled={!isEditing}
                  />
                </div>
              </div>
            </Card>

            {/* Emergency Contact */}
            <Card title="Emergency Contact" icon="emergency">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput 
                  label="Contact Name"
                  type="text" 
                  name="emergencyContactName" 
                  value={profile.emergencyContactName} 
                  onChange={handleChange} 
                  disabled={!isEditing}
                  icon="contact_emergency"
                />
                <FormInput 
                  label="Contact Phone"
                  type="tel" 
                  name="emergencyContactPhone" 
                  value={profile.emergencyContactPhone} 
                  onChange={handleChange} 
                  disabled={!isEditing}
                  icon="phone_in_talk"
                />
              </div>
            </Card>

          </form>

        </div>
      </div>
    </div>
  );
}
