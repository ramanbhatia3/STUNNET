import { useEffect, useState } from 'react';
import { Briefcase, Building, ExternalLink, Send, ShieldCheck, Loader2 } from 'lucide-react';
import axios from 'axios';

function Placements() {
  const [jobs, setJobs] = useState([]);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPosting, setIsPosting] = useState(false);

  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [applyLink, setApplyLink] = useState('');
  const [roleType, setRoleType] = useState('Internship');

  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) setUser(JSON.parse(userInfo));
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const token = localStorage.getItem('token');
      // FIXED SYNTAX HERE
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/hub/jobs`, { headers: { Authorization: `Bearer ${token}` } });
      setJobs(data);
    } catch (error) { console.error("Error fetching jobs:", error); } 
    finally { setIsLoading(false); }
  };

  const handlePostJob = async (e) => {
    e.preventDefault();
    setIsPosting(true);
    try {
      const token = localStorage.getItem('token');
      // FIXED SYNTAX HERE
      await axios.post(`${import.meta.env.VITE_API_URL}/api/hub/jobs`, { title, company, description, applyLink, roleType }, { headers: { Authorization: `Bearer ${token}` } });
      setTitle(''); setCompany(''); setDescription(''); setApplyLink(''); fetchJobs();
    } catch (error) { alert("Error posting opportunity"); } 
    finally { setIsPosting(false); }
  };

  if (!user) return null;

  return (
    <div className="w-full space-y-6">
      <div className="bg-gradient-to-r from-green-600 to-emerald-500 rounded-3xl p-6 md:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <h1 className="text-2xl md:text-3xl font-black mb-2 flex items-center gap-3"><Briefcase className="w-8 h-8" /> Placements Cell</h1>
          <p className="text-green-100 max-w-lg text-sm md:text-base">Discover internships, full-time roles, and hackathons posted by peers and the admin.</p>
        </div>
      </div>

      <form onSubmit={handlePostJob} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-4 md:p-5 shadow-sm space-y-3">
        <h3 className="font-bold flex items-center gap-2 text-gray-800 dark:text-gray-200"><Send className="w-4 h-4 text-green-500" /> Share an Opportunity</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <select value={roleType} onChange={(e) => setRoleType(e.target.value)} className="w-full sm:w-1/3 bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-2.5 text-sm outline-none font-bold dark:text-white">
            <option value="Internship">Internship</option> <option value="Full-Time">Full-Time</option> <option value="Hackathon">Hackathon</option>
          </select>
          <input type="text" placeholder="Role Title (e.g. SDE Intern)" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full sm:w-2/3 bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-2.5 text-sm outline-none dark:text-white" required />
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input type="text" placeholder="Company Name" value={company} onChange={(e) => setCompany(e.target.value)} className="w-full sm:w-1/2 bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-2.5 text-sm outline-none dark:text-white" required />
          <input type="url" placeholder="Link (https://...)" value={applyLink} onChange={(e) => setApplyLink(e.target.value)} className="w-full sm:w-1/2 bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-2.5 text-sm outline-none dark:text-blue-400" required />
        </div>
        <textarea placeholder="Brief details about the role..." value={description} onChange={(e) => setDescription(e.target.value)} rows="2" className="w-full bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-2.5 text-sm outline-none resize-none dark:text-white" required />
        <div className="flex justify-end pt-2">
          <button type="submit" disabled={isPosting} className="w-full sm:w-auto px-6 py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2">
            {isPosting ? <><Loader2 className="w-4 h-4 animate-spin"/> Posting...</> : 'Post Opportunity'}
          </button>
        </div>
      </form>

      {isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-green-500" /></div>
      ) : (
        <div className="space-y-4">
          {jobs.map(job => (
            <div key={job._id} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-5 shadow-sm hover:shadow-md">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">{job.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 font-medium mt-0.5"><Building className="w-4 h-4" /> {job.company}</div>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded uppercase tracking-wide ${job.roleType === 'Internship' ? 'bg-blue-50 text-blue-600' : job.roleType === 'Hackathon' ? 'bg-purple-50 text-purple-600' : 'bg-green-50 text-green-600'}`}>
                  {job.roleType}
                </span>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 mt-3 whitespace-pre-wrap">{job.description}</p>
              <div className="flex items-center justify-between border-t border-gray-100 dark:border-white/5 pt-4 mt-4">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <img src={job.postedBy.profilePicture} alt="poster" className="w-6 h-6 rounded-full object-cover shrink-0" />
                  <span className="truncate max-w-[120px] md:max-w-none">Posted by <span className="font-bold">{job.postedBy.name}</span></span>
                  {job.isVerified && <ShieldCheck className="w-4 h-4 text-green-500" title="Verified by Admin" />}
                </div>
                <a href={job.applyLink} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 px-3 md:px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-black text-xs font-bold rounded-lg hover:scale-105 transition-transform whitespace-nowrap">
                  Apply Now <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Placements;