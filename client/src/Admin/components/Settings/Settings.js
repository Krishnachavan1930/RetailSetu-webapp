import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { FaLock, FaEye, FaEyeSlash, FaShieldAlt, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { RiLockPasswordFill } from 'react-icons/ri';
import axiosInstance from '../../../axiosConfig';

const Settings = () => {
    const { currentUser } = useSelector((state) => state.user);

    const [formData, setFormData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (message.text) setMessage({ text: '', type: '' });
    };

    const validateForm = () => {
        if (!formData.oldPassword) {
            setMessage({ text: 'Please enter your current password', type: 'error' });
            return false;
        }
        if (!formData.newPassword) {
            setMessage({ text: 'Please enter a new password', type: 'error' });
            return false;
        }
        if (formData.newPassword.length < 6) {
            setMessage({ text: 'New password must be at least 6 characters long', type: 'error' });
            return false;
        }
        if (formData.newPassword !== formData.confirmPassword) {
            setMessage({ text: 'New password and confirm password do not match', type: 'error' });
            return false;
        }
        if (formData.oldPassword === formData.newPassword) {
            setMessage({ text: 'New password cannot be the same as the current password', type: 'error' });
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        setMessage({ text: '', type: '' });

        try {
            const response = await axiosInstance.put('/auth/changePassword', {
                oldPassword: formData.oldPassword,
                newPassword: formData.newPassword,
            });

            if (response.data.status) {
                setMessage({ text: response.data.message || 'Password changed successfully!', type: 'success' });
                setFormData({ oldPassword: '', newPassword: '', confirmPassword: '' });
            } else {
                setMessage({ text: response.data.message || 'Failed to change password', type: 'error' });
            }
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Something went wrong. Please try again.';
            setMessage({ text: errorMsg, type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    // Password strength indicator
    const getPasswordStrength = (password) => {
        if (!password) return { label: '', color: '', width: '0%' };
        let score = 0;
        if (password.length >= 6) score++;
        if (password.length >= 8) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;

        if (score <= 1) return { label: 'Weak', color: '#ef4444', width: '20%' };
        if (score <= 2) return { label: 'Fair', color: '#f97316', width: '40%' };
        if (score <= 3) return { label: 'Good', color: '#eab308', width: '60%' };
        if (score <= 4) return { label: 'Strong', color: '#22c55e', width: '80%' };
        return { label: 'Very Strong', color: '#16a34a', width: '100%' };
    };

    const strength = getPasswordStrength(formData.newPassword);

    const initials = currentUser
        ? `${currentUser.firstName?.[0] || ''}${currentUser.lastName?.[0] || ''}`.toUpperCase() || 'AD'
        : 'AD';

    return (
        <div className="min-h-full bg-gradient-to-br from-orange-50 via-white to-yellow-50 p-4 sm:p-6 lg:p-8 xl:p-10">

            {/* Page Header */}
            <div className="mb-6 sm:mb-8 lg:mb-10">
                <div className="flex items-center gap-3 sm:gap-4 mb-2">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg">
                        <FaShieldAlt className="text-white text-lg sm:text-xl" />
                    </div>
                    <div>
                        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-800">Settings</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Manage your account security and preferences</p>
                    </div>
                </div>
            </div>

            {/* Full-width responsive grid layout */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">

                {/* Left Column - Admin Info + Security Tips */}
                <div className="xl:col-span-1 space-y-6">

                    {/* Admin Info Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-5 sm:p-6 hover:shadow-md transition-shadow duration-300">
                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
                            <div className="w-16 h-16 sm:w-14 sm:h-14 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-full flex items-center justify-center shadow-lg flex-shrink-0">
                                {currentUser?.profileImage ? (
                                    <img
                                        src={currentUser.profileImage}
                                        alt="Avatar"
                                        className="w-full h-full object-cover rounded-full"
                                        crossOrigin="anonymous"
                                    />
                                ) : (
                                    <span className="text-white text-lg sm:text-base font-bold">{initials}</span>
                                )}
                            </div>
                            <div className="min-w-0">
                                <h3 className="text-lg font-semibold text-slate-800 truncate">
                                    {currentUser ? `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || currentUser.userName || 'Admin' : 'Admin'}
                                </h3>
                                <p className="text-sm text-slate-500 truncate">{currentUser?.email || 'admin@retailsetu.com'}</p>
                                <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded-full">
                                    <FaShieldAlt className="text-[10px]" /> Administrator
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Security Tips Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-5 sm:p-6 hover:shadow-md transition-shadow duration-300">
                        <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                            <FaShieldAlt className="text-orange-500" />
                            Security Tips
                        </h3>
                        <ul className="space-y-3">
                            {[
                                'Use a unique password that you don\'t use for other accounts',
                                'Include a mix of letters, numbers, and special characters',
                                'Change your password regularly for better security',
                                'Never share your password with anyone',
                                'Enable two-factor authentication when available',
                            ].map((tip, i) => (
                                <li key={i} className="flex items-start gap-3 text-sm text-slate-500">
                                    <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                                        {i + 1}
                                    </span>
                                    <span>{tip}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Right Column - Change Password Form (takes 2 cols on XL) */}
                <div className="xl:col-span-2">
                    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden hover:shadow-md transition-shadow duration-300">

                        {/* Card Header */}
                        <div className="px-5 sm:px-8 py-5 sm:py-6 bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-500">
                            <div className="flex items-center gap-3 sm:gap-4">
                                <div className="w-11 h-11 sm:w-12 sm:h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                                    <RiLockPasswordFill className="text-white text-xl sm:text-2xl" />
                                </div>
                                <div>
                                    <h2 className="text-lg sm:text-xl font-bold text-white">Change Password</h2>
                                    <p className="text-xs sm:text-sm text-white/80">Update your account password for security</p>
                                </div>
                            </div>
                        </div>

                        {/* Card Body - Form */}
                        <form onSubmit={handleSubmit} className="p-5 sm:p-8 space-y-5 sm:space-y-6">

                            {/* Success / Error Message */}
                            {message.text && (
                                <div
                                    className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-300 animate-fadeIn ${message.type === 'success'
                                            ? 'bg-green-50 text-green-700 border border-green-200'
                                            : 'bg-red-50 text-red-700 border border-red-200'
                                        }`}
                                >
                                    {message.type === 'success' ? (
                                        <FaCheckCircle className="text-green-500 text-lg flex-shrink-0" />
                                    ) : (
                                        <FaTimesCircle className="text-red-500 text-lg flex-shrink-0" />
                                    )}
                                    <span>{message.text}</span>
                                </div>
                            )}

                            {/* Form Grid - side by side on larger screens */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">

                                {/* Current Password - Full width */}
                                <div className="lg:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-2.5">
                                        Current Password <span className="text-red-400">*</span>
                                    </label>
                                    <div className="relative">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                            <FaLock className="text-sm" />
                                        </div>
                                        <input
                                            type={showOldPassword ? 'text' : 'password'}
                                            name="oldPassword"
                                            value={formData.oldPassword}
                                            onChange={handleChange}
                                            placeholder="Enter your current password"
                                            className="w-full pl-11 pr-12 py-3.5 bg-orange-50/50 border border-orange-200 rounded-xl text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-400 transition-all duration-200"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowOldPassword(!showOldPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-orange-500 transition-colors p-1"
                                        >
                                            {showOldPassword ? <FaEyeSlash /> : <FaEye />}
                                        </button>
                                    </div>
                                </div>

                                {/* New Password */}
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2.5">
                                        New Password <span className="text-red-400">*</span>
                                    </label>
                                    <div className="relative">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                            <FaLock className="text-sm" />
                                        </div>
                                        <input
                                            type={showNewPassword ? 'text' : 'password'}
                                            name="newPassword"
                                            value={formData.newPassword}
                                            onChange={handleChange}
                                            placeholder="Min 6 characters"
                                            className="w-full pl-11 pr-12 py-3.5 bg-orange-50/50 border border-orange-200 rounded-xl text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-400 transition-all duration-200"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-orange-500 transition-colors p-1"
                                        >
                                            {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                                        </button>
                                    </div>

                                    {/* Password Strength Bar */}
                                    {formData.newPassword && (
                                        <div className="mt-2.5">
                                            <div className="flex items-center justify-between mb-1.5">
                                                <span className="text-xs text-slate-500">Password strength</span>
                                                <span className="text-xs font-semibold" style={{ color: strength.color }}>
                                                    {strength.label}
                                                </span>
                                            </div>
                                            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full rounded-full transition-all duration-500 ease-out"
                                                    style={{ width: strength.width, backgroundColor: strength.color }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Confirm Password */}
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2.5">
                                        Confirm New Password <span className="text-red-400">*</span>
                                    </label>
                                    <div className="relative">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                            <FaLock className="text-sm" />
                                        </div>
                                        <input
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            name="confirmPassword"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            placeholder="Re-enter your new password"
                                            className="w-full pl-11 pr-12 py-3.5 bg-orange-50/50 border border-orange-200 rounded-xl text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-400 transition-all duration-200"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-orange-500 transition-colors p-1"
                                        >
                                            {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                                        </button>
                                    </div>
                                    {/* Match indicator */}
                                    {formData.confirmPassword && (
                                        <div className="flex items-center gap-1.5 mt-2.5">
                                            {formData.newPassword === formData.confirmPassword ? (
                                                <>
                                                    <FaCheckCircle className="text-green-500 text-xs" />
                                                    <span className="text-xs text-green-600 font-medium">Passwords match</span>
                                                </>
                                            ) : (
                                                <>
                                                    <FaTimesCircle className="text-red-500 text-xs" />
                                                    <span className="text-xs text-red-600 font-medium">Passwords do not match</span>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Password Requirements */}
                            <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-xl p-4 sm:p-5 border border-orange-100">
                                <p className="text-xs font-semibold text-slate-600 mb-3">Password Requirements:</p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {[
                                        { text: 'At least 6 characters long', met: formData.newPassword.length >= 6 },
                                        { text: 'Contains an uppercase letter', met: /[A-Z]/.test(formData.newPassword) },
                                        { text: 'Contains a number', met: /[0-9]/.test(formData.newPassword) },
                                        { text: 'Contains a special character', met: /[^A-Za-z0-9]/.test(formData.newPassword) },
                                    ].map((req, i) => (
                                        <div key={i} className="flex items-center gap-2 text-xs sm:text-sm">
                                            {formData.newPassword ? (
                                                req.met ? (
                                                    <FaCheckCircle className="text-green-500 flex-shrink-0" />
                                                ) : (
                                                    <FaTimesCircle className="text-slate-300 flex-shrink-0" />
                                                )
                                            ) : (
                                                <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 flex-shrink-0" />
                                            )}
                                            <span className={formData.newPassword && req.met ? 'text-green-700 font-medium' : 'text-slate-500'}>
                                                {req.text}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Submit Button */}
                            <div className="pt-2 sm:pt-3">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className={`w-full sm:w-auto sm:min-w-[280px] py-3.5 sm:py-4 px-8 rounded-xl text-sm sm:text-base font-bold text-white shadow-lg transition-all duration-300 ${loading
                                            ? 'bg-orange-300 cursor-not-allowed'
                                            : 'bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0'
                                        }`}
                                >
                                    {loading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Changing Password...
                                        </span>
                                    ) : (
                                        <span className="flex items-center justify-center gap-2">
                                            <RiLockPasswordFill className="text-lg" />
                                            Update Password
                                        </span>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
