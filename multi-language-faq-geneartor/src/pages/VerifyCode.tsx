import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../service/ApiService";
import { toast } from 'react-hot-toast';

const VerifyCode = () => {
    const param = useParams();
    const navigate = useNavigate();
    const [isVerifying, setIsVerifying] = useState(true);
    useEffect(() => {
        const checkSessionValidity = async () => {
            try {
                const res = await API.get(`api/auth/verifyingPasswordResetToken?token=${param.token}`);
                console.log("Verification successful:", res.data);
                setIsVerifying(false);
            } catch (error: any) {
                console.error("Verification failed:", error);
                const errorMessage = error.response?.data?.message || "Session expired or token invalid. Redirecting...";
                toast.error(errorMessage);
                navigate('/');
            }
        };
        checkSessionValidity();
    }, []);

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-r from-indigo-500 to-purple-600">
            {
                isVerifying ?
                    (
                        <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-md">
                            <h2 className="mb-4 text-center text-2xl font-semibold text-gray-800">Verifying...</h2>
                            <p className="text-center text-gray-600">
                                Please wait while we verify your reset token.
                            </p>
                        </div>
                    ) :
                    <ChangePasswordFrom token={param.token} />
            }

        </div>
    );
};

export default VerifyCode;


const ChangePasswordFrom = ({ token }: { token: string | undefined }) => {
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    useEffect(() => { console.log(token) }, []);
    const [isDisabled, setIsDisabled] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        try {
            e.preventDefault();
            if (newPassword !== confirmPassword) {
                toast.error("Passwords do not match.");
                return;
            }
            const res = await API.post(`/api/auth/updatePassword?token=${token}`, { password: newPassword })
            console.log("New Password:", res.data.newPassword);
            toast.success("Password changed successfully!");
            navigate('/login');
        } catch (error: any) {
            console.log('error in changing password', error);
            const errorMessage = error.response?.data?.message || 'Error in changing password';
            toast.error(errorMessage);
            navigate('/');
        } finally {
            setIsDisabled(true);
        }
    }

    return (
        <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-md">
            <h2 className="mb-4 text-center text-2xl font-semibold text-gray-800">Change Password</h2>
            <p className="mb-6 text-center text-gray-600">
                Enter your new password below.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <input
                    type="password"
                    placeholder="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md bg-[#f2f2f2] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                />

                <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md bg-[#f2f2f2] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                />

                <button
                    type="submit"
                    disabled={isDisabled}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-md transition duration-200"
                >
                    Change Password
                </button>
            </form>
        </div>
    );
}
