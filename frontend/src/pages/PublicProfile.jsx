import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Code, FolderGit2, ArrowLeft, UserPlus, UserCheck, Loader2 } from 'lucide-react';
import axios from 'axios';

function PublicProfile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => { fetchProfile(); }, [id]);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      // FIXED SYNTAX HERE
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/users/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setProfile(data.profile);
      setPosts(data.posts);
      
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (data.profile.followers.includes(userInfo._id)) setIsFollowing(true);
    } catch (error) { console.error("Error:", error); }
  };

  const handleFollow = async () => {
    try {
      const token = localStorage.getItem('token');
      // FIXED SYNTAX HERE
      await axios.put(`${import.meta.env.VITE_API_URL}/api/users/${id}/follow`, {}, { headers: { Authorization: `Bearer ${token}` } });
      setIsFollowing(!isFollowing);
      fetchProfile();
    } catch (error) { console.error("Error", error); }
  };

  if (!profile) return <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>;

  return (
    <div className="space-y-4 w-full">
      <Link to="/hub/feed" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-indigo-600 transition-colors mb-2">
        <ArrowLeft className="w-4 h-4" /> Back to Feed
      </Link>

      <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm">
        <div className="h-28 bg-gradient-to-r from-purple-500 to-pink-500"></div>
        <div className="px-6 pb-6 relative">
          <div className="flex justify-between items-end -mt-10 mb-4">
            <img src={profile.profilePicture} alt="Profile" className="w-24 h-24 rounded-full border-4 border-white dark:border-[#111] object-cover bg-gray-200" />
            <button onClick={handleFollow} className={`px-5 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-sm ${isFollowing ? 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-white hover:bg-gray-200 hover:text-red-500' : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105'}`}>
              {isFollowing ? <><UserCheck className="w-4 h-4" /> Following</> : <><UserPlus className="w-4 h-4" /> Follow</>}
            </button>
          </div>
          <h1 className="text-2xl font-black mb-1">{profile.name}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-3">Roll No: {profile.rollNo} • {profile.course} {profile.branch}</p>
          <div className="flex gap-4 text-sm">
            <div><span className="font-bold">{profile.followers?.length || 0}</span> <span className="text-gray-500">Followers</span></div>
            <div><span className="font-bold">{profile.following?.length || 0}</span> <span className="text-gray-500">Following</span></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-bold mb-3 flex items-center gap-2 text-indigo-500 uppercase tracking-wide"><Code className="w-4 h-4" /> Tech Stack</h3>
            <div className="flex flex-wrap gap-1.5">
              {profile.techStack?.length > 0 ? profile.techStack.map((tech, i) => (
                <span key={i} className="px-2.5 py-1 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded text-xs font-semibold">{tech}</span>
              )) : <span className="text-gray-400 italic text-xs">No stack listed.</span>}
            </div>
          </div>
          <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-bold mb-3 flex items-center gap-2 text-cyan-500 uppercase tracking-wide"><FolderGit2 className="w-4 h-4" /> Projects</h3>
            <div className="space-y-3">
              {profile.projects?.length > 0 ? profile.projects.map((proj, i) => (
                <div key={i} className="bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 p-3 rounded-lg">
                  <h4 className="font-bold text-sm">{proj.title}</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400 my-1">{proj.description}</p>
                  {proj.link && <a href={proj.link} target="_blank" rel="noreferrer" className="text-[10px] uppercase font-bold text-indigo-500 hover:underline break-all">View Link &rarr;</a>}
                </div>
              )) : <span className="text-gray-400 italic text-xs">No projects listed.</span>}
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold mb-4 uppercase tracking-wide text-gray-700 dark:text-gray-300">Activity History</h3>
          <div className="space-y-3">
            {posts?.length > 0 ? posts.map(post => (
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

export default PublicProfile;