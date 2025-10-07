import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import SignUp from './pages/Signup';
import ProtectedRoute from './components/ProtectedRoute';
import OtpVerification from './pages/OtpVerify';
import { useAuth } from './hooks/UseAuth';
import NotFoundPage from './pages/NotFoundPage';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { AuthenticateOtpSession } from './app/slices/AuthSlice';
import SocketProvider from './components/SocketProvider';
import { useSocket } from './hooks/CustomHook';
import ForgetPassword from './pages/ForgetPassword';
import VerifyCode from './pages/VerifyCode';
import DashboardFAQ from './pages/DashboardFAQ';
import SplashScreen from './components/SplashScreen';
import { Toaster, toast } from 'react-hot-toast';

function App() {

  const reduxDispatch = useDispatch();
  const { authLoading,splash } = useAuth();
  const socket= useSocket();

  useEffect(() => {

    socket.on('startOtpSession', () => {
      console.log('starting otp session');
      reduxDispatch(AuthenticateOtpSession());
    });

    socket.on('OtpSessionError', (data) => {
      console.log('Server Error: ',data.error);
      toast.error(data.error || 'Server Error');
    });

    return () => {
      socket.off('startOtpSession')
    };

  }, [socket])

  if (authLoading) {
    return (
      <SplashScreen isLoading={splash}/>
    );
  }

  return (
    <SocketProvider>
    <Router>
      <Routes>
        {/*<Route path="/" element={<Home />} />*/}
        <Route path="/" element={<ProtectedRoute><DashboardFAQ /></ProtectedRoute>} />
        <Route
          path="/verify"
          element={<OtpVerification />}
        />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path='/forgetPassword' element={<ForgetPassword />} />
        <Route path='/verifyCode/:token' element={<VerifyCode />} />
        <Route path='*' element={<NotFoundPage />} />
      </Routes>
    </Router>
    <Toaster
      toastOptions={{
        style: {
          maxWidth: '500px',
        },
        success: {
          style: {
            background: '#22c55e',
            color: '#fff',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            fontSize: '1rem',
            padding: '0.75rem 1rem',
          },
          iconTheme: {
            primary: '#fff',
            secondary: '#22c55e',
          },
        },
        error: {
          style: {
            background: '#ef4444',
            color: '#fff',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            fontSize: '1rem',
            padding: '0.75rem 1rem',
          },
          iconTheme: {
            primary: '#fff',
            secondary: '#ef4444',
          },
        },
      }}
    />
    </SocketProvider>
  );
}

export default App;