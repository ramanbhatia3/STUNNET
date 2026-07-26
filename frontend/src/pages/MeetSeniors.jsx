import { useEffect, useState } from 'react';
import { Search, GraduationCap } from 'lucide-react';
import axios from 'axios';
import StudentCard from '../components/StudentCard';
import Loader from '../components/Loader';

function MeetSeniors() {
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { 
    fetchStudents(); 
  }, []);

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/users`, { headers: { Authorization: `Bearer ${token}` } });
      setStudents(data);
    } catch (error) { 
      console.error("Error:", error); 
    } finally { 
      setIsLoading(false); 
    }
  };

  const filteredGrid = students.filter(student => 
    student.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    student.techStack?.some(tech => tech.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="w-full space-y-6">
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-200/60 dark:border-white/10 pb-5">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2.5 mb-1">
            <GraduationCap className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" /> 
            <span>Campus Network</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium max-w-xl leading-relaxed">
            Connect with batchmates, find academic project collaborators, and explore the engineering stacks of your seniors.
          </p>
        </div>
        
        {/* Search Bar */}
        <div className="relative w-full md:w-72 shrink-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search name or tech stack..." 
            value={searchQuery} 
            onChange={(e) => setSearchQuery(e.target.value)} 
            className="w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-indigo-500 dark:focus:border-indigo-500 transition-all text-xs font-bold shadow-sm" 
          />
        </div>
      </div>

      {/* Directory Grid */}
      {isLoading ? (
        <Loader text="Loading directory profiles..." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredGrid.length > 0 ? (
            filteredGrid.map(student => (
              <StudentCard key={student._id} student={student} />
            ))
          ) : (
            <div className="col-span-1 md:col-span-2 text-center py-12 text-xs font-bold text-gray-400 uppercase tracking-wider bg-white dark:bg-[#111] rounded-2xl border border-gray-200 dark:border-white/10">
              No student profiles match your search parameter.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default MeetSeniors;