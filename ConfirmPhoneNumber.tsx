import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import CustomButton from '../../components/button/CustomButton';
import { useNavigate } from 'react-router-dom';
import LoginLayout from './LoginLayout';

/**
 * Props for the ConfirmPhoneNumber component.
 * These values are passed from the previous step (phone number entry).
 */
interface ConfirmPhoneNumberProps {
  selectedNumber: string;
  selectedCountryCode: string;
}

const ConfirmPhoneNumber: React.FC<ConfirmPhoneNumberProps> = () => {
  const [code, setCode] = useState(new Array(4).fill(''));
  const [resendButton, setResendButton] = useState(false);
  const navigate = useNavigate();
  const [remainingTime, setRemainingTime] = useState(90);
  const inputRefs = useRef(new Array(4).fill(null));

  /**
   * Enables the "Resend OTP" option after 90 seconds.
   * Uses setTimeout to delay the state change.
   */
  useEffect(() => {
    if (!resendButton) {
      setTimeout(() => {
        setResendButton(true);
      }, 90000); // 90,000 ms = 90 seconds
    } 
  }, [resendButton]);

  /**
   * Countdown timer that decreases remainingTime every second.
   * Clears the interval on component unmount.
   */
  useEffect(() => {
    const timer = setInterval(() => {
      if (remainingTime == -1) {
        /* empty */
      } else {
        setRemainingTime((prevSeconds) => prevSeconds - 1);
      }
    }, 1000);

    return () => clearInterval(timer); // Cleanup
  }, [remainingTime]);

  /**
   * Handles input changes in each OTP digit field.
   * Updates the code array and automatically focuses the next input.
   */
  const handleChange = (
    element: HTMLInputElement,
    index: number
  ) => {
    const newCode = [...code];
    newCode[index] = element.value;
    setCode(newCode);

    // Move focus to the next input if a digit is entered and it's not the last field
    if (element.value && index < 5) {
      inputRefs.current?.[index + 1]?.focus();
    }
  };

  /**
   * Handles Backspace key to move focus to the previous input when the current field is empty.
   */
  const handleKeyPress = (
    e: KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === 'Backspace' && index > 0 && !code[index]) {
      inputRefs.current?.[index - 1]?.focus();
    }
  };

  return (
    <LoginLayout text1="Reach Customers Far Away From You">
      {' '}
      <div className='w-[467px]'>
        <h2 className="text-xl font-semibold mb-4 w-[182px]">
          Enter The 4-digit Code Sent To You{' '}
        </h2>

        <div className="flex justify-between mb-4">
          {code.map((singleDigit, index) => (
            <input
              ref={(el) => (inputRefs.current[index] = el)}
              className=" text-lg font-semibold text-center text-black border-[1px]  !border-black   rounded-xl h-[48px] w-[48px]"
              type="text"
              key={index}
              maxLength={1}
              placeholder=""
              value={singleDigit}
              onChange={(e) => handleChange(e.target, index)}
              onFocus={(e) => e.target.select()}
              autoFocus={index === 0}
              onKeyDown={(e) => handleKeyPress(e, index)}
              aria-label={`Digit ${index + 1}`}
            />
          ))}
        </div>

        {resendButton ? (
          <p
            className="pb-4 pt-2 font-normal text-[#5C6175] text-center  cursor-pointer leading-[19.5px]"
            onClick={async () => {
              setRemainingTime(90);
              setResendButton(false);
            }}
          >
            Resend OTP
          </p>
        ) : (
          <p className="pb-4 pt-2 font-normal text-[#5C6175] text-center  cursor-pointer leading-[19.5px]">
            Resend OTP ({' '}
            {remainingTime < 60
              ? remainingTime < 10
                ? `0${remainingTime} `
                : `00:${remainingTime} `
              : `01:${String(remainingTime - 60).padStart(2, '0')}`}
            )
          </p>
        )}

        <hr className="mb-5 border-[#ECEEEF] " />
        <CustomButton
          name="Continue"
          buttonClass="w-full text-white rounded-xl"
          size="lg"
          type="submit"
          color="primary2"
          action={() => navigate('/dashboard')}
        />
      </div>
    </LoginLayout>
  );
};

export default ConfirmPhoneNumber;