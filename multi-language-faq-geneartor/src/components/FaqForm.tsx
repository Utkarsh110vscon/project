import React, { useState, type FormEvent } from 'react';
import WYSIWYG from './WYSIWYG';
import { api } from '../service/FaqApi';
import { type FormType, type PropFormTypes } from '../types/type';
import { MessageCircle, FileText, Save, PlusCircle, Edit, X, Loader2, Wand2, Sparkles, HelpCircle } from 'lucide-react';
import { useAppSelector } from '../hooks/CustomHook';
import { toast } from 'react-hot-toast';


interface LLMEnhancementProps {
    currentContent: string;
    // onEnhance: (enhancedContent: string) => void;
    onLoadingChange: (isLoading: boolean) => void;
}

const LLMEnhancement: React.FC<LLMEnhancementProps> = ({ currentContent, onLoadingChange }) => {
    const [llmLoading, setLlmLoading] = useState(false);
    const [selectedTone, setSelectedTone] = useState('neutral'); // Default tone

    const handleEnhance = async () => {
        setLlmLoading(true);
        onLoadingChange(true);
        try {
            // Simulate API call to LLM
            await new Promise(resolve => setTimeout(resolve, 1500));
            const enhancedContent = `(AI-enhanced, tone: ${selectedTone}) ${currentContent.toUpperCase()}`;
            console.log(enhancedContent)
            // onEnhance(enhancedContent);
            toast.success('Feature Coming Soon!');
        } catch (error) {
            toast.error('Failed to enhance content with AI.');
        } finally {
            setLlmLoading(false);
            onLoadingChange(false);
        }
    };

    return (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6 text-sm animate-in fade-in duration-200 shadow-sm">
            <div className="flex items-center space-x-2 mb-4">
                <Sparkles className="text-blue-600" size={20} />
                <p className="font-semibold text-blue-900 text-base">Enhance your content with AI</p>
            </div>
            <div className="flex items-center space-x-3 mb-5">
                <label htmlFor="tone" className="text-gray-700 font-medium">Tone:</label>
                <select
                    id="tone"
                    value={selectedTone}
                    onChange={(e) => setSelectedTone(e.target.value)}
                    className="flex-1 p-3 border border-gray-300 rounded-xl bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium shadow-sm"
                    disabled={llmLoading}
                >
                    <option value="neutral">✨ Neutral</option>
                    <option value="formal">📝 Formal</option>
                    <option value="friendly">😊 Friendly</option>
                    <option value="professional">💼 Professional</option>
                    <option value="conversational">💬 Conversational</option>
                </select>
            </div>
            <button
                type="button"
                onClick={handleEnhance}
                disabled={llmLoading}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3.5 px-6 rounded-xl font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-md hover:shadow-lg transform hover:scale-[1.02]"
            >
                {llmLoading ? (
                    <Loader2 className="animate-spin" size={20} />
                ) : (
                    <Wand2 size={20} />
                )}
                <span className="text-base">{llmLoading ? 'Enhancing...' : 'Enhance Now'}</span>
            </button>
        </div>
    );
};

export const FAQForm: React.FC<PropFormTypes> = ({ onSubmit, onClose, initialData, btnLoading, setFaqs }) => {

    const [formData, setFormData] = useState<FormType>({
        question: initialData?.question || '',
        answer: initialData?.answer || '',
    });
    const userData: any = useAppSelector(state => state.auth.userData);

    const [btnLoading2, setBtnLoading2] = useState(false);
    const [showLlMFeature, setShowLlMFeature] = useState(false);
    const [llmProcessing, setLlmProcessing] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({
            question: formData.question,
            answer: formData.answer,
            user_id: userData?._id
        });
    };

    const handleUpdate = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setBtnLoading2(true)
        try {
            console.log('yes');
            const result = await api.put(`/api/PUT/faqs/${initialData?._id}`, {
                question: formData.question,
                answer: formData.answer,
                userId: userData._id
            });
            console.log(result.data)
            const updatedFaq = {
                _id: result.data.updatedFaq._id,
                answer: result.data.updatedFaq.answer.en,
                question: result.data.updatedFaq.question.en,
            }
            setFaqs((prev) => {
                const index = prev.findIndex((prevFaq) => prevFaq._id === result.data.updatedFaq._id)
                prev.splice(index, 1, updatedFaq)
                return (
                    [...prev]
                );
            })
        } catch (error: any) {
            console.log(error);
            const errorMessage = error.response?.data?.message || 'Something went wrong while updating FAQ. Please try again!';
            toast.error(errorMessage);
        } finally {
            setBtnLoading2(false);
            onClose();
        }
    }

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-6 z-50 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl transform animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-hidden">
                {/* Enhanced Header with Gradient Background */}
                <div className="relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 opacity-10"></div>
                    <div className="relative flex items-center justify-between p-8 border-b border-gray-100 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50">
                        <div className="flex items-center space-x-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-lg transform rotate-3 hover:rotate-6 transition-transform">
                                {initialData ? (
                                    <Edit className="text-white" size={26} />
                                ) : (
                                    <PlusCircle className="text-white" size={26} />
                                )}
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">
                                    {initialData ? 'Edit FAQ' : 'Add New FAQ'}
                                </h2>
                                <p className="text-base text-gray-600 mt-1">
                                    {initialData ? 'Update your FAQ content' : 'Create a new frequently asked question'}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-3 hover:bg-white/80 rounded-2xl transition-all duration-200 group shadow-sm hover:shadow-md"
                        >
                            <X size={24} className="text-gray-500 group-hover:text-gray-700 group-hover:rotate-90 transition-all duration-200" />
                        </button>
                    </div>
                </div>

                {/* Enhanced Form with Better Spacing */}
                <form onSubmit={initialData ? (e) => handleUpdate(e) : handleSubmit} className="p-8 space-y-8 overflow-y-auto max-h-[calc(90vh-200px)]">
                    {/* Question Field with Icon Container */}
                    <div className="space-y-3">
                        <label className="flex items-center space-x-2 text-base font-semibold text-gray-700">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <MessageCircle size={20} className="text-blue-600" />
                            </div>
                            <span>Question</span>
                            <span className="text-red-500">*</span>
                        </label>
                        <div className="relative group">
                            <input
                                type="text"
                                value={formData.question}
                                onChange={(e) =>
                                    setFormData((prev) => ({ ...prev, question: e.target.value }))
                                }
                                className="w-full p-5 text-base bg-gray-50 border-2 border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white transition-all duration-200 placeholder-gray-400 group-hover:border-gray-300"
                                placeholder="Enter your frequently asked question..."
                                required
                            />
                            <div className="absolute inset-y-0 right-0 flex items-center pr-5">
                                <HelpCircle className="text-gray-400 group-hover:text-blue-500 transition-colors" size={20} />
                            </div>
                        </div>
                    </div>

                    {/* Answer Field with Enhanced AI Features */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <label className="flex items-center space-x-2 text-base font-semibold text-gray-700">
                                <div className="p-2 bg-green-100 rounded-lg">
                                    <FileText size={20} className="text-green-600" />
                                </div>
                                <span>Answer</span>
                                <span className="text-red-500">*</span>
                            </label>
                            <button
                                type="button"
                                onClick={() => setShowLlMFeature(!showLlMFeature)}
                                className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-purple-50 to-blue-50 text-blue-700 hover:from-purple-100 hover:to-blue-100 rounded-xl text-sm font-semibold transition-all duration-200 shadow-sm hover:shadow-md"
                            >
                                <Wand2 size={18} />
                                <span>{showLlMFeature ? 'Hide AI Features' : 'Enhance with AI'}</span>
                            </button>
                        </div>

                        {showLlMFeature && (
                            <LLMEnhancement
                                currentContent={formData.answer}
                                // onEnhance={(enhancedContent) => setFormData((prev) => ({ ...prev, answer: enhancedContent }))}
                                onLoadingChange={(isLoading) => {
                                    setLlmProcessing(isLoading);
                                }}
                            />
                        )}

                        <div className="relative">
                            <div className="bg-gray-50 border-2 border-gray-200 rounded-2xl focus-within:ring-4 focus-within:ring-blue-100 focus-within:border-blue-500 transition-all duration-200 overflow-hidden hover:border-gray-300 min-h-[200px]">
                                <WYSIWYG
                                    placeholder="Provide a detailed answer to help your users..."
                                    content={formData.answer}
                                    setContent={setFormData}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Enhanced Action Buttons Section */}
                    <div className="flex items-center justify-between pt-8 border-t-2 border-gray-100">
                        <div className="text-base text-gray-600 font-medium">
                            {llmProcessing ? (
                                <span className="flex items-center space-x-2">
                                    <Loader2 className="animate-spin" size={18} />
                                    <span>AI is enhancing content...</span>
                                </span>
                            ) : (
                                <span className="flex items-center space-x-2">
                                    {initialData ? (
                                        <>
                                            <Edit size={16} className="text-gray-500" />
                                            <span>Updating existing FAQ</span>
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles size={16} className="text-gray-500" />
                                            <span>Creating new FAQ</span>
                                        </>
                                    )}
                                </span>
                            )}
                        </div>
                        <div className="flex space-x-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-8 py-4 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-2xl font-semibold text-base transition-all duration-200 transform hover:scale-105 shadow-sm hover:shadow-md"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={btnLoading || btnLoading2 || llmProcessing}
                                className="px-8 py-4 text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 rounded-2xl font-semibold text-base shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none relative overflow-hidden group"
                            >
                                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                                <div className="flex items-center space-x-3 relative">
                                    {btnLoading || btnLoading2 || llmProcessing ? (
                                        <>
                                            <Loader2 className="animate-spin" size={22} />
                                            <span>{llmProcessing ? 'AI Enhancing...' : initialData ? 'Updating...' : 'Creating...'}</span>
                                        </>
                                    ) : (
                                        <>
                                            {initialData ? (
                                                <Save size={22} />
                                            ) : (
                                                <PlusCircle size={22} />
                                            )}
                                            <span>{initialData ? 'Update FAQ' : 'Create FAQ'}</span>
                                        </>
                                    )}
                                </div>
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};