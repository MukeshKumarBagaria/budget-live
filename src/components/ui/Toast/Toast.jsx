import React from 'react';
import { Toaster, toast } from 'sonner';
import { IoCheckmarkCircle, IoInformationCircle, IoWarning, IoClose } from 'react-icons/io5';
import { MdError } from 'react-icons/md';

// Define the styles matching the Figma specs
const toastStyles = {
  container: "relative w-[350px] bg-white rounded flex items-start overflow-hidden shadow-[0px_4px_12px_rgba(0,0,0,0.1)] pointer-events-auto",
  padding: "px-[16px] py-[10px]",
  leftBorder: "absolute left-0 top-0 bottom-0 w-[6px]",
  icon: "text-[24px] mt-[2px] mr-[12px] flex-shrink-0",
  contentWrapper: "flex flex-col w-full min-w-0 pr-[#24px] text-left",
  title: "text-[14px] font-[600] leading-[1.3125rem] text-[#262626] m-0 mb-[4px]", // text.darkPrimary
  description: "text-[14px] font-[500] leading-[1.3125rem] text-[#808080] m-0", // text.darkSecondary
  closeBtn: "absolute top-[16px] right-[10px] text-[#BFBFBF] hover:text-[#808080] cursor-pointer text-[16px]",
};

// Type specific configs
const TYPE_CONFIG = {
  success: {
    borderColor: "bg-[#7AE052]", // green 200
    iconColor: "text-[#7AE052]",
    Icon: IoCheckmarkCircle,
  },
  info: {
    borderColor: "bg-[#309CE8]", // blue 300
    iconColor: "text-[#309CE8]",
    Icon: IoInformationCircle,
  },
  warning: {
    borderColor: "bg-[#FFC300]", // Using yellow 500 for warning
    iconColor: "text-[#FFC300]",
    Icon: IoWarning,
  },
  error: {
    borderColor: "bg-[#B8141D]", // red 500
    iconColor: "text-[#B8141D]",
    Icon: MdError,
  }
};

export const ToastMessage = ({ type, title, description, t }) => {
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.info;
  const { Icon } = config;

  return (
    <div className={`${toastStyles.container} ${toastStyles.padding}`}>
      {/* Left colored border */}
      <div className={`${toastStyles.leftBorder} ${config.borderColor}`} />

      {/* Icon */}
      <div className={`${toastStyles.icon} ${config.iconColor}`}>
        <Icon  />
      </div>

      {/* Content */}
      <div className={toastStyles.contentWrapper}>
        <h3 className={toastStyles.title}>{title}</h3>
        {description && <p className={toastStyles.description}>{description}</p>}
      </div>

      {/* Close button */}
      <button
        onClick={() => toast.dismiss(t)}
        className={toastStyles.closeBtn}
        aria-label="Close toast"
      >
        <IoClose />
      </button>
    </div>
  );
};

export const SharedToaster = () => {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        unstyled: true,
      }}
    />
  );
};

