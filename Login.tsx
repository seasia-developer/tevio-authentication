import React, { useEffect, useState } from 'react';
import PhoneNumberLogin from './PhoneNumberLogin';
import ConfirmPhoneNumber from './ConfirmPhoneNumber';
import AdminSignIn from './AdminSignIn';
import VerifyOtpPage from './VerifyOtpPage';
import FullScreenLoader from '../../components/loader/FullScreenLoader';
import { AuthServices } from '../../services/authenticate/authenticate';
import { ToggleStore } from '../../store/Toggle';

/**
 * Main Login component that orchestrates a multi-step authentication flow.
 * 
 * Steps:
 * 1. Admin username/password sign-in
 * 2. Phone number entry (alternative login method)
 * 3. OTP confirmation for phone login
 * 4. Final OTP verification / dashboard redirect page
 * 
 * Manages shared state across steps and displays a full-screen loader during phone-related API calls.
 */
const Login: React.FC = () => {
  const [selectedStep, setSelectedStep]: any = useState<number>(1);
  const [selectedNumber, setSelectedNumber]: any = useState<string>('');
  const [selectedUser, setSelectedUser]: any = useState<string>('');
  const [selectedUserName, setSelectedUserName]: any = useState<string>('');
  const [loginResponse, setLoginResponse]: any = useState<any>('');
  const [selectedCountryCode, setSelectedCountryCode]: any = useState<string>('');
  const [selectedCountryLabel, setSelectedCountryLabel]: any = useState();
  const { changePhoneLoading } = AuthServices((state: any) => state);
  const { setLoginSteps } = ToggleStore();

  /**
   * Sync the current step with the global ToggleStore whenever it changes.
   * This allows other parts of the app (e.g., progress indicators) to react to step changes.
   */
  useEffect(() => {
    setLoginSteps(selectedStep);
  }, [selectedStep]);

  return (
    <>
      {changePhoneLoading && <FullScreenLoader />}
      {selectedStep === 1 ? (
        <AdminSignIn
          nextStep={(data: number) => setSelectedStep(data)}
          setSelectedUser={(data: string) => setSelectedUser(data)}
          setSelectedUserName={(data: string) => setSelectedUserName(data)}
          setLoginResponse={(data: any) => setLoginResponse(data)}
        />
      ) : selectedStep === 2 ? (
        <PhoneNumberLogin
          nextStep={(data: number) => setSelectedStep(data)}
          setSelectedNumber={(data: string) => setSelectedNumber(data)}
          setSelectedCountryCode={(data: string) => setSelectedCountryCode(data)}
          setSelectedCountryLabel={(data: string) => setSelectedCountryLabel(data)}
        />
      ) : selectedStep === 3 ? (
        <ConfirmPhoneNumber
          selectedNumber={selectedNumber}
          selectedCountryCode={selectedCountryCode}
        />
      ) : selectedStep === 4 ? (
        <VerifyOtpPage
          nextStep={selectedStep}
          selectedNumber={selectedNumber}
          setSelectedStep={setSelectedStep}
          selectedUser={selectedUser}
          selectedUserName={selectedUserName}
          selectedCountryCode={selectedCountryCode}
          selectedCountryLabel={selectedCountryLabel}
          loginResponse={loginResponse}
          setLoginResponse={(data: any) => setLoginResponse(data)}
        />
      ) : (
        ''
      )}
    </>
  );
};

export default Login;