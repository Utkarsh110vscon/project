import { useEffect, type FC } from "react";
import { Bot, Sparkles } from "lucide-react";

interface SplashScreenProps {
    isLoading: boolean,
    duration?: number;
}

const SplashScreen: FC<SplashScreenProps> = ({ isLoading, duration = 3000 }) => {
    useEffect(() => {
        // Complete splash screen after duration
        // const timer = setTimeout(() => {
        //   setIsLoading(false);
        //   if (onComplete) {
        //     setTimeout(onComplete, 300); // Small delay for exit animation
        //   }
        // }, duration);

        // return () => {
        //   clearTimeout(timer);
        // };
    }, [duration]);

    return (
        <div className={`fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 transition-opacity duration-300 ${!isLoading ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
            <div className="text-center">
                {/* Logo Section */}
                <div className="flex justify-center mb-8">
                    <div className="relative p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 shadow-lg animate-pulse">
                        <Bot size={48} className="text-blue-600 drop-shadow-sm" />
                        <Sparkles className="absolute -top-2 -right-2 text-yellow-500 animate-bounce" size={16} />
                    </div>
                </div>

                {/* App Name */}
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        FAQ Manager
                    </h1>
                    <p className="text-gray-600 text-sm">
                        Manage your content with ease
                    </p>
                </div>

                {/* Loading Animation - Three Dots */}
                <div className="mb-8">
                    <div className="flex justify-center items-center gap-1">
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                    <p className="text-sm text-gray-500 mt-3">
                        Loading...
                    </p>
                </div>

                {/* Feature Pills */}
                <div className="flex flex-wrap justify-center gap-2 max-w-xs mx-auto">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                        Multi-language
                    </span>
                    <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">
                        Real-time
                    </span>
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                        Secure
                    </span>
                </div>
            </div>
        </div>
    );
};

export default SplashScreen;