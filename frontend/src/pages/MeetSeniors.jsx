import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Code, ChevronRight, GraduationCap, Loader2 } from 'lucide-react';
import axios from 'axios';

function MeetSeniors() {
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { fetchStudents(); }, []);

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      // FIXED SYNTAX HERE
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/users`, { headers: { Authorization: `Bearer ${token}` } });
      setStudents(data);
    } catch (error) { console.error("Error:", error); } 
    finally { setIsLoading(false); }
  };

  const filteredGrid = students.filter(student => 
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    student.techStack.some(tech => tech.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="w-full space-y-6">
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-3xl p-6 md:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <h1 className="text-2xl md:text-3xl font-black mb-2 flex items-center gap-3"><GraduationCap className="w-8 h-8" /> Campus Network</h1>
          <p className="text-indigo-100 max-w-lg mb-6 text-sm md:text-base">Connect with seniors, find project collaborators, and explore the tech stacks of your batchmates.</p>
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input type="text" placeholder="Search by name or tech stack..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-white/10 border border-white/20 text-white placeholder-indigo-200 rounded-xl pl-12 pr-4 py-3 outline-none focus:bg-white/20 transition-all backdrop-blur-sm text-sm" />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-purple-500" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredGrid.length > 0 ? (
            filteredGrid.map(student => (
              <div key={student._id} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow group flex flex-col h-full">
                <div className="flex items-start gap-4 mb-4">
                  <img src={student.profilePicture} alt={student.name} className="w-14 h-14 md:w-16 md:h-16 rounded-full object-cover border border-gray-100 dark:border-white/5 shrink-0" />
                  <div>
                    <h3 className="font-black text-base md:text-lg leading-tight">{student.name}</h3>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium flex items-center gap-1"><MapPin className="w-3 h-3 shrink-0" /> {student.course} • {student.branch}</div>
                  </div>
                </div>
                <div className="flex-1 mb-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2"><Code className="w-3.5 h-3.5" /> Stack</div>
                  <div className="flex flex-wrap gap-1.5">
                    {student.techStack?.length > 0 ? (
                      student.techStack.slice(0, 4).map((tech, i) => <span key={i} className="px-2 py-1 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-md text-[10px] font-bold text-gray-600 dark:text-gray-300">{tech}</span>)
                    ) : <span className="text-xs text-gray-400 italic">No stack listed</span>}
                    {student.techStack?.length > 4 && <span className="px-2 py-1 bg-gray-50 dark:bg-white/5 rounded-md text-[10px] font-bold text-gray-500">+{student.techStack.length - 4} more</span>}
                  </div>
                </div>
                <Link to={`/hub/student/${student._id}`} className="w-full py-2.5 bg-gray-50 dark:bg-white/5 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl text-sm font-bold flex justify-center items-center gap-1 transition-colors border border-transparent hover:border-indigo-100 dark:hover:border-indigo-500/20">
                  View Profile <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            ))
          ) : <div className="col-span-1 md:col-span-2 text-center py-12 text-gray-500">No students found.</div>}
        </div>
      )}
    </div>
  );
}

export default MeetSeniors;