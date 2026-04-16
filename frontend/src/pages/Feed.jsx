import { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, Hexagon, Home, Megaphone, Search, PenSquare, Image as ImageIcon, Send, Clock, Heart, MessageCircle, User as UserIcon } from 'lucide-react';
import axios from 'axios';

function Feed() {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState('blog');
  const [itemStatus, setItemStatus] = useState('lost');
  const [images, setImages] = useState([]);
  const [isPosting, setIsPosting] = useState(false);
  const fileInputRef = useRef(null);

  const [openComments, setOpenComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});

  const navigate = useNavigate();

  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      setUser(JSON.parse(userInfo));
      fetchPosts();
    } else {
      navigate('/login');
    }
  }, [navigate]);

  const fetchPosts = async () => {
    try {
      const token = localStorage.getItem('token');
      const url = activeTab === 'all' 
        ? 'http://localhost:5000/api/posts' 
        : `http://localhost:5000/api/posts?type=${activeTab}`;

      const { data } = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
      setPosts(data);
    } catch (error) {
      console.error("Error fetching posts:", error);
    }
  };

  // When activeTab changes, fetch new posts AND intelligently update the Create Post Box
  useEffect(() => { 
    if (user) fetchPosts(); 
    if (activeTab !== 'all') {
      setPostType(activeTab);
    } else {
      setPostType('blog'); // Default when looking at "All Activity"
    }
  }, [activeTab, user]);

  const handleCreatePost = async () => {
    if (!title.trim() || !content.trim()) return alert("Title and Content required.");
    setIsPosting(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('title', title);
      formData.append('content', content);
      formData.append('type', postType);
      if (postType === 'lost-found') formData.append('itemStatus', itemStatus);
      Array.from(images).forEach(file => formData.append('images', file));

      await axios.post('http://localhost:5000/api/posts', formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
      });
      setTitle(''); setContent(''); setImages([]); fetchPosts();
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
    } finally {
      setIsPosting(false);
    }
  };

  const toggleLike = async (postId) => {
    try {
      const token = localStorage.getItem('token');
      setPosts(posts.map(post => {
        if (post._id === postId) {
          const hasLiked = post.likes.includes(user._id);
          const newLikes = hasLiked ? post.likes.filter(id => id !== user._id) : [...post.likes, user._id];
          return { ...post, likes: newLikes };
        }
        return post;
      }));
      await axios.put(`http://localhost:5000/api/posts/${postId}/like`, {}, { headers: { Authorization: `Bearer ${token}` } });
    } catch (error) { fetchPosts(); }
  };

  const handleComment = async (postId) => {
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;
    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/posts/${postId}/comment`, { text }, { headers: { Authorization: `Bearer ${token}` } });
      setCommentInputs({ ...commentInputs, [postId]: '' });
      fetchPosts(); 
    } catch (error) { console.error(error); }
  };

  const handleLogout = () => {
    localStorage.removeItem('token'); localStorage.removeItem('userInfo'); navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#050505] text-gray-900 dark:text-gray-100 font-sans">
      
      {/* Top Navbar */}
      <nav className="fixed top-0 w-full backdrop-blur-xl bg-white/90 dark:bg-black/90 border-b border-gray-200 dark:border-white/10 z-50 h-16 flex items-center">
        <div className="max-w-7xl w-full mx-auto px-4 md:px-6 flex justify-between items-center">
          <div className="flex items-center gap-2 text-xl font-black tracking-tight text-indigo-600 dark:text-indigo-400">
            <Hexagon className="w-6 h-6 fill-indigo-600/20" /> STUNNET.
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 hidden sm:block">
              {user.name}
            </span>
            <button onClick={handleLogout} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-gray-500 hover:text-red-500 transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 pt-24 pb-12 flex flex-col md:flex-row gap-6 items-start">
        
        {/* Left Sidebar */}
        <aside className="w-full md:w-64 shrink-0 md:sticky md:top-24 space-y-1">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-3">Feeds</div>
          <button onClick={() => setActiveTab('all')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'all' ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-600 dark:text-gray-400'}`}>
            <Home className="w-4 h-4" /> All Campus Activity
          </button>
          <button onClick={() => setActiveTab('announcement')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'announcement' ? 'bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400' : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-600 dark:text-gray-400'}`}>
            <Megaphone className="w-4 h-4" /> Announcements
          </button>
          <button onClick={() => setActiveTab('blog')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'blog' ? 'bg-cyan-50 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400' : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-600 dark:text-gray-400'}`}>
            <PenSquare className="w-4 h-4" /> Student Blogs
          </button>
          <button onClick={() => setActiveTab('lost-found')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'lost-found' ? 'bg-pink-50 dark:bg-pink-500/10 text-pink-600 dark:text-pink-400' : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-600 dark:text-gray-400'}`}>
            <Search className="w-4 h-4" /> Lost & Found
          </button>

          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 mt-6 px-3">Personal</div>
          <Link to="/profile" className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-100 dark:hover:bg-white/5 text-gray-600 dark:text-gray-400 transition-all">
            <UserIcon className="w-4 h-4" /> My Profile
          </Link>
        </aside>

        {/* Center Feed Column */}
        <div className="flex-1 w-full max-w-2xl space-y-4">
          
          {/* Create Post UI */}
          {user.role === 'admin' || activeTab !== 'announcement' ? (
            <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-4 shadow-sm">
              
              {/* Intelligent Dynamic Dropdowns */}
              {(activeTab === 'all' || postType === 'lost-found') && (
                <div className="flex gap-3 items-center mb-3">
                  {activeTab === 'all' && (
                    <select value={postType} onChange={(e) => setPostType(e.target.value)} className="bg-gray-50 dark:bg-white/5 text-xs font-bold px-3 py-1.5 rounded-md outline-none text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-white/10">
                      <option value="blog">Student Blog</option>
                      <option value="lost-found">Lost & Found</option>
                      {user.role === 'admin' && <option value="announcement">Announcement</option>}
                    </select>
                  )}
                  {postType === 'lost-found' && (
                    <select value={itemStatus} onChange={(e) => setItemStatus(e.target.value)} className="bg-pink-50 text-pink-600 text-xs font-bold px-3 py-1.5 rounded-md outline-none border border-pink-100">
                      <option value="lost">Lost Item</option>
                      <option value="found">Found Item</option>
                    </select>
                  )}
                </div>
              )}
              
              <input type="text" placeholder={postType === 'lost-found' ? "What did you lose or find?" : "Post Title..."} value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-transparent border-none text-base font-bold mb-1 outline-none placeholder-gray-400" />
              <textarea placeholder={postType === 'lost-found' ? "Describe the item and where you last saw it..." : "Write something..."} value={content} onChange={(e) => setContent(e.target.value)} rows="2" className="w-full bg-transparent border-none text-sm outline-none placeholder-gray-500 resize-none" />
              
              {images.length > 0 && (
                <div className="flex gap-2 my-2 overflow-x-auto">
                  {Array.from(images).map((file, i) => (
                    <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-200"><img src={URL.createObjectURL(file)} alt="preview" className="object-cover w-full h-full" /></div>
                  ))}
                </div>
              )}

              <div className="mt-2 pt-3 border-t border-gray-100 dark:border-white/5 flex justify-between items-center">
                <input type="file" multiple accept="image/*" ref={fileInputRef} onChange={(e) => setImages(e.target.files)} className="hidden" />
                <button onClick={() => fileInputRef.current.click()} className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-indigo-500">
                  <ImageIcon className="w-4 h-4" /> Attach Image
                </button>
                <button onClick={handleCreatePost} disabled={isPosting} className="px-5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md font-bold text-xs transition-colors">
                  {isPosting ? 'Posting...' : 'Post'}
                </button>
              </div>
            </div>
          ) : (
             <div className="bg-purple-50 dark:bg-purple-500/10 border border-purple-100 dark:border-purple-500/20 text-purple-600 dark:text-purple-400 p-4 rounded-2xl text-sm font-semibold flex items-center gap-2">
               <Megaphone className="w-4 h-4"/> Only Admins can post Announcements.
             </div>
          )}

          {/* Posts Feed */}
          <div className="space-y-4">
            {posts.length === 0 ? (
              <div className="text-center py-8 text-sm text-gray-500 bg-white dark:bg-[#111] rounded-2xl border border-gray-200 dark:border-white/10">No posts here yet.</div>
            ) : (
              posts.map((post) => {
                const isLiked = post.likes.includes(user._id);
                const isCommentsOpen = openComments[post._id];

                return (
                  <div key={post._id} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-4 shadow-sm">
                    
                    {/* Header */}
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex gap-2.5 items-center">
                        <img src={post.author.profilePicture || "https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-gray-avatar-icon-blank-profile-silhouette-vector-illustration_561158-3485.jpg"} alt="avatar" className="w-10 h-10 rounded-full border border-gray-100 object-cover" />
                        <div>
                          <h4 className="font-bold text-sm leading-tight flex items-center gap-1.5">
                            {post.author.name}
                            {post.type === 'announcement' && <span className="bg-purple-100 text-purple-600 text-[10px] px-1.5 py-0.5 rounded text-xs uppercase">Admin</span>}
                          </h4>
                          <span className="text-xs text-gray-500 dark:text-gray-400">{new Date(post.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wide ${post.type === 'lost-found' ? (post.itemStatus === 'lost' ? 'bg-red-50 text-red-600 border border-red-100 dark:bg-red-500/10 dark:border-red-500/20' : 'bg-green-50 text-green-600 border border-green-100 dark:bg-green-500/10 dark:border-green-500/20') : post.type === 'announcement' ? 'bg-purple-50 text-purple-600 border border-purple-100 dark:bg-purple-500/10 dark:border-purple-500/20' : 'bg-indigo-50 text-indigo-600 border border-indigo-100 dark:bg-indigo-500/10 dark:border-indigo-500/20'}`}>
                        {post.type === 'lost-found' ? post.itemStatus : post.type}
                      </span>
                    </div>

                    {/* Content */}
                    <h3 className="text-base font-bold mb-1.5">{post.title}</h3>
                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-3 whitespace-pre-wrap leading-relaxed">{post.content}</p>

                    {post.images?.length > 0 && (
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        {post.images.map((imgUrl, i) => (
                          <img key={i} src={`http://localhost:5000${imgUrl}`} alt="upload" className="rounded-xl object-cover w-full h-48 border border-gray-100 dark:border-white/5" />
                        ))}
                      </div>
                    )}

                    {/* Interaction Bar */}
                    <div className="flex items-center gap-6 border-t border-gray-100 dark:border-white/5 pt-3 mt-2">
                      <button onClick={() => toggleLike(post._id)} className={`flex items-center gap-1.5 text-xs font-bold ${isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}>
                        <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} /> {post.likes.length}
                      </button>
                      <button onClick={() => setOpenComments(prev => ({ ...prev, [post._id]: !prev[post._id] }))} className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-indigo-500">
                        <MessageCircle className="w-4 h-4" /> {post.comments.length}
                      </button>
                    </div>

                    {/* Comments */}
                    {isCommentsOpen && (
                      <div className="mt-3 pt-3 border-t border-gray-50 dark:border-white/5 space-y-3">
                        {post.comments.map(comment => (
                          <div key={comment._id} className="flex gap-2.5">
                            <img src={comment.user?.profilePicture || "https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-gray-avatar-icon-blank-profile-silhouette-vector-illustration_561158-3485.jpg"} alt="avatar" className="w-7 h-7 rounded-full object-cover" />
                            <div className="bg-gray-50 dark:bg-white/5 px-3 py-2 rounded-2xl rounded-tl-none">
                              <span className="font-bold text-xs block mb-0.5">{comment.user?.name || "Student"}</span>
                              <span className="text-xs text-gray-700 dark:text-gray-300">{comment.text}</span>
                            </div>
                          </div>
                        ))}
                        <div className="flex gap-2 items-center pt-1">
                          <input type="text" placeholder="Reply..." value={commentInputs[post._id] || ''} onChange={(e) => setCommentInputs(prev => ({ ...prev, [post._id]: e.target.value }))} onKeyDown={(e) => e.key === 'Enter' && handleComment(post._id)} className="flex-grow bg-gray-100 dark:bg-white/5 border-transparent px-3 py-2 rounded-xl text-xs outline-none focus:border-indigo-500 dark:text-white" />
                          <button onClick={() => handleComment(post._id)} className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg">
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Feed;