import { useNavigate } from 'react-router-dom';
import API from '../service/ApiService'
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { UnauthenticateUserSession } from '../app/slices/AuthSlice';
import { createFAQ, deleteFAQ, getFAQs } from '../service/FaqApi';
import type { FAQItem } from '../types/type';
import { HelpCircle, PlusCircle, Globe, Sparkles, User, LogOut, Loader2 } from 'lucide-react';
import { FAQList } from '../components/FaqList';
import { FAQForm } from '../components/FaqForm';
import DeleteModal from '../components/DeleteModel';
import { useAppSelector } from '../hooks/CustomHook';

function DashboardFAQ() {
  const navigate = useNavigate();
  const reduxDispatch = useDispatch()
  const user = useAppSelector(state => state.auth.userData)

  const [logoutLoading, setLogoutLoading] = useState(false);

  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedFaq, setSelectedFaq] = useState<{ question: string, answer: string, _id: any } | null>(null);
  const [btnLoading, setBtnLoading] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [isOpen, setIsOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [availableLanguages] = useState(['en', 'hi', 'bn', 'mr', 'de', 'ru']);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const allLanguages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
    { code: 'bn', name: 'Bengali', flag: '🇧🇩' },
    { code: 'mr', name: 'Marathi', flag: '🇮🇳' },
    { code: 'de', name: 'German', flag: '🇩🇪' },
    { code: 'ru', name: 'Russian', flag: '🇷🇺' },
  ];

  useEffect(() => {
    loadFAQs();
  }, [selectedLanguage, user]);

  const loadFAQs = async () => {
    const id = user._id && Number(user._id)
    try {
      setIsLoading(true);
      const data = await getFAQs(selectedLanguage, id);
      // Filter FAQs based on selected language
      console.log('data-', data)
      const filteredFaqs = data?.faq;
      console.log('filteredFaqs', filteredFaqs)
      setFaqs(filteredFaqs || data);
      setError(null);
    } catch (err) {
      setError('Failed to load FAQs. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (data: FAQItem) => {
    try {
      setBtnLoading(true);
      const id = user._id && Number(user._id)
      const newFAQ = await createFAQ(data, id);
      const newFaqInSelectedLanguage = {
        _id: newFAQ?.faq._id,
        answer: newFAQ?.faq.answer[selectedLanguage],
        question: newFAQ?.faq.question[selectedLanguage],
      };
      setFaqs((prev) => [...prev, newFaqInSelectedLanguage]);
      setShowForm(false);
    } catch (err) {
      setError('Failed to create FAQ. Please try again.');
    } finally {
      setBtnLoading(false);
    }
  };

  const handleEdit = (faq: { question: string, answer: string, _id: any }) => {
    console.log(faq)
    setSelectedFaq(faq);
    setShowForm(true);
  };

  const confirmDelete = async (id: string | null) => {
    if (!id) {
      alert('Id is required!');
      return;
    }
    const userID = user._id && Number(user._id)
    try {
      setDeleteLoading(true)
      await deleteFAQ(id, userID);
      setFaqs((prev) => prev.filter((prevFaq) => prevFaq._id !== id));
    } catch (err) {
      console.log(err);
    } finally {
      setDeleteLoading(false);
      setIsOpen(false);
    }
  };

  const handleLanguageChange = (language: string) => {
    setSelectedLanguage(language);
  };

  const openDeleteModel = (id: string) => {
    setIsOpen(true)
    setSelectedId(id)
  }

  const getLanguageDetails = (code: string) => {
    return allLanguages.find(lang => lang.code === code) || { code, name: code.toUpperCase(), flag: '🌐' };
  };

  const handleLogout = async () => {
    try {
      setLogoutLoading(true);
      const result = await API.post('/api/auth/logout');
      console.log(result.data);
      localStorage.removeItem("accessToken");
      reduxDispatch(UnauthenticateUserSession());
      navigate('/login');
    } catch (error) {
      console.log(error);
      alert('something went wrong!');
    } finally {
      setLogoutLoading(false);
    }

    console.log('Logout clicked');
    setShowUserDropdown(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
          <div className="text-gray-600 font-medium">Loading your FAQs...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Dashboard Header */}
      <div className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Top Bar */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <HelpCircle className="text-blue-600 drop-shadow-sm" size={32} />
                <Sparkles className="absolute -top-1 -right-1 text-yellow-500" size={14} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  FAQ Management
                  <span className="text-blue-600">.</span>
                </h1>
                <p className="text-sm text-gray-600">Manage questions in multiple languages</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={() => {
                  setSelectedFaq(null);
                  setShowForm(true);
                }}
                className="group relative px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-medium shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105"
              >
                <div className="flex items-center space-x-2">
                  <PlusCircle size={18} className="group-hover:rotate-90 transition-transform duration-200" />
                  <span>Add FAQ</span>
                </div>
              </button>

              {/* Profile Avatar with Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105"
                >
                  <User className="text-white" size={20} />
                </button>

                {/* User Dropdown Menu */}
                {showUserDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
                    <div className="py-1">
                      <button
                        onClick={handleLogout}
                        className={`w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 flex justify-center items-center space-x-2 transition-colors duration-200`}
                      >
                        {
                          logoutLoading ? <Loader2 className='animate-spin' /> : (
                            <>
                              <LogOut size={16} />
                              <span>Logout</span>
                            </>
                          )
                        }
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Dashboard Stats and Language Selection */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Stats Card */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600 mb-1">Total FAQs</p>
                  <p className="text-2xl font-bold text-blue-900">{faqs?.length || 0}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <HelpCircle className="text-blue-600" size={24} />
                </div>
              </div>
            </div>

            {/* Language Selection Card */}
            <div className="lg:col-span-2 bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 mb-2">
                  <Globe className="text-blue-600" size={20} />
                  <h3 className="font-semibold text-gray-900">Language</h3>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex space-x-2">
                    {availableLanguages.map((langCode) => {
                      const lang = getLanguageDetails(langCode);
                      return (
                        <button
                          key={langCode}
                          className={`px-4 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${selectedLanguage === langCode
                            ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md'
                            : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                            }`}
                          onClick={() => handleLanguageChange(langCode)}
                        >
                          {lang.flag} {lang.name.toUpperCase()}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl shadow-sm">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">!</span>
                </div>
              </div>
              <div className="ml-3">
                <p className="font-medium text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        {faqs?.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
              <div className="relative mb-6">
                <HelpCircle className="mx-auto text-gray-300 mb-3" size={48} />
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1">
                  <div className="w-3 h-3 bg-blue-200 rounded-full animate-ping"></div>
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No FAQs Yet</h3>
              <p className="text-gray-500 mb-6">
                Create your first FAQ to get started with content management.
              </p>
              <button
                onClick={() => {
                  setSelectedFaq(null);
                  setShowForm(true);
                }}
                className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-medium shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105"
              >
                <PlusCircle size={18} className="mr-2" />
                Create Your First FAQ
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <FAQList
              faqs={faqs}
              onEdit={handleEdit}
              onDelete={openDeleteModel}
              selectedLanguage={selectedLanguage}
            />
          </div>
        )}

        {
          isOpen && (
            <DeleteModal
              isLoading={deleteLoading}
              onClose={() => setIsOpen(false)}
              onConfirm={() => confirmDelete(selectedId)}
              title="Delete Item"
              message="Are you sure you want to delete this item? This action cannot be undone."
            />
          )
        }

        {showForm && (
          <FAQForm
            onSubmit={handleSubmit}
            onClose={() => {
              setShowForm(false);
              setSelectedFaq(null);
            }}
            btnLoading={btnLoading}
            initialData={selectedFaq}
            setFaqs={setFaqs}
          // selectedLanguage={selectedLanguage}
          />
        )}
      </div>
    </div>
  );
}

export default DashboardFAQ;