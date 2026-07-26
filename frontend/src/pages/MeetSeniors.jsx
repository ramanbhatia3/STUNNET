import { useEffect, useState } from 'react';
import { Search, GraduationCap } from 'lucide-react';
import axios from 'axios';
import StudentCard from '../components/StudentCard';
import Loader from '../components/Loader';

function MeetSeniors() {
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { fetchStudents(); }, []);

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/users`, { headers: { Authorization: `Bearer ${token}` } });
      setStudents(data);
    } catch (error) { console.error("Error:", error); } 
    finally { setIsLoading(false); }
  };

  const filteredGrid = students.filter(student => 
    student.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    student.techStack?.some(tech => tech.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="w-full space-y-6">
      <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-700 rounded-3xl p-6 md:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10">
          <h1 className="text-2xl md:text-3xl font-black mb-2 flex items-center gap-3">
            <GraduationCap className="w-8 h-8" /> Campus Network
          </h1>
          <p className="text-indigo-100 max-w-lg mb-6 text-xs md:text-sm font-medium leading-relaxed">
            Connect with batchmates, find academic project collaborators, and explore the engineering stacks of your seniors.
          </p>
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search by student name or technical skill..." 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)} 
              className="w-full bg-white/10 border border-white/20 text-white placeholder-indigo-200 rounded-2xl pl-11 pr-4 py-3 outline-none focus:bg-white/20 transition-all backdrop-blur-md text-xs font-bold" 
            />
          </div>
        </div>
      </div>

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