import { ReactNode } from 'react';
import companyLogo from "../../assets/Logo.png"
import { NumberStore, ToggleStore } from '../../store/Toggle';

/**
 * Props for the LoginLayout component.
 * Used to wrap all login-related pages with a consistent background.
 */
interface LoginLayoutProps {
  children: ReactNode;
  text1: any;
  text2?: any;
}

const LoginLayout: React.FC<LoginLayoutProps> = ({
  children,
  text1,
  text2,
}: any) => {
  const {loginSteps}:any = ToggleStore();
  const {numberStore}=NumberStore();

  return (
    <div className="mainbackground w-full h-full">
      <div className={`container mx-auto w-full flex xl:flex-row flex-col no-scrollbar ${loginSteps==2 || numberStore?"gap-0":"gap-10"} h-screen overflow-scroll`}>
        <div className="w-full  flex items-center xl:justify-end justify-center ">
          <div className=" z-10 text-white  text-left ">
            <img
              src={companyLogo}
              alt="Logo"
              className="pb-[10px]"
            />
            <h1 className={`text-2xl md:text-4xl font-extrabold ${loginSteps==2 || numberStore?"w-[523px]":"w-[533px]"} mb-[14px]`}>
              {text1 ? text1 : ''}
            </h1>
            <h1 className={`font-medium text-[30px] ${loginSteps==2 || numberStore?"w-[523px]":"w-[533px]"}`}>
              {text2 ? text2 : ''}
            </h1>
          </div>
        </div>

        <div className="w-full flex items-center xl:justify-start justify-center">
          <div className="bg-white rounded-xl shadow-md px-7 py-12">
            {children}
          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginLayout;