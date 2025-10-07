import React from 'react';
import { ChevronDown, ChevronUp, Edit, Trash2, MessageCircle, Tag } from 'lucide-react';
import type { PropListTypes } from '../types/type';

export const FAQList: React.FC<PropListTypes> = ({ faqs, onEdit, onDelete, selectedLanguage }) => {
  const [expandedId, setExpandedId] = React.useState<number | null>(null);

  const parseHTML = (html: string) => {
    const parser = new DOMParser();
    return parser.parseFromString(html, "text/html").body.innerHTML;
  };

  console.log(faqs)
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <MessageCircle className="text-blue-600" size={20} />
          <h2 className="text-lg font-semibold text-gray-900">FAQ List</h2>
          <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
            {faqs.length} item{faqs.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {faqs.map((faq: any, index: number) => (
          <div
            key={faq?._id}
            className="group bg-gradient-to-r from-white to-gray-50 rounded-xl border border-gray-200 hover:border-blue-200 hover:shadow-md transition-all duration-200 overflow-hidden"
          >
            <div
              className="p-4 flex items-start justify-between cursor-pointer hover:bg-blue-50/50"
              onClick={() => setExpandedId(expandedId === faq._id ? null : faq._id)}
            >
              <div className="flex-1 pr-4">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-semibold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-base font-semibold text-gray-900 leading-relaxed group-hover:text-blue-900 transition-colors duration-200">
                      {faq.question}
                    </h3>
                    {expandedId !== faq._id && (
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                        {faq.answer?.replace(/<[^>]*>/g, '').substring(0, 100)}...
                      </p>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-1">
                {selectedLanguage === 'en' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(faq);
                    }}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-100 rounded-lg transition-all duration-200 opacity-0 group-hover:opacity-100"
                    title="Edit FAQ"
                  >
                    <Edit size={16} />
                  </button>
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(faq._id);
                  }}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-all duration-200 opacity-0 group-hover:opacity-100"
                  title="Delete FAQ"
                >
                  <Trash2 size={16} />
                </button>
                
                <div className="p-2">
                  {expandedId === faq._id ? (
                    <ChevronUp className="text-blue-600" size={18} />
                  ) : (
                    <ChevronDown className="text-gray-400 group-hover:text-blue-600 transition-colors duration-200" size={18} />
                  )}
                </div>
              </div>
            </div>
            
            {expandedId === faq._id && (
              <div className="border-t border-gray-100 bg-gradient-to-r from-blue-50/30 to-indigo-50/30">
                <div className="p-4">
                  <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
                    <div className="prose prose-sm max-w-none text-gray-700" 
                         dangerouslySetInnerHTML={{ __html: parseHTML(faq.answer) }} />
                    
                    {faq.category && (
                      <div className="mt-4 pt-3 border-t border-gray-100">
                        <div className="flex items-center space-x-2">
                          <Tag size={14} className="text-blue-600" />
                          <span className="inline-flex items-center px-2.5 py-1 text-xs font-medium bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 rounded-full">
                            {faq.category}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      
      {faqs.length === 0 && (
        <div className="text-center py-8">
          <MessageCircle className="mx-auto text-gray-300 mb-3" size={48} />
          <p className="text-gray-500">No FAQs available in this language.</p>
        </div>
      )}
    </div>
  );
};