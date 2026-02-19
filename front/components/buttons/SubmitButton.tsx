import React from 'react';
import { TouchableOpacity, Text, TouchableOpacityProps } from 'react-native';

interface PrimaryButtonProps extends TouchableOpacityProps {
  /** Texte à afficher dans le bouton (ex. "Login", "S’inscrire", etc.) */
  label: string;
}

export default function PrimaryButton({
  label,
  className,
  children,
  ...rest
}: PrimaryButtonProps) {
  return (
    <TouchableOpacity
      className={`h-11 w-48 px-8 bg-[#84C7AE] rounded-[23px] items-center justify-center mt-8 ${className || ''}`}
      {...rest}
    >
      {children ? children : (
        <Text className="text-white text-base font-semibold">{label}</Text>
      )}
    </TouchableOpacity>
  );
}
