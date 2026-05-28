import { useEffect, useState, useRef } from 'react';
import { BookOpen, Upload, ThumbsUp, FileText, Download, CheckCircle2, Loader2 } from 'lucide-react';
import axios from 'axios';

function Vault() {
  const [resources, setResources] = useState([]);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [semester, setSemester] = useState('1');
  const [branch, setBranch] = useState('CSE');
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) setUser(JSON.parse(userInfo));
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      const token = localStorage.getItem('token');
      // FIXED SYNTAX HERE
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/hub/resources`, { headers: { Authorization: `Bearer ${token}` } });
      setResources(data);
    } catch (error) { console.error("Error", error); } 
    finally { setIsLoading(false); }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!title || !subject || !file) return alert("Title, Subject, and File are required!");
    setIsUploading(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('title', title); formData.append('subject', subject);
      formData.append('semester', semester); formData.append('branch', branch);
      formData.append('file', file);
      // FIXED SYNTAX HERE
      await axios.post(`${import.meta.env.VITE_API_URL}/api/hub/resources`, formData, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } });
      setTitle(''); setSubject(''); setFile(null); fetchResources(); 
    } catch (error) { alert("Error uploading file."); } 
    finally { setIsUploading(false); }
  };

  const handleUpvote = async (id) => {
    try {
      const token = localStorage.getItem('token');
      setResources(resources.map(res => {
        if (res._id === id) {
          const hasUpvoted = res.upvotes.includes(user._id);
          const newUpvotes = hasUpvoted ? res.upvotes.filter(uId => uId !== user._id) : [...res.upvotes, user._id];
          return { ...res, upvotes: newUpvotes };
        }
        return res;
      }));
      // FIXED SYNTAX HERE
      await axios.put(`${import.meta.env.VITE_API_URL}/api/hub/resources/${id}/upvote`, {}, { headers: { Authorization: `Bearer ${token}` } });
    } catch (error) { fetchResources(); }
  };

  if (!user) return null;

  return (
    <div className="w-full space-y-6">
      <div className="bg-gradient-to-r from-cyan-600 to-blue-600 rounded-3xl p-6 md:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <h1 className="text-2xl md:text-3xl font-black mb-2 flex items-center gap-3"><BookOpen className="w-8 h-8" /> Resource Vault</h1>
          <p className="text-blue-100 max-w-lg text-sm md:text-base">Access and share notes, previous year papers, and assignments with your batchmates.</p>
        </div>
      </div>

      <form onSubmit={handleUpload} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-4 md:p-5 shadow-sm space-y-4">
        <h3 className="font-bold flex items-center gap-2 text-gray-800 dark:text-gray-200"><Upload className="w-4 h-4 text-cyan-500" /> Contribute a Resource</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <input type="text" placeholder="Title (e.g. OOPS Unit 1)" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-cyan-500 dark:text-white" required />
          <input type="text" placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-cyan-500 dark:text-white" required />
          <select value={semester} onChange={(e) => setSemester(e.target.value)} className="w-full bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-2.5 text-sm outline-none font-semibold dark:text-white">
            {[1,2,3,4,5,6,7,8].map(sem => <option key={sem} value={sem}>Semester {sem}</option>)}
          </select>
          <select value={branch} onChange={(e) => setBranch(e.target.value)} className="w-full bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-2.5 text-sm outline-none font-semibold dark:text-white">
            <option value="CSE">CSE</option> <option value="ECE">ECE</option> <option value="ME">Mechanical</option> <option value="CE">Civil</option>
          </select>
        </div>
        <div className="flex flex-col md:flex-row md:items-center justify-between border-t border-gray-100 dark:border-white/5 pt-4 mt-2 gap-3">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <input type="file" ref={fileInputRef} onChange={(e) => setFile(e.target.files[0])} accept=".pdf,.doc,.docx,.jpg,.png" className="hidden" />
            <button type="button" onClick={() => fileInputRef.current.click()} className="whitespace-nowrap px-4 py-2 bg-cyan-50 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-bold text-xs rounded-lg hover:bg-cyan-100 transition-colors">Choose File</button>
            {file && <span className="text-xs text-gray-500 flex items-center gap-1 overflow-hidden text-ellipsis"><CheckCircle2 className="w-4 h-4 text-green-500 shrink-0"/> {file.name}</span>}
          </div>
          <button type="submit" disabled={isUploading} className="w-full md:w-auto px-6 py-2 bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-400 text-white font-bold text-sm rounded-lg transition-colors flex items-center justify-center gap-2">
            {isUploading ? <><Loader2 className="w-4 h-4 animate-spin"/> Uploading...</> : 'Upload Resource'}
          </button>
        </div>
      </form>

      {isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-cyan-500" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {resources.map(res => {
            const hasUpvoted = res.upvotes.includes(user._id);
            return (
              <div key={res._id} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-5 shadow-sm flex flex-col h-full">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-blue-50 dark:bg-blue-500/10 rounded-xl flex items-center justify-center shrink-0"><FileText className="w-5 h-5 text-blue-500" /></div>
                    <div>
                      <h4 className="font-bold text-sm leading-tight line-clamp-1">{res.title}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{res.subject}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-1 bg-gray-100 dark:bg-white/5 rounded text-gray-600 dark:text-gray-300 whitespace-nowrap">Sem {res.semester} • {res.branch}</span>
                </div>
                <div className="flex items-center gap-2 mt-auto pt-4 border-t border-gray-100 dark:border-white/5">
                  <button onClick={() => handleUpvote(res._id)} className={`flex items-center gap-1.5 text-xs font-bold transition-colors ${hasUpvoted ? 'text-cyan-500' : 'text-gray-500 hover:text-cyan-500'}`}>
                    <ThumbsUp className={`w-4 h-4 ${hasUpvoted ? 'fill-current' : ''}`} /> {res.upvotes.length}
                  </button>
                  <a href={res.fileUrl} target="_blank" rel="noreferrer" className="ml-auto flex items-center gap-1.5 text-xs font-bold bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors"><Download className="w-3.5 h-3.5" /> Download</a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Vault;