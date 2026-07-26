import { useEffect, useState } from 'react';
import { Briefcase, Send, Loader2 } from 'lucide-react';
import axios from 'axios';
import JobCard from '../components/JobCard';
import Loader from '../components/Loader';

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
      await axios.post(`${import.meta.env.VITE_API_URL}/api/hub/jobs`, { title, company, description, applyLink, roleType }, { headers: { Authorization: `Bearer ${token}` } });
      setTitle(''); setCompany(''); setDescription(''); setApplyLink(''); fetchJobs();
    } catch { alert("Error posting opportunity"); } 
    finally { setIsPosting(false); }
  };

  if (!user) return null;

  return (
    <div className="w-full space-y-6">
      <div className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-700 rounded-3xl p-6 md:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10">
          <h1 className="text-2xl md:text-3xl font-black mb-2 flex items-center gap-3">
            <Briefcase className="w-8 h-8" /> Placements Cell
          </h1>
          <p className="text-green-100 max-w-lg text-xs md:text-sm font-medium leading-relaxed">
            Discover verified internships, full-time engineering roles, and competitive hackathons curated by campus peers and administration.
          </p>
        </div>
      </div>

      <form onSubmit={handlePostJob} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-4 md:p-5 shadow-sm space-y-3">
        <h3 className="font-extrabold text-sm flex items-center gap-2 text-gray-900 dark:text-gray-100 uppercase tracking-wider">
          <Send className="w-4 h-4 text-emerald-500" /> Share Career Opportunity
        </h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <select value={roleType} onChange={(e) => setRoleType(e.target.value)} className="w-full sm:w-1/3 bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-2.5 text-xs outline-none font-bold dark:text-white border border-gray-200 dark:border-white/10">
            <option value="Internship">Internship</option>
            <option value="Full-Time">Full-Time</option>
            <option value="Hackathon">Hackathon</option>
          </select>
          <input type="text" placeholder="Role Title (e.g. SDE Intern)" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full sm:w-2/3 bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-2.5 text-xs outline-none font-bold dark:text-white border border-gray-200 dark:border-white/10" required />
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input type="text" placeholder="Company Name" value={company} onChange={(e) => setCompany(e.target.value)} className="w-full sm:w-1/2 bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-2.5 text-xs outline-none font-bold dark:text-white border border-gray-200 dark:border-white/10" required />
          <input type="url" placeholder="Application URL (https://...)" value={applyLink} onChange={(e) => setApplyLink(e.target.value)} className="w-full sm:w-1/2 bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-2.5 text-xs outline-none font-bold text-indigo-600 dark:text-indigo-400 border border-gray-200 dark:border-white/10" required />
        </div>
        <textarea placeholder="Brief specifications regarding eligibility, stipend, or referral instructions..." value={description} onChange={(e) => setDescription(e.target.value)} rows="2" className="w-full bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-2.5 text-xs outline-none resize-none font-medium text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-white/10" required />
        <div className="flex justify-end pt-2">
          <button type="submit" disabled={isPosting} className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm">
            {isPosting ? <><Loader2 className="w-4 h-4 animate-spin"/> Posting...</> : 'Publish Opportunity'}
          </button>
        </div>
      </form>

      {isLoading ? (
        <Loader text="Loading placement opportunities..." />
      ) : (
        <div className="space-y-4">
          {jobs.length > 0 ? (
            jobs.map(job => <JobCard key={job._id} job={job} />)
          ) : (
            <div className="text-center py-12 text-xs font-bold text-gray-400 uppercase tracking-wider bg-white dark:bg-[#111] rounded-2xl border border-gray-200 dark:border-white/10">
              No placement opportunities listed at this time.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Placements;