"use client";

import { GoogleLogin } from "@react-oauth/google";

type GoogleLoginButtonProps = {
  onSuccess: (credential: string) => void;
  onError?: () => void;
  disabled?: boolean;
};

export default function GoogleLoginButton({
  onSuccess,
  onError,
  disabled = false,
}: GoogleLoginButtonProps) {
  return (
    <div
      className={`
        flex
        w-full
        justify-center
        overflow-hidden
        rounded-xl
        transition-opacity
        duration-200
        ${disabled ? "pointer-events-none opacity-50" : ""}
      `}
    >
      <GoogleLogin
        onSuccess={(credentialResponse) => {
          if (!credentialResponse.credential) {
            onError?.();
            return;
          }

          onSuccess(credentialResponse.credential);
        }}
        onError={() => {
          onError?.();
        }}
        useOneTap={false}
        width={400}
        auto_select={false}
        cancel_on_tap_outside
      />
    </div>
  );
}
