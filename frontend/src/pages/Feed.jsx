import { useEffect, useState, useRef } from 'react';
import { Image as ImageIcon, Send, Heart, MessageCircle, Megaphone, Loader2 } from 'lucide-react';
import axios from 'axios';

function Feed() {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [isLoading, setIsLoading] = useState(true); 
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState('blog');
  const [itemStatus, setItemStatus] = useState('lost');
  const [images, setImages] = useState([]);
  const [isPosting, setIsPosting] = useState(false); 
  const fileInputRef = useRef(null);

  const [openComments, setOpenComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});

  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) setUser(JSON.parse(userInfo));
  }, []);

  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      // FIXED SYNTAX HERE
      const url = activeTab === 'all' 
        ? `${import.meta.env.VITE_API_URL}/api/posts` 
        : `${import.meta.env.VITE_API_URL}/api/posts?type=${activeTab}`;
      const { data } = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
      setPosts(data);
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { 
    if (user) fetchPosts(); 
    if (activeTab !== 'all') setPostType(activeTab);
    else setPostType('blog');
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

      // FIXED SYNTAX HERE
      await axios.post(`${import.meta.env.VITE_API_URL}/api/posts`, formData, {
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
      // FIXED SYNTAX HERE
      await axios.put(`${import.meta.env.VITE_API_URL}/api/posts/${postId}/like`, {}, { headers: { Authorization: `Bearer ${token}` } });
    } catch (error) { fetchPosts(); }
  };

  const handleComment = async (postId) => {
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;
    try {
      const token = localStorage.getItem('token');
      // FIXED SYNTAX HERE
      await axios.post(`${import.meta.env.VITE_API_URL}/api/posts/${postId}/comment`, { text }, { headers: { Authorization: `Bearer ${token}` } });
      setCommentInputs({ ...commentInputs, [postId]: '' });
      fetchPosts(); 
    } catch (error) { console.error(error); }
  };

  if (!user) return null;

  return (
    <div className="w-full space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
        <button onClick={() => setActiveTab('all')} className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${activeTab === 'all' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5'}`}>All Activity</button>
        <button onClick={() => setActiveTab('announcement')} className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${activeTab === 'announcement' ? 'bg-purple-600 text-white' : 'bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5'}`}>Announcements</button>
        <button onClick={() => setActiveTab('blog')} className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${activeTab === 'blog' ? 'bg-cyan-600 text-white' : 'bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5'}`}>Student Blogs</button>
        <button onClick={() => setActiveTab('lost-found')} className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${activeTab === 'lost-found' ? 'bg-pink-600 text-white' : 'bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5'}`}>Lost & Found</button>
      </div>

      {user.role === 'admin' || activeTab !== 'announcement' ? (
        <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-4 shadow-sm">
          {(activeTab === 'all' || postType === 'lost-found') && (
            <div className="flex flex-wrap gap-3 items-center mb-3">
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
                <div key={i} className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden border border-gray-200"><img src={URL.createObjectURL(file)} alt="preview" className="object-cover w-full h-full" /></div>
              ))}
            </div>
          )}

          <div className="mt-2 pt-3 border-t border-gray-100 dark:border-white/5 flex flex-wrap justify-between items-center gap-2">
            <input type="file" multiple accept="image/*" ref={fileInputRef} onChange={(e) => setImages(e.target.files)} className="hidden" />
            <button onClick={() => fileInputRef.current.click()} className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-indigo-500">
              <ImageIcon className="w-4 h-4" /> Attach Image
            </button>
            <button onClick={handleCreatePost} disabled={isPosting} className="px-5 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-md font-bold text-xs transition-colors flex items-center gap-2">
              {isPosting ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Posting...</> : 'Post'}
            </button>
          </div>
        </div>
      ) : (
         <div className="bg-purple-50 dark:bg-purple-500/10 border border-purple-100 dark:border-purple-500/20 text-purple-600 dark:text-purple-400 p-4 rounded-2xl text-sm font-semibold flex items-center gap-2">
           <Megaphone className="w-4 h-4"/> Only Admins can post Announcements.
         </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>
      ) : (
        <div className="space-y-4">
          {posts.length === 0 ? (
            <div className="text-center py-8 text-sm text-gray-500 bg-white dark:bg-[#111] rounded-2xl border border-gray-200 dark:border-white/10">No posts here yet.</div>
          ) : (
            posts.map((post) => {
              const isLiked = post.likes.includes(user._id);
              const isCommentsOpen = openComments[post._id];

              return (
                <div key={post._id} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-4 md:p-5 shadow-sm">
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
                    <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wide ${post.type === 'lost-found' ? (post.itemStatus === 'lost' ? 'bg-red-50 text-red-600 dark:bg-red-500/10' : 'bg-green-50 text-green-600 dark:bg-green-500/10') : post.type === 'announcement' ? 'bg-purple-50 text-purple-600 dark:bg-purple-500/10' : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10'}`}>
                      {post.type === 'lost-found' ? post.itemStatus : post.type}
                    </span>
                  </div>

                  <h3 className="text-base font-bold mb-1.5">{post.title}</h3>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-3 whitespace-pre-wrap leading-relaxed">{post.content}</p>

                  {post.images?.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      {post.images.map((imgUrl, i) => (
                        // FIXED SYNTAX HERE
                        <img key={i} src={imgUrl.startsWith('http') ? imgUrl : `${import.meta.env.VITE_API_URL}${imgUrl}`} alt="upload" className="rounded-xl object-cover w-full h-48 border border-gray-100 dark:border-white/5" />
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-6 border-t border-gray-100 dark:border-white/5 pt-3 mt-2">
                    <button onClick={() => toggleLike(post._id)} className={`flex items-center gap-1.5 text-xs font-bold ${isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}>
                      <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} /> {post.likes.length}
                    </button>
                    <button onClick={() => setOpenComments(prev => ({ ...prev, [post._id]: !prev[post._id] }))} className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-indigo-500">
                      <MessageCircle className="w-4 h-4" /> {post.comments.length}
                    </button>
                  </div>

                  {isCommentsOpen && (
                    <div className="mt-3 pt-3 border-t border-gray-50 dark:border-white/5 space-y-3">
                      {post.comments.map(comment => (
                        <div key={comment._id} className="flex gap-2.5">
                          <img src={comment.user?.profilePicture || "https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-gray-avatar-icon-blank-profile-silhouette-vector-illustration_561158-3485.jpg"} alt="avatar" className="w-7 h-7 rounded-full object-cover shrink-0" />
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
      )}
    </div>
  );
}

export default Feed;