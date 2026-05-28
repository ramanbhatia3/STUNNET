import { useEffect, useState } from 'react';
import { Code, FolderGit2, X, Loader2 } from 'lucide-react';
import axios from 'axios';

function Profile() {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [techStackInput, setTechStackInput] = useState('');
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      // FIXED SYNTAX HERE
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/users/profile`, { headers: { Authorization: `Bearer ${token}` } });
      setProfile(data);
      setTechStackInput(data.techStack?.join(', ') || '');
      setProjects(data.projects || []);
    } catch (error) { console.error("Error fetching profile:", error); }
  };

  const handleUpdateProfile = async () => {
    setIsSaving(true);
    try {
      const token = localStorage.getItem('token');
      const techStackArray = techStackInput.split(',').map(item => item.trim()).filter(item => item !== '');
      // FIXED SYNTAX HERE
      const { data } = await axios.put(`${import.meta.env.VITE_API_URL}/api/users/profile`, { techStack: techStackArray, projects }, { headers: { Authorization: `Bearer ${token}` } });
      setProfile(prev => ({ ...prev, ...data }));
      setIsEditing(false);
    } catch (error) { alert("Error updating profile"); }
    finally { setIsSaving(false); }
  };

  const addProject = () => setProjects([...projects, { title: '', description: '', link: '' }]);
  const updateProject = (index, field, value) => { const updated = [...projects]; updated[index][field] = value; setProjects(updated); };

  if (!profile) return <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>;

  return (
    <div className="w-full space-y-4">
      <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm">
        <div className="h-28 bg-gradient-to-r from-indigo-500 to-cyan-400"></div>
        <div className="px-6 pb-6 relative">
          <div className="flex justify-between items-end -mt-10 mb-4">
            <img src={profile.profilePicture || "https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-gray-avatar-icon-blank-profile-silhouette-vector-illustration_561158-3485.jpg"} alt="Profile" className="w-24 h-24 rounded-full border-4 border-white dark:border-[#111] object-cover bg-gray-200" />
            <button onClick={() => isEditing ? handleUpdateProfile() : setIsEditing(true)} disabled={isSaving} className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1 ${isEditing ? 'bg-green-500 text-white hover:bg-green-600' : 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-white hover:bg-gray-200'}`}>
              {isSaving ? <><Loader2 className="w-3 h-3 animate-spin"/> Saving...</> : isEditing ? 'Save Profile' : 'Edit Profile'}
            </button>
          </div>
          <h1 className="text-2xl font-black mb-1">{profile.name}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Roll No: {profile.rollNo} • {profile.course} {profile.branch}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-bold mb-3 flex items-center gap-2 text-indigo-500 uppercase tracking-wide"><Code className="w-4 h-4" /> Tech Stack</h3>
            {isEditing ? (
              <textarea value={techStackInput} onChange={(e) => setTechStackInput(e.target.value)} placeholder="React, Node.js..." className="w-full bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-white/10 dark:text-white rounded-lg p-2.5 text-xs outline-none focus:border-indigo-500" rows="2" />
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {profile.techStack?.length > 0 ? profile.techStack.map((tech, i) => (
                  <span key={i} className="px-2.5 py-1 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded text-xs font-semibold">{tech}</span>
                )) : <span className="text-gray-400 italic text-xs">No tech stack added.</span>}
              </div>
            )}
          </div>
          <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-5 shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold flex items-center gap-2 text-cyan-500 uppercase tracking-wide"><FolderGit2 className="w-4 h-4" /> Projects</h3>
              {isEditing && <button onClick={addProject} className="text-xs text-cyan-500 font-bold hover:underline">+ Add</button>}
            </div>
            <div className="space-y-3">
              {isEditing ? (
                projects.map((proj, i) => (
                  <div key={i} className="bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-white/10 p-3 rounded-lg space-y-2">
                    <div className="flex justify-between items-center"><span className="text-[10px] font-bold text-gray-400">PROJECT {i+1}</span> <button onClick={() => setProjects(projects.filter((_, idx) => idx !== i))}><X className="w-3 h-3 text-red-500"/></button></div>
                    <input type="text" placeholder="Title" value={proj.title} onChange={(e) => updateProject(i, 'title', e.target.value)} className="w-full bg-transparent border-b border-gray-300 dark:border-gray-600 dark:text-white text-xs font-bold pb-1 outline-none" />
                    <input type="text" placeholder="Description" value={proj.description} onChange={(e) => updateProject(i, 'description', e.target.value)} className="w-full bg-transparent border-b border-gray-300 dark:border-gray-600 dark:text-white text-xs pb-1 outline-none" />
                    <input type="text" placeholder="Link" value={proj.link} onChange={(e) => updateProject(i, 'link', e.target.value)} className="w-full bg-transparent border-b border-gray-300 dark:border-gray-600 text-xs text-blue-500 pb-1 outline-none" />
                  </div>
                ))
              ) : (
                profile.projects?.length > 0 ? profile.projects.map((proj, i) => (
                  <div key={i} className="bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 p-3 rounded-lg">
                    <h4 className="font-bold text-sm">{proj.title}</h4>
                    <p className="text-xs text-gray-600 dark:text-gray-400 my-1">{proj.description}</p>
                    {proj.link && <a href={proj.link} target="_blank" rel="noreferrer" className="text-[10px] uppercase font-bold text-indigo-500 hover:underline break-all">View Link &rarr;</a>}
                  </div>
                )) : <span className="text-gray-400 italic text-xs">No projects added.</span>
              )}
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold mb-4 flex items-center gap-2 uppercase tracking-wide text-gray-700 dark:text-gray-300">Activity History</h3>
          <div className="space-y-3">
            {profile.posts?.length > 0 ? profile.posts.map(post => (
              <div key={post._id} className="pb-3 border-b border-gray-100 dark:border-white/5 last:border-0 last:pb-0">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] font-bold text-indigo-500 uppercase bg-indigo-50 px-1.5 py-0.5 rounded">{post.type}</span>
                  <span className="text-[10px] text-gray-400">{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
                <h4 className="font-bold text-sm leading-tight mb-0.5">{post.title}</h4>
                <p className="text-xs text-gray-500 line-clamp-1">{post.content}</p>
              </div>
            )) : <div className="text-gray-400 italic text-xs">No posts yet.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;