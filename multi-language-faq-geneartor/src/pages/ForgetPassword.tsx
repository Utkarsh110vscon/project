import { useState, type FC } from "react";
import API from "../service/ApiService";
import { Loader2, Mail, ArrowLeft, Key, Sparkles } from "lucide-react";
import { toast } from 'react-hot-toast';

const ForgetPassword: FC = () => {

    const [isLoading, setIsLoading] = useState(false);
    const [email, setEmail] = useState('');

    const createForgotPasswordReq = async (e: React.FormEvent) => {
        setIsLoading(true)
        try {
            e.preventDefault();
            const result = await API.post('api/auth/forgotPasswordReq', { email: email });
            console.log(result.data);
            toast.success(result.data?.message);
        } catch (error: any) {
            console.log(error);
            const errorMessage = error.response?.data?.message || 'Something went wrong! Please try again later.';
            toast.error(errorMessage);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
            <div className="max-w-md w-full">
                {/* Main Forget Password Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
                    {/* Logo Section */}
                    <div className="flex justify-center mb-8">
                        <div className="relative p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                            <Key size={32} className="text-blue-600 drop-shadow-sm" />
                            <Sparkles className="absolute -top-1 -right-1 text-yellow-500" size={14} />
                        </div>
                    </div>

                    {/* Welcome Text */}
                    <div className="text-center mb-8">
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">
                            Reset your password<span className="text-blue-600">!</span>
                        </h1>
                        <p className="text-sm text-gray-600">
                            Enter your email address and we'll send you a verification code to reset your password.
                        </p>
                    </div>

                    {/* Forget Password Form */}
                    <form onSubmit={createForgotPasswordReq} className="space-y-6">
                        {/* Email Field */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                            <div className="relative">
                                <input
                                    required
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    placeholder="Enter your email address"
                                />
                                <Mail className="absolute left-3 top-3.5 text-gray-400" size={18} />
                            </div>
                        </div>

                        {/* Send Verification Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 px-4 rounded-lg font-medium shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center justify-center gap-2 
                                ${isLoading ? "opacity-75 cursor-not-allowed" : ""}`}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span className="animate-pulse">Sending...</span>
                                </>
                            ) : (
                                <span>Send Verification Code</span>
                            )}
                        </button>
                    </form>

                    {/* Back to Login Link */}
                    <div className="mt-8 text-center">
                        <button
                            onClick={() => window.history.back()}
                            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200"
                        >
                            <ArrowLeft size={16} />
                            <span>Back to Sign In</span>
                        </button>
                    </div>
                </div>

                {/* Additional Info Card */}
                <div className="mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100 text-center">
                    <p className="text-sm text-blue-700 font-medium">
                        🔐 Secure password recovery
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                        We'll send a verification code to your registered email
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ForgetPassword;