import React, { useState } from 'react';
import CustomButton from '../../components/button/CustomButton';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import InputField from '../../components/inputshow/Inputshow';
import {
  closeEyeIcon,
  openEyeIcon,
  passwordIcon,
  tagUserIcon,
} from '../../components/atoms/Icon';
import LoginLayout from './LoginLayout';
import { AuthServices } from '../../services/authenticate/authenticate';
import { getToast } from '../../components/toastify/Toastify';
import { useNavigate } from 'react-router-dom';

/**
 * Props interface for the AdminSignIn component.
 * Used to control multi-step login flow and pass authenticated user data upward.
 */
interface PhoneNumberLoginProps {
  nextStep: (step: number) => void;
  setSelectedUser: (userId: string) => void;
  setSelectedUserName: (username: string) => void;
  setLoginResponse: (response: any) => void;
}

/**
 * Shape of the data submitted to the login API.
 */
interface SubmitData {
  username: string;
  password: string;
}

/**
 * AdminSignIn Component
 * Handles username/password authentication for admin users.
 * Integrates with Formik for form management, Yup for validation,
 * and a custom AuthServices hook for API calls.
 */
const AdminSignIn: React.FC<PhoneNumberLoginProps> = ({
  nextStep,
  setSelectedUser,
  setSelectedUserName,
  setLoginResponse,
}) => {
  // Destructure login API function and loading state from custom auth service hook
  const { loginApi, loginLoading } = AuthServices((state: any) => state);

  // Local state to toggle password visibility
  const [viewPassword, setViewPassword] = useState(true);

  // Hook for programmatic navigation (e.g., to reset password page)
  const navigate = useNavigate();

  /**
   * Validation schema using Yup.
   * Ensures both username and password are provided.
   */
  const validationSchema = Yup.object({
    username: Yup.string().required('Username is required.'),
    password: Yup.string().required('Password is required.'),
  });

  /**
   * Toggles the visibility of the password field (show/hide).
   */
  const handleView = () => {
    setViewPassword((prev) => !prev);
  };

  /**
   * Handles form submission.
   */
  const handleSubmit = async (data: SubmitData) => {
    try {
      const response = await loginApi({
        username: data.username,
        password: data.password,
      });

      if (response?.status === 200) {
        nextStep(4);
        setSelectedUser(response?.data);
        setLoginResponse(response);
        setSelectedUserName(data.username);
      } else {
        getToast('error', response?.data?.message || 'Login failed.');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      getToast(
        'error',
        error.message || 'An error occurred. Please try again.'
      );
    }
  };

  /**
   * Formik configuration for form state, validation, and submission.
   */
  const formik = useFormik({
    initialValues: {
      username: '',
      password: '',
    },
    validationSchema,
    onSubmit: handleSubmit,
    validateOnChange: false, // Only validate on submit to reduce re-renders
  });

  return (
    <LoginLayout
      text1="Powering Tevio’s Operations with Insight and Control."
      text2="Manage, Monitor, And Optimize Every Aspect Of Tevio’s Services To Ensure A Seamless Experience For Our Users."
    >
      {/* Header section */}
      <div className="flex items-center justify-between">
        <h2 className="font-semibold mb-4 w-[450px] text-[28px]">Welcome back!</h2>
        <hr className="w-full border-t border-[#ECEEEF] mb-[14px]" />
      </div>

      <p className="text-[18px] mb-6 font-normal">
        Enter your username and password below.
      </p>

      {/* Login Form */}
      <form onSubmit={formik.handleSubmit} className="w-[467px]">
        {/* Username Field */}
        <div className="mb-6 [&>div>label]:!py-0">
          <InputField
            type="text"
            name="username"
            colorScheme="gray2"
            labelIcon={tagUserIcon}
            styleClass="pt-2"
            label="Username"
            value={formik.values.username}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
          {formik.errors.username && formik.touched.username && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.username}</p>
          )}
        </div>

        {/* Password Field with Toggle Visibility */}
        <div className="mb-6">
          <div className="relative [&>div>label]:!py-0">
            <InputField
              type={viewPassword ? 'password' : 'text'}
              name="password"
              colorScheme="gray2"
              labelIcon={passwordIcon}
              autoComplete="off"
              styleClass="pt-2 [&>div>input]:!pr-10"
              label="Password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {/* Eye icon to toggle password visibility */}
            <span
              className="absolute top-[46px] right-[10px] cursor-pointer"
              onClick={handleView}
            >
              {viewPassword ? closeEyeIcon : openEyeIcon}
            </span>
          </div>
          {formik.errors.password && formik.touched.password && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.password}</p>
          )}
        </div>

        {/* Submit Button */}
        <CustomButton
          name="Log In"
          buttonClass="w-full h-[52px] rounded-[16px] text-white font-semibold mb-2 [&>span]:!items-center"
          color="primary2"
          size="lg"
          type="submit"
          isLoading={loginLoading}
        />

        {/* Reset Password Link */}
        <div className="text-center" role="button">
          <span
            className="text-[#FF6700] underline font-normal cursor-pointer text-sm"
            onClick={() => {
              if (!loginLoading) {
                navigate('/reset-password');
              }
            }}
          >
            Reset Password
          </span>
        </div>

        {/* Terms & Conditions Agreement */}
        <p className="text-sm text-[#5C6175] mt-6 text-left font-normal">
          By logging in, I agree to{' '}
          <span className="text-[#FF6700] underline font-normal cursor-pointer">
            terms & conditions
          </span>
        </p>
      </form>
    </LoginLayout>
  );
};

export default AdminSignIn;