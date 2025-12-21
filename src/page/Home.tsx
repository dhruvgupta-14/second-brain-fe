import { useEffect, useState } from "react";
import Button from "../component/Button";
import Plus from "../icons/Plus";
import Share from "../icons/Share";
import Card from "../component/Card";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Search, Menu } from "lucide-react";
import { FadeLoader } from "react-spinners";
import ShareBrain from "../component/Share";
import Sidebar from "../component/Sidebar";
import ProModal from "../component/Modal";
import FloatingChat from "../component/FloatingChat";

const Home = () => {
  const apiKey = import.meta.env.VITE_API_KEY;
  const navigate = useNavigate();
  const [contentModal, setContentModal] = useState(false);
  const [content, setContent] = useState<any>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [Loading, setLoading] = useState(true);
  const [shareOpen, setShareOpen] = useState(false);

  const fetchContent = async () => {
    try {
      const response = await axios.get(`${apiKey}/content`, {
        withCredentials: true,
      });
      setContent(response.data.data);
    } catch (e: any) {
      toast.error(e.response.data.message || "Your token is expired");
      navigate("/login");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchContent();
  }, [contentModal]);

  const SearchQuery = async () => {
    setLoading(true);
    if (query.trim() === "") {
      fetchContent();
      return;
    }
    try {
      const response = await axios.post(
        `${apiKey}/content/search`,
        {
          query: query,
        },
        {
          withCredentials: true,
        }
      );
      if (response) {
        const array = response.data.data.hits.map((item: any) => item.fields);
        setContent(array);
      }

      if (response.data.data.length === 0) {
        toast.error("No content found for the given query");
      }
    } catch (e: any) {
      toast.error(e.response.data.message || "Error fetching search results");
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <FloatingChat setContent={setContent} />
      <ProModal open={contentModal} onClose={() => setContentModal((prev) => !prev)} />
      <ShareBrain open={shareOpen} onClose={() => setShareOpen((prev) => !prev)} />
            
      <Sidebar 
        expanded={isExpanded} 
        setExpanded={setIsExpanded}
        isMobileOpen={isMobileMenuOpen}
        setIsMobileOpen={setIsMobileMenuOpen}
      />

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="w-full px-3 sm:px-4 md:px-6 py-3 md:py-4">
          <div className="flex items-center justify-between">
            {/* Mobile Menu Button & Logo Section */}
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Mobile menu button */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Menu size={20} className="text-slate-600" />
              </button>

              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
                <img
                  src="/logo.png"
                  alt="Second Brain Logo"
                  className="relative w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-2xl object-cover shadow-lg ring-1 ring-white/20"
                />
              </div>
              <div className="flex flex-col">
                <h1 className="font-bold text-lg sm:text-xl bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Second Brain
                </h1>
                <p className="text-xs text-slate-500 font-medium hidden sm:block">
                  Your personal knowledge hub
                </p>
              </div>
            </div>

            <div className="flex gap-2 md:gap-3">
              <Button
                text="Add"
                variant="primary"
                startIcon={<Plus />}
                onClick={() => setContentModal((prev) => !prev)}  
              />
              <Button
                text="Share"
                variant="secondary"
                startIcon={<Share />}
                onClick={() => setShareOpen((prev) => !prev)}
                
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${isExpanded ? 'lg:ml-64' : 'lg:ml-16'} min-h-screen pt-16 pb-16`}>
        <div className="p-3 sm:p-4 md:p-6 lg:p-8">
          {/* Search Bar */}
          <div className="w-full max-w-4xl mx-auto mb-6 md:mb-8 px-2 sm:px-4">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-400/20 to-blue-400/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
              <div className="relative flex items-center bg-white rounded-xl shadow-lg border border-slate-200/60 hover:shadow-sm transition-all duration-300 overflow-hidden">
                {/* Search icon */}
                <div className="pl-4 sm:pl-6 pr-2 py-3 sm:py-4">
                  <Search className="text-slate-400 group-hover:text-slate-600 transition-colors duration-200" size={18} />
                </div>

                {/* Input field */}
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search your brain..."
                  className="flex-1 px-2 py-3 sm:py-4 text-slate-700 placeholder-slate-400 bg-transparent border-none outline-none text-base sm:text-lg"
                  onKeyDown={(e) => e.key === 'Enter' && SearchQuery()}
                />
                
                {/* Search button */}
                <button
                  className="m-2 px-3 sm:px-6 py-2 sm:py-3 bg-purple-500 cursor-pointer text-white font-semibold rounded-lg transform hover:scale-105 transition-all duration-200 flex items-center gap-2 text-sm sm:text-base"
                  onClick={SearchQuery}
                >
                  <span className="hidden xs:inline">Search</span>
                  <Search size={16} className="xs:hidden" />
                </button>
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="w-full px-2 sm:px-4 py-4 md:py-6">
            {Loading ? (
              // Centered loading spinner
              <div className="flex justify-center items-center min-h-[300px] sm:min-h-[400px] w-full">
                <FadeLoader color="#6366f1" />
              </div>
            ) : content && content.length === 0 ? (
              // Empty state message
              <div className="flex flex-col items-center justify-center min-h-[300px] sm:min-h-[400px] text-center px-4">
                <div className="max-w-md">
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-4">
                    No Content Yet
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600 mb-6 leading-relaxed">
                    Get started by adding your first piece of content. Share links, images, videos, and more!
                  </p>
                  <button 
                    className="bg-purple-600 hover:bg-purple-700 text-white font-medium px-4 sm:px-6 py-2 sm:py-3 rounded-lg transition-colors text-sm sm:text-base" 
                    onClick={() => setContentModal((prev) => !prev)}
                  >
                    Add Content
                  </button>
                </div>
              </div>
            ) : (
              // Content grid - Responsive breakpoints
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3   gap-4 sm:gap-6 w-full">
                {content &&
                  content.map((item: any, index: number) => (
                    <div key={item._id || index} className="w-full">
                      <Card
                        contentId={item._id}
                        category={item.type || item.category}
                        title={item.title}
                        date={new Date(item.createdAt).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "Asia/Kolkata",
                        })}
                        tags={
                          Array.isArray(item.tags)
                            ? typeof item.tags[0] === "string"
                              ? item.tags
                              : item.tags.map((tag: any) => tag.title)
                            : []
                        }
                        type={item.contentType}
                        link={item.link}
                        content={item.content || item.text}
                      />
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-sm">
        <div className="text-center sm:text-right text-slate-500 py-2 px-3 sm:px-4 text-xs sm:text-sm">
          Made by <span className="font-semibold text-purple-600">Dhruv</span> with ❤️
        </div>
      </footer>
    </div>
  );
};

export default Home;