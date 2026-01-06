import CustomButton from '../../components/button/CustomButton';
import { BsTelephone } from 'react-icons/bs';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { getToast } from '../../components/toastify/Toastify';
import CustomSelect from '../../components/select/CustomSelect';
import useCountryOptions from '../../components/hooks/usecountryOptions';
import LoginLayout from './LoginLayout';
import InputField from '../../components/inputshow/Inputshow';
import {
  parsePhoneNumberFromString,
} from 'libphonenumber-js';
import { AuthServices } from '../../services/authenticate/authenticate';
import { reactSelectcustomStyles } from "../../utils/common";

/**
 * Props for the PhoneNumberLogin component.
 * Used to advance the login flow and pass selected phone/country data to parent steps.
 */
interface PhoneNumberLoginProps {
  nextStep: (data: number) => void;
  setSelectedNumber: (data: string) => void;       
  setSelectedCountryCode: (data: string) => void;
  setSelectedCountryLabel: (data: string) => void;  
}

/**
 * Shape of the data submitted via the form.
 */
interface SubmitData {
  country_prefix: { value: string; label: string };   
  country_iso: { value: string; label: string };      
  phone: string;
}

const PhoneNumberLogin: React.FC<PhoneNumberLoginProps> = ({
  nextStep,
  setSelectedNumber,
  setSelectedCountryCode,
  setSelectedCountryLabel
}) => {
  const { otpApi } = AuthServices((state: any) => state);

  const countryOpt = useCountryOptions();

  const formattedOptions = countryOpt.map((option) => ({
    label: option.value,
    value: option.code,
  }));

  /**
   * Validation schema using Yup.
   * Validates phone number format using libphonenumber-js and ensures country selection.
   */
  const validationSchema: any = Yup.object({
    phone: Yup.string()
      .test(
        'is-valid-phone-number',
        'Invalid phone number',
        (value) => {
          if (!value) return true;
          try {
            const fullPhoneNumber =
              formik.values?.country_prefix?.label + value;
            const phoneNumber = parsePhoneNumberFromString(fullPhoneNumber);
            return phoneNumber?.isValid() || false;
          } catch (err: any) {
            return false;
          }
        }
      )
      .required('This field is required.'),

    country_prefix: Yup.object()
      .shape({
        label: Yup.string().required('Country code label is required'),
        value: Yup.string().required('Country code value is required'),
      })
      .required('Country code is required'),
  });

  /**
   * Handles country select change and updates Formik state.
   */
  const onSelectChange = (data: any) => {
    if (data) {
      formik.setFieldValue('country_prefix', data);
    }
  }

  /**
   * Form submission handler.
   * Calls OTP API, stores selected values in parent state, and advances flow on success.
   */
  const handleSubmit = async (values: SubmitData) => {
    try {
      setSelectedCountryCode(formik.values.country_prefix?.value);
      setSelectedCountryLabel(formik.values.country_prefix?.label);
      setSelectedNumber(values.phone);

      const response = await otpApi({
        phone: values.phone,
        country_iso: values?.country_prefix?.value,
        country_prefix: values.country_prefix.label,
      });

      if (response?.success) {
        localStorage.removeItem("admin_auth_token")
        nextStep(4);
      } else {
        getToast('Please enter the correct number', 'error');
      }

    } catch (error) {
      getToast('An error occurred. Please try again.', 'error');
      console.error('Error:', error);
    }
  };

  /**
   * Formik configuration for managing form state, validation, and submission.
   */
  const formik = useFormik<SubmitData>({
    initialValues: {
      phone: '',
      country_prefix: { label: '+1', value: 'US' },
      country_iso: { label: '', value: '' },
    },
    validationSchema,
    onSubmit: handleSubmit,
    validateOnChange: false,
  });

  return (
    <LoginLayout text1={<div>Reach Customers Far <br /> Away From You</div>}>
      <div className='w-[442px]'>
        <div className='flex items-center justify-between'>
          <h2 className="text-xl font-semibold mb-6 text-center md:text-left w-[520px]">
            What’s Your Account’s Phone Number?
          </h2>
          <hr className="w-full border-t border-[#ECEEEF] mb-[14px]" />
        </div>

        <p className=" mb-6 text-center md:text-left font-normal text-[20px]">
          We’ll use your phone number to recover <br /> your account.
        </p>
        <form onSubmit={formik.handleSubmit}>
          <div>
            <label className="flex text-sm font-medium text-gray-700 pb-6 items-center justify-center md:justify-start">
              <BsTelephone className="text-lg" />
              <span className="pl-2 text-[18px] font-normal">Phone Number</span>
            </label>
            <div className="flex flex-col md:flex-row items-center md:items-stretch gap-2">
              <div className="w-full md:w-1/5 md:mb-0">
                <CustomSelect
                  options={formattedOptions}
                  styleClass="w-[106px] border border-solid rounded-lg h-[41px]"
                  handleChange={onSelectChange}
                  type={1}
                  value={formik.values.country_prefix}
                  name="country_prefix"
                  customStyle={reactSelectcustomStyles}
                  acceptPhoneNumber={true}
                />
                {formik.errors.country_prefix &&
                  formik.touched.country_prefix && (
                    <p className="text-red-500 text-sm mt-1 text-center md:text-left">
                      {formik.errors.country_prefix.value}
                    </p>
                  )}
              </div>
              <div className="w-full md:w-4/5 md:pl-4">
                <InputField
                  type="text"
                  name="phone"
                  colorScheme="gray2"
                  value={formik.values.phone}
                  onChange={(e: any) => {
                    const numericValue = e.target.value.replace(/[^0-9]/g, '');
                    formik.setFieldValue('phone', numericValue);
                  }}
                  onBlur={formik.handleBlur}
                  placeholder="Enter your phone number"
                  maxLength={15}
                />
                {formik.errors.phone && formik.touched.phone && (
                  <p className="text-red-500 text-sm text-center md:text-left">
                    {formik.errors.phone}
                  </p>
                )}
              </div>
            </div>
          </div>
          <CustomButton
            name="Continue"
            buttonClass="w-full text-white font-semibold mt-[15px]"
            color="primary2"
            size="lg"
            type="submit"
          />
        </form>
      </div>
    </LoginLayout>
  );
};

export default PhoneNumberLogin;