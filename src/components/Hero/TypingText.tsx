import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface TypingTextProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
}

const TypingText: React.FC<TypingTextProps> = ({ text, className, as = 'h1' }) => {
  const shouldReduceMotion = useReducedMotion();
  const MotionTag = motion[as] as typeof motion.h1;

  return (
    <MotionTag
      className={className}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {text}
    </MotionTag>
  );
};

export default TypingText;
