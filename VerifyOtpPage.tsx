import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import CustomButton from '../../components/button/CustomButton';
import { getToast } from '../../components/toastify/Toastify';
import { useNavigate } from 'react-router-dom';
import LoginLayout from './LoginLayout';
import { AuthServices } from '../../services/authenticate/authenticate';
import { NumberStore } from '../../store/Toggle';

/**
 * Props for the VerifyOtpPage component.
 * Handles both admin login OTP verification and phone-based OTP verification.
 */
interface VerifyOtpProps {
  nextStep: (data: number) => void;
  setSelectedStep: (data: number) => void;
  selectedUserName: (data: any) => void;
  selectedUser: (data: any) => void;
  loginResponse: any;
  setLoginResponse: any;
  selectedNumber: any;
  selectedCountryLabel: any;
  selectedCountryCode: any;
}

const VerifyOtpPage: React.FC<VerifyOtpProps> = ({
  selectedUser,
  setSelectedStep,
  selectedUserName,
  loginResponse,
  setLoginResponse,
  selectedNumber,
  selectedCountryLabel,
  selectedCountryCode
}: any) => {
  const [code, setCode] = useState(new Array(4).fill(''));
  const [otp, setOtp] = useState<any>()
  const [resendButton, setResendButton] = useState(false);
  const [remainingTime, setRemainingTime] = useState(90);
  const { setNumberStore } = NumberStore();
  const { verifyOtpApi, changePhoneNumberApi, resendOtp, otpLoading, verifyOtpLoading } = AuthServices(
    (state: any) => state
  );

  const inputRefs = useRef(new Array(4).fill(null));

  const navigate = useNavigate();

  /**
   * Enables "Resend OTP" after 90 seconds.
   */
  useEffect(() => {
    if (!resendButton) {
      setTimeout(() => {
        setResendButton(true);
      }, 90000);
    }
  }, [resendButton]);

  /**
   * Countdown timer that decreases every second.
   */
  useEffect(() => {
    const timer = setInterval(() => {
      if (remainingTime == -1) {
        /* empty */
      } else {
        setRemainingTime((prevSeconds) => prevSeconds - 1);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [remainingTime]);

  /**
   * Handles input change in OTP fields.
   * Updates code array, stores full OTP, and auto-focuses next field.
   */
  const handleChange = (
    element: HTMLInputElement,
    index: number
  ) => {
    const newCode = [...code];
    newCode[index] = element.value;
    setCode(newCode);
    setOtp(newCode)
    if (element.value && index < 5) {
      inputRefs.current?.[index + 1]?.focus();
    }
  };

  /**
   * Handles key events:
   * - Enter key triggers submission
   * - Backspace moves focus to previous field when empty
   */
  const handleKeyPress = (
    e: KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === 'Enter') {
      handleSubmit();
    } else if (e.key === 'Backspace' && index > 0 && !code[index]) {
      inputRefs.current?.[index - 1]?.focus();
    }
  };

  /**
   * Submits the OTP for verification.
   * Builds payload differently based on admin vs phone login flow.
   */
  const handleSubmit = async () => {
    if (code?.filter((data) => data)?.length === 4) {
      if (code.every((digit) => digit.trim() !== '')) {
        const payload = loginResponse?.message == "Logged in successfully"
          ? {
            otp: otp.join(""),
            role: '0',
            username: selectedUserName,
          }
          : {
            phone: selectedNumber,
            country_prefix: selectedCountryLabel,
            country_iso: selectedCountryCode,
            role: '0',
            otp: otp.join(""),
            username: selectedUserName,
          };
        await verifyOtpApi(payload).then(async (data: any) => {
          if (data.status == 200) {
            if (data?.data?.data?.is_logged_in == false) {
              changePhoneNumberApi(data?.data?.data?.token).then((data: any) => {
                if (data?.data?.status == 200) {
                  localStorage.setItem("admin_auth_token", data?.data?.data);
                  navigate('/dashboard');
                }
              }).catch((err: Error) => {
                getToast("error", err)
              })
            } else if (data?.data?.data?.is_logged_in) {
              localStorage.setItem("admin_auth_token", data?.data?.data?.token)
              navigate('/dashboard');
            }
          } else {
            getToast('error', data?.data?.message);
          }
        });
      } else {
        getToast('Please enter a valid code', 'error');
      }
    }
  };

  /**
   * Resends OTP to the registered username/phone.
   */
  const handleResendOtp = async () => {
    const response = await resendOtp({ username: selectedUserName })
    if (response?.data?.status) {
      getToast("success", response?.data?.message);
      setRemainingTime(90);
      setResendButton(false);
    }
  }

  /**
   * Sets global NumberStore flag when phone login flow is active.
   * Used to conditionally adjust layout/text in LoginLayout.
   */
  useEffect(() => {
    if (selectedNumber != null && selectedNumber != undefined && selectedNumber) {
      setNumberStore(true)
    }
  }, [selectedNumber])

  return (
    <LoginLayout
      text1={!selectedNumber ? "Powering Tevio’s Operations with Insight and Control." : <div>Reach customers far<br />away from you</div>}
      text2={!selectedNumber ? "Manage, Monitor, And Optimize Every Aspect Of Tevio’s Services To Ensure A Seamless Experience For Our Users." : ""}
    >
      {' '}
      <div className='w-[467px]'>
        {!selectedNumber ? <div className='flex items-center justify-between'><h2 className="font-semibold mb-4 w-[450px] text-[28px]">Welcome back!</h2><hr className="w-full border-t border-[#ECEEEF] mb-[14px]" /></div> : <div className='flex items-center justify-between'><h2 className="text-2xl font-semibold mb-6 w-[510px]">Enter The 4-Digit <br /> Code Sent To You</h2><hr className="w-full border-t border-[#ECEEEF] mb-[14px]" /></div>}
        {!selectedNumber && <p className="mb-6 text-[18px]">
          Enter code sent to you at {selectedUser?.phone}
        </p>}
        {!selectedNumber && <p
          className="text-[16px]  mb-6 underline text-[#FF6700] font-bold cursor-pointer"
          onClick={() => {
            setSelectedStep(2);
            setLoginResponse("")
          }}
        >
          Changed your mobile number?
        </p>}
        
        <div className="w-full flex justify-center pb-6">
          <div className="flex  w-full justify-center items-center md:max-w-[400px]">
            {code.map((singleDigit, index) => (<div
              className="size-12 flex items-center justify-center px-12"
              key={index}
            >
              <input
                ref={(el) => (inputRefs.current[index] = el)}
                className=" text-lg font-semibold text-center text-black border-[1px]  !border-black   rounded-xl h-[48px] w-[48px]"
                type="text"
                key={index}
                maxLength={1}
                placeholder=""
                value={singleDigit}
                onChange={(e) => {
                  const numericValue = e.target.value.replace(/[^0-9]/g, '');
                  e.target.value = numericValue;
                  handleChange(e.target, index)
                }}
                onFocus={(e) => e.target.select()}
                autoFocus={index === 0}
                onKeyDown={(e) => handleKeyPress(e, index)}
                aria-label={`Digit ${index + 1}`}
              />
            </div>
            ))}
          </div>
        </div>
        
        {resendButton ? (
          <p
            className="pb-6 font-normal  text-center  text-[#5C6175] cursor-pointer leading-[19.5px]"
            onClick={async () => {

              handleResendOtp()
            }}
          >
            Resend OTP
          </p>
        ) : (
          <p className="pb-6 pt-2 font-normal text-[#5C6175] text-center  leading-[19.5px]">
            Resend OTP ({' '}
            {remainingTime < 60
              ? remainingTime < 10
                ? `00:0${remainingTime} `
                : `00:${remainingTime} `
              : `01:${String(remainingTime - 60).padStart(2, '0')}`}
            )
          </p>
        )}
        
        {selectedNumber && <hr className="w-full border-t border-[#ECEEEF] mb-[14px]" />}
        <CustomButton
          name={!selectedNumber ? "Log In" : "Continue"}
          buttonClass="w-full text-white rounded-xl h-[52px]"
          size="lg"
          type="button"
          color="primary2"
          action={handleSubmit}
          isLoading={(!otpLoading && !verifyOtpLoading) ? false : true}
        />
      </div>
    </LoginLayout>
  );
};

export default VerifyOtpPage;