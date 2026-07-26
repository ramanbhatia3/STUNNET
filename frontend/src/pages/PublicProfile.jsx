import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Code, FolderGit2, ArrowLeft, UserPlus, UserCheck, Sparkles } from 'lucide-react';
import axios from 'axios';
import Loader from '../components/Loader';

function PublicProfile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => { 
    fetchProfile(); 
  }, [id]);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/users/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setProfile(data.profile);
      setPosts(data.posts);
      
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (data.profile.followers?.includes(userInfo._id)) setIsFollowing(true);
    } catch (error) { 
      console.error("Error fetching peer profile:", error); 
    }
  };

  const handleFollow = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${import.meta.env.VITE_API_URL}/api/users/${id}/follow`, {}, { headers: { Authorization: `Bearer ${token}` } });
      setIsFollowing(!isFollowing);
      fetchProfile();
    } catch (error) { 
      console.error("Error updating follow status", error); 
    }
  };

  if (!profile) return <Loader text="Loading peer profile..." />;

  return (
    <div className="space-y-6 w-full">
      <Link 
        to="/hub/feed" 
        className="inline-flex items-center gap-2 text-xs font-black text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors uppercase tracking-wider"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Feed
      </Link>

      {/* Hero Banner Card */}
      <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-3xl overflow-hidden shadow-sm">
        <div className="h-32 bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 relative">
          <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px]"></div>
        </div>
        <div className="px-6 pb-6 relative">
          <div className="flex justify-between items-end -mt-12 mb-4">
            <img 
              src={profile.profilePicture || "https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-gray-avatar-icon-blank-profile-silhouette-vector-illustration_561158-3485.jpg"} 
              alt="Profile" 
              className="w-24 h-24 rounded-full border-4 border-white dark:border-[#111] object-cover bg-gray-200 shadow-md" 
            />
            <button 
              onClick={handleFollow} 
              className={`px-6 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all shadow-sm ${
                isFollowing 
                  ? 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-white hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400 border border-gray-200 dark:border-white/10' 
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-500/25 hover:-translate-y-0.5'
              }`}
            >
              {isFollowing ? <><UserCheck className="w-4 h-4" /> Following</> : <><UserPlus className="w-4 h-4" /> Connect</>}
            </button>
          </div>
          
          <h1 className="text-2xl md:text-3xl font-black mb-1 text-gray-900 dark:text-white">{profile.name}</h1>
          <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 font-bold mb-4">
            Roll No: {profile.rollNo} • {profile.course || "B.Tech"} {profile.branch || "CSE"}
          </p>
          
          <div className="flex gap-6 text-xs border-t border-gray-100 dark:border-white/5 pt-4">
            <div className="bg-gray-50 dark:bg-white/5 px-4 py-2 rounded-xl border border-gray-200/60 dark:border-white/5">
              <span className="font-black text-sm text-gray-900 dark:text-white mr-1.5">{profile.followers?.length || 0}</span> 
              <span className="text-gray-500 font-bold uppercase tracking-wider text-[10px]">Followers</span>
            </div>
            <div className="bg-gray-50 dark:bg-white/5 px-4 py-2 rounded-xl border border-gray-200/60 dark:border-white/5">
              <span className="font-black text-sm text-gray-900 dark:text-white mr-1.5">{profile.following?.length || 0}</span> 
              <span className="text-gray-500 font-bold uppercase tracking-wider text-[10px]">Following</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-6">
          {/* Tech Stack */}
          <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-3xl p-6 shadow-sm">
            <h3 className="text-xs font-black mb-4 flex items-center gap-2 text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              <Code className="w-4 h-4" /> Technical Stack
            </h3>
            <div className="flex flex-wrap gap-2">
              {profile.techStack?.length > 0 ? (
                profile.techStack.map((tech, i) => (
                  <span key={i} className="px-3 py-1.5 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-xs font-extrabold text-gray-800 dark:text-gray-200">
                    {tech}
                  </span>
                ))
              ) : (
                <span className="text-gray-400 italic text-xs">No technical stack listed by user.</span>
              )}
            </div>
          </div>

          {/* Projects */}
          <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-3xl p-6 shadow-sm">
            <h3 className="text-xs font-black mb-4 flex items-center gap-2 text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">
              <FolderGit2 className="w-4 h-4" /> Project Portfolio
            </h3>
            <div className="space-y-3">
              {profile.projects?.length > 0 ? (
                profile.projects.map((proj, i) => (
                  <div key={i} className="bg-gray-50 dark:bg-white/5 border border-gray-200/80 dark:border-white/10 p-4 rounded-2xl">
                    <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">{proj.title}</h4>
                    <p className="text-xs text-gray-600 dark:text-gray-300 my-1.5 leading-relaxed">{proj.description}</p>
                    {proj.link && (
                      <a 
                        href={proj.link} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-[11px] uppercase font-black text-indigo-600 dark:text-indigo-400 hover:underline break-all inline-block mt-1"
                      >
                        View Repository →
                      </a>
                    )}
                  </div>
                ))
              ) : (
                <span className="text-gray-400 italic text-xs">No project showcases listed.</span>
              )}
            </div>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-3xl p-6 shadow-sm h-fit">
          <h3 className="text-xs font-black mb-5 flex items-center gap-2 uppercase tracking-wider text-gray-900 dark:text-gray-100">
            <Sparkles className="w-4 h-4 text-amber-500" /> Published Activity
          </h3>
          
          <div className="space-y-4">
            {posts?.length > 0 ? (
              posts.map(post => (
                <div key={post._id} className="p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 px-2 py-0.5 rounded-full">
                      {post.type}
                    </span>
                    <span className="text-[11px] font-semibold text-gray-400">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="font-extrabold text-sm leading-tight mb-1 text-gray-900 dark:text-white">{post.title}</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed">{post.content}</p>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-xs font-semibold text-gray-400 italic border border-dashed border-gray-200 dark:border-white/10 rounded-2xl">
                No recent activity recorded for this student.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PublicProfile;